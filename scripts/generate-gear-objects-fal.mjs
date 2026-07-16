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
const outDir = join(root, "public/images/generated/gear");

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

const charter = `PepeRunner game-item render: glossy AAA 3D mobile-game prop, toy-like premium finish, neon Pepe green #4ADE80 energy accents, subtle electric purple #A78BFA rim light.
Single centered object, floating, slight 3/4 hero angle, crisp edges, soft self-glow.
FULLY TRANSPARENT BACKGROUND — no floor, no shadow puddle, no backdrop, no vignette. No text, no watermark.`;

const jobs = [
  {
    file: "genesis-kicks.png",
    prompt: `${charter}
Object: THE legendary "Genesis Kicks" — a high-top sneaker in white pearl and polished GOLD, gold-plated sole with glowing green energy veins, tiny gold diamond gem on the tongue, radiant golden aura sparks. The most premium item in the game.`,
  },
  {
    file: "doge-dashers.png",
    prompt: `${charter}
Object: "Doge Dashers" — a sleek low-top running sneaker in shiba-tan and white with cyan #38BDF8 glow sole and small doge-face emblem on the side.`,
  },
  {
    file: "pepe-hoodie.png",
    prompt: `${charter}
Object: "Pepe Hoodie" — a folded-floating green hoodie with purple #A78BFA glow drawstrings and a small round PEPER badge on the chest, soft fabric with glossy trim.`,
  },
  {
    file: "runner-cap.png",
    prompt: `${charter}
Object: "Runner Cap" — the signature red baseball cap of the Pepe runner, glossy red with white front panel and purple #A78BFA glow under the brim.`,
  },
  {
    file: "neon-sliders.png",
    prompt: `${charter}
Object: "Neon Sliders" — futuristic slide sandals in dark graphite with bright cyan #38BDF8 neon light strips and green energy exhaust trails.`,
  },
  {
    file: "peper-coin.png",
    prompt: `${charter}
Object: the $PEPER token — a thick 3D coin, polished green enamel face with a gold rim, embossed cheeky Pepe frog head profile wearing a red cap, tiny lightning mark, gold edge reeding, floating at a dynamic tilted angle with soft green-gold glints.`,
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
      background: "transparent",
      num_images: 1,
      output_format: "png",
    }),
  });

  for (let attempt = 0; attempt < 240; attempt += 1) {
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

await Promise.all(
  jobs.map(async (job) => {
    const output = join(outDir, job.file);
    if (existsSync(output) && process.env.REGENERATE !== "1") {
      console.log(`Skipping existing ${output}`);
      return;
    }
    console.log(`Generating ${job.file}`);
    const result = await generate(job.prompt);
    const url = result?.images?.[0]?.url;
    if (!url) throw new Error(`No image returned for ${job.file}: ${JSON.stringify(result)}`);
    await download(url, output);
    console.log(`Saved ${output}`);
  }),
);
