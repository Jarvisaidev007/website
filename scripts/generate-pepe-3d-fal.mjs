import "dotenv/config";
import { createWriteStream, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY || process.env.FAL_API_KEY || process.env.FALAI_KEY;
const outDir = join(root, "public/game/3d");

async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`fal.ai ${response.status} ${url}: ${(await response.text()).slice(0, 800)}`);
  return response.json();
}

async function runQueue(model, body, label) {
  console.log(`[${label}] submitting...`);
  const submitted = await falFetch(`https://queue.fal.run/${model}`, { method: "POST", body: JSON.stringify(body) });
  for (let i = 0; i < 600; i += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") return falFetch(submitted.response_url);
    if (status.status === "FAILED") throw new Error(`[${label}] failed: ${JSON.stringify(status).slice(0, 500)}`);
    if (i % 15 === 0) console.log(`[${label}] ${status.status}`);
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error(`[${label}] timeout`);
}

async function download(url, file) {
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`download failed: ${url}`);
  await pipeline(response.body, createWriteStream(join(outDir, file)));
  console.log(`saved ${file}`);
}

await mkdir(outDir, { recursive: true });

// 1. Upload the T-pose to fal storage (Tripo needs a public URL, not a data URI)
async function uploadToFalStorage(filePath, contentType) {
  const initiate = await falFetch("https://rest.fal.ai/storage/upload/initiate", {
    method: "POST",
    body: JSON.stringify({ content_type: contentType, file_name: "pepe-tpose.png" }),
  });
  const put = await fetch(initiate.upload_url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: readFileSync(filePath),
  });
  if (!put.ok) throw new Error(`storage upload failed: ${put.status}`);
  return initiate.file_url;
}

const imageUri = await uploadToFalStorage(join(outDir, "pepe-tpose.png"), "image/png");
console.log("uploaded t-pose:", imageUri);
const tripo = await runQueue(
  "tripo3d/tripo/v2.5/image-to-3d",
  { image_url: imageUri, pbr: true, texture: "HD", auto_size: true },
  "tripo",
);
const meshUrl = tripo?.pbr_model?.url || tripo?.model_mesh?.url;
if (!meshUrl) throw new Error(`no mesh in tripo output: ${JSON.stringify(tripo).slice(0, 500)}`);
console.log("tripo mesh:", meshUrl);

// 2. Rig + basic run/walk animations (Meshy)
const rigged = await runQueue(
  "fal-ai/meshy/rigging",
  { model_url: meshUrl, height_meters: 1.2 },
  "meshy-rig",
);
console.log("rig keys:", Object.keys(rigged));

const files = [
  [rigged?.rigged_character_glb?.url, "pepe-rigged.glb"],
  [rigged?.basic_animations?.running_glb?.url ?? rigged?.basic_animations?.running?.url, "pepe-running.glb"],
  [rigged?.basic_animations?.walking_glb?.url ?? rigged?.basic_animations?.walking?.url, "pepe-walking.glb"],
];
console.log("basic_animations:", JSON.stringify(rigged?.basic_animations)?.slice(0, 600));
for (const [url, name] of files) {
  if (url) await download(url, name);
  else console.log(`missing: ${name}`);
}
console.log("PIPELINE DONE");
