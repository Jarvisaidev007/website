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
const outDir = join(root, "public/images/generated/roadmap");

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

const charter = `PepeRunner brand illustration: glossy AAA 3D mobile-game render, dark navy #07090D background filling the whole frame, neon Pepe green #4ADE80 accents, electric purple #A78BFA rim light, gold highlights.
Character when present: chunky cute 3D Pepe the frog runner with red baseball cap, white tee with round green PEPER badge, blue shorts, white-green sneakers.
Wide 3:2 cinematic composition, subject centered with breathing room, soft depth of field. No text, no watermark, no UI chrome.`;

const jobs = [
  {
    file: "phase-presale.png",
    prompt: `${charter}
Scene: PHASE 1 — the playable presale. The Pepe runner bursts out of a giant glowing green rocket-launch start portal shaped like a play button, gold $ coins scattering, a small laptop showing a green rising bar nearby.`,
  },
  {
    file: "phase-trackers.png",
    prompt: `${charter}
Scene: PHASE 2 — retention and tracker listings. The Pepe runner studies a floating holographic radar dashboard with glowing green candlestick charts and orbiting coin icons, purple scanning beams.`,
  },
  {
    file: "phase-viral.png",
    prompt: `${charter}
Scene: PHASE 3 — the viral game layer. The Pepe runner takes a selfie mid-jump while ghostly translucent copies of himself race behind, floating share/heart bubbles and a paper-plane glyph made of green light.`,
  },
  {
    file: "phase-moon.png",
    prompt: `${charter}
Scene: PHASE 4 — moon expansion. The Pepe runner plants a glowing green flag on the grey lunar surface, Earth rising in the starfield behind, gold coins floating in low gravity, purple aurora.`,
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
      image_size: { width: 1536, height: 1024 },
      quality: "high",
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
