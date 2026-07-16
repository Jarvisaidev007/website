import "dotenv/config";
import { createWriteStream, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outDir = join(root, "public/game/3d");
const falKey = process.env.FAL_KEY;
const tripoKey = process.env.TRIPO_KEY;
const TRIPO = "https://api.tripo3d.ai/v2/openapi";

if (!tripoKey) throw new Error("Missing TRIPO_KEY in .env");

async function falStorageUpload(filePath, contentType, fileName) {
  const initiate = await fetch("https://rest.fal.ai/storage/upload/initiate", {
    method: "POST",
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ content_type: contentType, file_name: fileName }),
  }).then((r) => r.json());
  const put = await fetch(initiate.upload_url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: readFileSync(filePath),
  });
  if (!put.ok) throw new Error(`fal upload failed ${put.status}`);
  return initiate.file_url;
}

async function tripoTask(taskData, label) {
  const response = await fetch(`${TRIPO}/task`, {
    method: "POST",
    headers: { Authorization: `Bearer ${tripoKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(taskData),
  });
  const json = await response.json();
  if (json.code !== 0) throw new Error(`[${label}] tripo error: ${JSON.stringify(json).slice(0, 500)}`);
  console.log(`[${label}] task ${json.data.task_id}`);
  return json.data.task_id;
}

async function tripoPoll(taskId, label) {
  for (let i = 0; i < 600; i += 1) {
    const json = await fetch(`${TRIPO}/task/${taskId}`, {
      headers: { Authorization: `Bearer ${tripoKey}` },
    }).then((r) => r.json());
    const status = json?.data?.status;
    if (status === "success") {
      console.log(`[${label}] success`);
      return json.data;
    }
    if (["failed", "cancelled", "banned", "expired"].includes(status)) {
      throw new Error(`[${label}] ${status}: ${JSON.stringify(json.data).slice(0, 400)}`);
    }
    if (i % 10 === 0) console.log(`[${label}] ${status} ${json?.data?.progress ?? ""}%`);
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error(`[${label}] timeout`);
}

async function download(url, file) {
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`download failed ${file}`);
  await pipeline(response.body, createWriteStream(join(outDir, file)));
  console.log(`saved ${file}`);
}

await mkdir(outDir, { recursive: true });

const mode = process.argv[2] ?? "all";

// ============ RETARGET ONLY (resume from an existing rig task) ============
if (mode === "retarget") {
  const rigTaskId = process.argv[3];
  if (!rigTaskId) throw new Error("usage: tripo-pipeline.mjs retarget <rigTaskId> [anims]");
  const animations = (process.argv[4] ?? "preset:idle,preset:run,preset:jump,preset:dive,preset:hurt").split(",");
  const retargetTaskId = await tripoTask(
    { type: "animate_retarget", original_model_task_id: rigTaskId, animations, out_format: "glb", bake_animation: true, export_with_geometry: true },
    "pepe-anims",
  );
  const retargetTask = await tripoPoll(retargetTaskId, "pepe-anims");
  const output = retargetTask.output ?? {};
  if (output.model) await download(output.model, "pepe-animated.glb");
  console.log("RETARGET DONE");
  process.exit(0);
}


// ============ CHARACTER ============
if (mode === "all" || mode === "character") {
  const tposeUrl = await falStorageUpload(join(outDir, "pepe-tpose.png"), "image/png", "pepe-tpose.png");
  console.log("t-pose url:", tposeUrl);

  const modelTaskId = await tripoTask(
    {
      type: "image_to_model",
      file: { type: "png", url: tposeUrl },
      model_version: "v2.5-20250123",
      texture: true,
      pbr: true,
      texture_quality: "detailed",
    },
    "pepe-model",
  );
  const modelTask = await tripoPoll(modelTaskId, "pepe-model");
  console.log("model output keys:", Object.keys(modelTask.output ?? {}));

  const rigTaskId = await tripoTask(
    {
      type: "animate_rig",
      original_model_task_id: modelTaskId,
      out_format: "glb",
      rig_type: "biped",
      spec: "tripo",
    },
    "pepe-rig",
  );
  await tripoPoll(rigTaskId, "pepe-rig");

  const animations = ["preset:idle", "preset:run", "preset:jump", "preset:dive", "preset:hurt"];
  const retargetTaskId = await tripoTask(
    {
      type: "animate_retarget",
      original_model_task_id: rigTaskId,
      animations,
      out_format: "glb",
      bake_animation: true,
      export_with_geometry: true,
    },
    "pepe-anims",
  );
  const retargetTask = await tripoPoll(retargetTaskId, "pepe-anims");
  console.log("retarget output:", JSON.stringify(retargetTask.output).slice(0, 1200));

  const output = retargetTask.output ?? {};
  if (output.model) await download(output.model, "pepe-animated.glb");
  if (output.pbr_model && output.pbr_model !== output.model) await download(output.pbr_model, "pepe-animated-pbr.glb");
  // Some responses expose one file per animation
  for (const [key, value] of Object.entries(output)) {
    if (typeof value === "string" && value.startsWith("http") && !["model", "pbr_model", "rendered_image"].includes(key)) {
      await download(value, `pepe-${key.replace(/[^a-z0-9-]/gi, "_")}.glb`);
    }
  }
}

// ============ OBSTACLE PROPS ============
if (mode === "all" || mode === "props") {
  const props = [
    ["obstacle-barrier", join(root, "public/game/sprite/obstacle-barrier.png")],
    ["obstacle-gate", join(root, "public/game/sprite/obstacle-gate.png")],
    ["obstacle-block", join(root, "public/game/sprite/obstacle-block.png")],
  ];
  for (const [name, file] of props) {
    const url = await falStorageUpload(file, "image/png", `${name}.png`);
    const taskId = await tripoTask(
      {
        type: "image_to_model",
        file: { type: "png", url },
        model_version: "v2.5-20250123",
        texture: true,
        pbr: true,
      },
      name,
    );
    const task = await tripoPoll(taskId, name);
    const modelUrl = task.output?.pbr_model || task.output?.model;
    if (modelUrl) await download(modelUrl, `${name}.glb`);
    else console.log(`${name}: no model in output`, JSON.stringify(task.output).slice(0, 300));
  }
}

console.log("TRIPO PIPELINE DONE");
