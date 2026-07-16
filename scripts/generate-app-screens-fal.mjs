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
const outDir = join(root, "public/images/generated/app");

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

const charter = `PepeRunner brand charter: glossy 3D mobile-game render, dark navy #080B11 background, neon Pepe green #4CAF50 and lime #B7FF54 accents, electric purple #C155FF and cyan #00E5FF rim light, doge-gold coin highlights.
Hero character: chunky cute 3D Pepe the frog runner wearing a red baseball cap, white tee with a small round green PEPER badge, blue shorts and chunky white-green sneakers.
Quality bar: AAA mobile game marketing shot, crisp edges, no watermark, no gibberish text.`;

const jobs = [
  {
    file: "app-screen-home.png",
    size: { width: 1024, height: 1536 },
    prompt: `${charter}
Design a full mobile game HOME SCREEN UI mockup for the PepeRunner app, portrait 9:16, filling the whole canvas edge to edge like a real app screenshot.
Layout: top bar with round player avatar of Pepe, gold coin counter and green gem counter; center shows the 3D Pepe runner character standing on a neon-lit start platform in a dark cyberpunk crypto city; a huge glossy green PLAY button pill near the bottom; below it a small row of three mode icons (world select, gear, leaderboard) in dark glass squares with neon outlines.
Only allowed text: "PLAY" on the button and small "12,540" style numbers on counters. Everything else icon-only.`,
  },
  {
    file: "app-screen-run.png",
    size: { width: 1024, height: 1536 },
    prompt: `${charter}
Design a full mobile GAMEPLAY SCREEN mockup of the PepeRunner endless runner app, portrait 9:16, edge to edge like a real app screenshot.
Scene: third-person behind-the-back view of the 3D Pepe runner sprinting down a three-lane neon highway through a dark cyberpunk crypto city, motion blur speed lines, floating gold $ coins in a curved line ahead, purple obstacle barriers, glowing billboards with abstract chart shapes (no readable words).
HUD: top-left round pause icon, top-center gold coin counter "1,248", top-right score "58,300", a thin green boost meter bar under the score. No other text.`,
  },
  {
    file: "app-icon.png",
    size: { width: 1024, height: 1024 },
    prompt: `${charter}
Design a premium iOS app icon for the PepeRunner game: rounded-square icon, close-up of the 3D Pepe runner head with red cap, tilted with a cheeky determined grin, dark navy background with diagonal neon green and purple speed streaks behind him, one gold coin glinting at the corner.
Glossy toy-like finish, strong silhouette, readable at 64px. Absolutely no text.`,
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

async function generate(prompt, size) {
  const submitted = await falFetch(endpoint, {
    method: "POST",
    body: JSON.stringify({
      prompt,
      image_size: size,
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
    const result = await generate(job.prompt, job.size);
    const url = result?.images?.[0]?.url;
    if (!url) throw new Error(`No image returned for ${job.file}: ${JSON.stringify(result)}`);
    await download(url, output);
    console.log(`Saved ${output}`);
  }),
);
