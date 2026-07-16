import "dotenv/config";
import { createWriteStream, existsSync, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY;

async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`fal ${response.status}: ${(await response.text()).slice(0, 400)}`);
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
  const put = await fetch(initiate.upload_url, {
    method: "PUT",
    headers: { "Content-Type": "image/png" },
    body: readFileSync(filePath),
  });
  if (!put.ok) throw new Error("upload failed");
  return initiate.file_url;
}

const spriteDir = join(root, "public/game/sprite");
const billboardDir = join(root, "public/game/billboard");
const out3d = join(root, "public/game/3d");
await mkdir(billboardDir, { recursive: true });

const propStyle = `Single video game decor prop, glossy AAA 3D mobile-game render like Subway Surfers environment art, toy-like stylized finish, crisp edges.
Centered, slight 3/4 hero angle, FULLY TRANSPARENT BACKGROUND, no floor, no shadow, no text, no watermark.`;

// 1) Prop reference images (then cut out + image-to-3d)
const props = [
  ["doge-monument", `${propStyle}
Object: a giant ancient stone monument carved as a Shiba Inu DOGE dog head, sandstone rock with carved details, desert-weathered, warm tan color, moss cracks — like a Mount-Rushmore-style doge head statue.`],
  ["cactus-toon", `${propStyle}
Object: a chunky stylized cartoon desert cactus, bright green with two arms, small pink flower on top, rounded toy-like segments with soft spikes.`],
  ["rocket-toon", `${propStyle}
Object: a chunky cute cartoon space rocket, white body with red nose cone and fins, round window, standing upright — meme "to the moon" rocket, toy-like.`],
];

for (const [name, prompt] of props) {
  const imgDest = join(spriteDir, `${name}.png`);
  if (!existsSync(imgDest) || process.env.REGENERATE === "1") {
    const result = await runQueue("openai/gpt-image-2", { prompt, image_size: { width: 1024, height: 1024 }, quality: "high", num_images: 1, output_format: "png" }, name);
    await download(result.images[0].url, imgDest);
  }
}

// 2) Billboard textures (flat screens, used directly on 3D panels)
const billboards = [
  ["bb-btc", `Vertical neon billboard screen texture for a cyberpunk city video game: glowing orange BITCOIN "B" logo big in the center on a dark panel, "BTC" written below in bold neon orange letters, scanline glow. Fills the whole frame edge to edge. No watermark.`],
  ["bb-eth", `Vertical neon billboard screen texture for a cyberpunk city video game: glowing violet ETHEREUM diamond logo big in the center on a dark panel, "ETH" written below in bold neon violet letters, scanline glow. Fills the whole frame edge to edge. No watermark.`],
  ["bb-hodl", `Vertical neon billboard screen texture for a cyberpunk city video game: cute shiba inu doge face in neon pink outline style, "HODL" written below in bold neon pink letters on a dark panel, scanline glow. Fills the whole frame edge to edge. No watermark.`],
  ["bb-moon", `Vertical neon billboard screen texture for a video game: cartoon rocket icon in neon blue, "TO THE MOON" written in bold neon cyan letters on a dark panel, stars, scanline glow. Fills the whole frame edge to edge. No watermark.`],
];
for (const [name, prompt] of billboards) {
  const dest = join(billboardDir, `${name}.png`);
  if (existsSync(dest) && process.env.REGENERATE !== "1") continue;
  const result = await runQueue("openai/gpt-image-2", { prompt, image_size: { width: 1024, height: 1536 }, quality: "high", num_images: 1, output_format: "png" }, name);
  await download(result.images[0].url, dest);
}

// 3) Cut out props (gpt-image-2 paints a fake checkerboard) then image-to-3d
for (const [name] of props) {
  const imgPath = join(spriteDir, `${name}.png`);
  const cut = await runQueue("fal-ai/birefnet/v2", {
    image_url: `data:image/png;base64,${readFileSync(imgPath).toString("base64")}`,
    model: "General Use (Heavy)",
    operating_resolution: "1024x1024",
    output_format: "png",
    refine_foreground: true,
  }, `cut-${name}`);
  await download(cut.image.url, imgPath);

  const glbDest = join(out3d, `${name}.glb`);
  if (existsSync(glbDest) && process.env.REGENERATE !== "1") continue;
  const url = await upload(imgPath, `${name}.png`);
  const result = await runQueue("tripo3d/tripo/v2.5/image-to-3d", { image_url: url, pbr: true, texture: "standard" }, `3d-${name}`);
  const modelUrl = result?.pbr_model?.url || result?.model_mesh?.url;
  await download(modelUrl, glbDest);
}

console.log("DECOR PROPS DONE");
