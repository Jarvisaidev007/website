import "dotenv/config";
import { createWriteStream, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY;
const tripoKey = process.env.TRIPO_KEY;
const TRIPO = "https://api.tripo3d.ai/v2/openapi";

async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`fal ${response.status}: ${(await response.text()).slice(0, 300)}`);
  return response.json();
}

async function runQueue(model, body, label) {
  const submitted = await falFetch(`https://queue.fal.run/${model}`, { method: "POST", body: JSON.stringify(body) });
  for (let i = 0; i < 400; i += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") return falFetch(submitted.response_url);
    if (status.status === "FAILED") throw new Error(`[${label}] failed`);
    if (i % 20 === 0) console.log(`[${label}] ${status.status}`);
    await new Promise((r) => setTimeout(r, 2500));
  }
  throw new Error(`[${label}] timeout`);
}

async function download(url, dest) {
  const response = await fetch(url);
  await pipeline(response.body, createWriteStream(dest));
  console.log("saved", dest.split("/").pop());
}

async function upload(filePath, fileName) {
  const initiate = await falFetch("https://rest.fal.ai/storage/upload/initiate", {
    method: "POST",
    body: JSON.stringify({ content_type: "image/png", file_name: fileName }),
  });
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

const propStyle = `Single video game decor prop, glossy AAA 3D mobile-game render like Subway Surfers environment art, toy-like stylized finish, crisp edges.
Centered, slight 3/4 hero angle, FULLY TRANSPARENT BACKGROUND, no floor, no shadow, no text, no watermark.`;

const props = [
  ["desert-torch", `${propStyle}
Object: an ancient Egyptian torch pillar — tall sandstone obelisk column carved with hieroglyphs, warm tan stone, a bronze bowl on top holding a bright stylized cartoon flame, desert adventure game decor.`],
  ["moon-pylon", `${propStyle}
Object: a futuristic sci-fi light pylon for a moon base — slim white and grey metal column with glowing cyan neon light strips and a bright glowing lamp head, clean space-station style, toy-like.`],
];

const spriteDir = join(root, "public/game/sprite");
const out3d = join(root, "public/game/3d");
await mkdir(out3d, { recursive: true });

const tasks = [];
for (const [name, prompt] of props) {
  const imgPath = join(spriteDir, `${name}.png`);
  const gen = await runQueue("openai/gpt-image-2", { prompt, image_size: { width: 1024, height: 1536 }, quality: "high", num_images: 1, output_format: "png" }, name);
  await download(gen.images[0].url, imgPath);
  // gpt-image-2 paints a fake checkerboard for "transparent" — cut out for real
  const cut = await runQueue("fal-ai/birefnet/v2", {
    image_url: `data:image/png;base64,${readFileSync(imgPath).toString("base64")}`,
    model: "General Use (Heavy)",
    operating_resolution: "1024x1024",
    output_format: "png",
    refine_foreground: true,
  }, `cut-${name}`);
  await download(cut.image.url, imgPath);

  const url = await upload(imgPath, `${name}.png`);
  const id = await tripoTask({
    type: "image_to_model",
    file: { type: "png", url },
    model_version: "v3.1-20260211",
    texture: true,
    pbr: true,
    texture_quality: "detailed",
  }, `3d-${name}`);
  tasks.push([name, id]);
}

for (const [name, id] of tasks) {
  const task = await poll(id, name);
  const modelUrl = task.output?.pbr_model || task.output?.model;
  await download(modelUrl, join(out3d, `${name}.glb`));
}
console.log("WORLD LIGHTS DONE");
