import "dotenv/config";
import { createWriteStream, existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY || process.env.FAL_API_KEY || process.env.FALAI_KEY;
const model = "openai/gpt-image-2";
const endpoint = `https://queue.fal.run/${model}`;
const outDir = join(root, "public/images/cards");

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

// STEPN-style NFT item renders: ONE clean wearable object, no text, no stats
// baked in (stats are overlaid in HTML). Stays in the PepeRunner charter.
const shared = `Single premium 3D product render of ONE game item for the PepeRunner crypto runner game, STEPN move-to-earn NFT sneaker style.
Object floats centered in a three-quarter hero view with soft studio lighting and a glossy reflection.
Charter: dark glossy background (near-black navy) with a soft radial neon Pepe-green glow, subtle purple and cyan rim light, doge-yellow spark highlights.
Clean, premium, collectible. ONLY the object — no character, no Pepe, no hands, no feet, no text, no numbers, no UI, no logos, no watermark, no card frame, no border. Just the single item centered on the dark glowing background.`;

const jobs = [
  {
    file: "item-genesis-kicks.png",
    prompt: `${shared}
Item: a legendary high-top running sneaker, glossy white and metallic GOLD with bright neon green energy soles that glow, gold laces, premium holographic shimmer. The hero legendary item — most detailed and luxurious.`,
  },
  {
    file: "item-doge-dashers.png",
    prompt: `${shared}
Item: a sporty low running sneaker, doge-yellow and black with neon green accents and a glowing green outsole, dynamic aggressive design.`,
  },
  {
    file: "item-neon-sliders.png",
    prompt: `${shared}
Item: a futuristic cyan and neon-green running sneaker with translucent panels and glowing cyan light streaks on the sole, sleek aerodynamic shape.`,
  },
  {
    file: "item-runner-cap.png",
    prompt: `${shared}
Item: a red snapback cap with a small embossed neon-green "P" emblem on the front and green under-brim glow, glossy fabric, premium streetwear look.`,
  },
  {
    file: "item-pepe-hoodie.png",
    prompt: `${shared}
Item: a folded white streetwear hoodie with neon green PepeRunner trim, green drawstrings and a subtle green energy glow on the seams, premium fabric.`,
  },
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Key ${falKey}`,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`fal.ai ${response.status}: ${detail.slice(0, 1200)}`);
  }
  return response.json();
}

async function generate(prompt) {
  const submitted = await falFetch(endpoint, {
    method: "POST",
    body: JSON.stringify({
      prompt,
      image_size: { width: 1024, height: 1024 },
      quality: "high",
      num_images: 1,
      output_format: "png",
    }),
  });

  for (let attempt = 0; attempt < 180; attempt += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") return falFetch(submitted.response_url);
    if (status.status === "FAILED") throw new Error(`fal.ai generation failed: ${JSON.stringify(status)}`);
    if (attempt % 10 === 0) console.log(`${submitted.request_id}: ${status.status}`);
    await sleep(2000);
  }
  throw new Error(`Timed out waiting for fal.ai request ${submitted.request_id}`);
}

async function download(url, output) {
  await mkdir(dirname(output), { recursive: true });
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`Could not download generated asset: ${response.status}`);
  await pipeline(response.body, createWriteStream(output));
}

await mkdir(outDir, { recursive: true });

const concurrency = Number.parseInt(process.env.FAL_CONCURRENCY ?? "3", 10);
let cursor = 0;

async function processNext() {
  while (cursor < jobs.length) {
    const job = jobs[cursor];
    cursor += 1;

    const output = join(outDir, job.file);
    if (existsSync(output) && process.env.REGENERATE !== "1") {
      console.log(`Skipping existing ${output}`);
      continue;
    }
    console.log(`Generating ${job.file}`);
    const result = await generate(job.prompt);
    const url = result?.images?.[0]?.url;
    if (!url) throw new Error(`No image returned for ${job.file}: ${JSON.stringify(result)}`);
    await download(url, output);
    console.log(`Saved ${output}`);
  }
}

await Promise.all(
  Array.from({ length: Math.max(1, Math.min(concurrency, jobs.length)) }, () => processNext()),
);

console.log("All item cards generated.");
