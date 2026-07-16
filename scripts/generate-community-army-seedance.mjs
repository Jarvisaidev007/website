import "dotenv/config";
import { createWriteStream, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY || process.env.FAL_API_KEY || process.env.FALAI_KEY;

const MODEL = "bytedance/seedance-2.0/reference-to-video";

const prompt = `Use @Image1 as the exact PepeRunner character reference and @Image2 as the environment style reference.
Cinematic wide shot, slightly elevated fixed camera: a massive coherent crowd of identical PepeRunner characters — glossy 3D green frog runners, ALL the same size, wearing red caps, white tees with a round green PEPER badge, blue shorts and white-green sneakers — jogging together toward the camera down one straight wide neon city avenue at night, like a fun marathon.
All runners firmly on the ground, same scale, same direction, natural crowd spacing, front row sharp and closest, rows fading into the distance with depth of field. Green and purple neon signs on the buildings, consistent lighting, joyful energetic mood.
High-budget 3D animation quality, smooth realistic running cycles, steady camera, seamless-loop friendly.
No text. No logos. No UI. No watermark. No giant characters. No floating characters.`;

function dataUri(file, mimeType) {
  return `data:${mimeType};base64,${readFileSync(file).toString("base64")}`;
}

const references = [
  dataUri(join(root, "public/images/characters/hero-character-cutout-trimmed.png"), "image/png"),
  dataUri(join(root, "public/images/generated/app/world-crypto-city.png"), "image/png"),
];

async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`fal.ai ${response.status}: ${(await response.text()).slice(0, 800)}`);
  return response.json();
}

const submitted = await falFetch(`https://queue.fal.run/${MODEL}`, {
  method: "POST",
  body: JSON.stringify({
    prompt,
    image_urls: references,
    resolution: "1080p",
    duration: "5",
    aspect_ratio: "16:9",
    generate_audio: false,
  }),
});

let result;
for (let i = 0; i < 300; i += 1) {
  const status = await falFetch(submitted.status_url);
  if (status.status === "COMPLETED") {
    result = await falFetch(submitted.response_url);
    break;
  }
  if (status.status === "FAILED") throw new Error(`generation failed: ${JSON.stringify(status)}`);
  if (i % 15 === 0) console.log(`${submitted.request_id}: ${status.status}`);
  await new Promise((r) => setTimeout(r, 3000));
}
if (!result) throw new Error("Timed out");
const url = result?.video?.url;
if (!url) throw new Error(`No video: ${JSON.stringify(result).slice(0, 500)}`);

await mkdir(join(root, "public/videos"), { recursive: true });
const out = join(root, "public/videos/community-army.mp4");
const dl = await fetch(url);
await pipeline(dl.body, createWriteStream(out));
console.log(`Saved ${out}`);
