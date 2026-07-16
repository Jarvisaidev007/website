import "dotenv/config";
import { createWriteStream, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY;
const tripoKey = process.env.TRIPO_KEY;
const TRIPO = "https://api.tripo3d.ai/v2/openapi";

async function upload(filePath, fileName) {
  const initiate = await fetch("https://rest.fal.ai/storage/upload/initiate", {
    method: "POST",
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ content_type: "image/png", file_name: fileName }),
  }).then((r) => r.json());
  await fetch(initiate.upload_url, { method: "PUT", headers: { "Content-Type": "image/png" }, body: readFileSync(filePath) });
  return initiate.file_url;
}

async function tripoTask(body, label) {
  const json = await fetch(`${TRIPO}/task`, {
    method: "POST",
    headers: { Authorization: `Bearer ${tripoKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => r.json());
  if (json.code !== 0) throw new Error(`[${label}] ${JSON.stringify(json).slice(0, 300)}`);
  console.log(`[${label}] ${json.data.task_id}`);
  return json.data.task_id;
}

async function poll(taskId, label) {
  for (let i = 0; i < 600; i += 1) {
    const json = await fetch(`${TRIPO}/task/${taskId}`, { headers: { Authorization: `Bearer ${tripoKey}` } }).then((r) => r.json());
    const st = json?.data?.status;
    if (st === "success") return json.data;
    if (["failed", "cancelled", "banned", "expired"].includes(st)) throw new Error(`[${label}] ${st}`);
    if (i % 20 === 0) console.log(`[${label}] ${st}`);
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error(`[${label}] timeout`);
}

const items = [
  ["obstacle-barrier", "public/game/sprite/obstacle-barrier.png"],
  ["obstacle-gate", "public/game/sprite/obstacle-gate.png"],
  ["obstacle-block", "public/game/sprite/obstacle-block.png"],
  ["doge-monument", "public/game/sprite/doge-monument.png"],
  ["cactus-toon", "public/game/sprite/cactus-toon.png"],
  ["rocket-toon", "public/game/sprite/rocket-toon.png"],
];

// Launch all tasks in parallel, then poll
const tasks = [];
for (const [name, file] of items) {
  const url = await upload(join(root, file), `${name}.png`);
  const id = await tripoTask({
    type: "image_to_model",
    file: { type: "png", url },
    model_version: "v3.1-20260211",
    texture: true,
    pbr: true,
    texture_quality: "detailed",
  }, name);
  tasks.push([name, id]);
}

for (const [name, id] of tasks) {
  const task = await poll(id, name);
  const modelUrl = task.output?.pbr_model || task.output?.model;
  const dl = await fetch(modelUrl);
  await pipeline(dl.body, createWriteStream(join(root, "public/game/3d", `${name}.glb`)));
  console.log("saved", name + ".glb");
}
console.log("V31 PROPS DONE");
