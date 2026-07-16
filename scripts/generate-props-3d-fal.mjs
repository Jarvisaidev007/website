import "dotenv/config";
import { createWriteStream, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY;
const outDir = join(root, "public/game/3d");

async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`fal ${response.status}: ${(await response.text()).slice(0, 500)}`);
  return response.json();
}

async function upload(filePath, fileName) {
  const initiate = await falFetch("https://rest.fal.ai/storage/upload/initiate", {
    method: "POST",
    body: JSON.stringify({ content_type: "image/png", file_name: fileName }),
  });
  const put = await fetch(initiate.upload_url, {
    method: "PUT",
    headers: { "Content-Type": "image/png" },
    body: readFileSync(filePath),
  });
  if (!put.ok) throw new Error(`upload failed ${put.status}`);
  return initiate.file_url;
}

async function imageTo3d(name, filePath) {
  const url = await upload(filePath, `${name}.png`);
  const submitted = await falFetch("https://queue.fal.run/tripo3d/tripo/v2.5/image-to-3d", {
    method: "POST",
    body: JSON.stringify({ image_url: url, pbr: true, texture: "standard" }),
  });
  for (let i = 0; i < 400; i += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") {
      const result = await falFetch(submitted.response_url);
      const modelUrl = result?.pbr_model?.url || result?.model_mesh?.url;
      if (!modelUrl) throw new Error(`${name}: no model`);
      const dl = await fetch(modelUrl);
      await pipeline(dl.body, createWriteStream(join(outDir, `${name}.glb`)));
      console.log(`saved ${name}.glb`);
      return;
    }
    if (status.status === "FAILED") throw new Error(`${name} failed`);
    if (i % 15 === 0) console.log(`${name}: ${status.status}`);
    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error(`${name} timeout`);
}

await mkdir(outDir, { recursive: true });
await imageTo3d("obstacle-barrier", join(root, "public/game/sprite/obstacle-barrier.png"));
await imageTo3d("obstacle-gate", join(root, "public/game/sprite/obstacle-gate.png"));
await imageTo3d("obstacle-block", join(root, "public/game/sprite/obstacle-block.png"));
console.log("PROPS DONE");
