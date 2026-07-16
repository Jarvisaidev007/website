import "dotenv/config";
import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY || process.env.FAL_API_KEY || process.env.FALAI_KEY;
const endpoint = "https://queue.fal.run/openai/gpt-image-2";
const outDir = join(root, "public/game/sheet");

const character = `chunky cute glossy 3D Pepe the frog runner: green skin, red baseball cap, white tee with a small round green PEPER badge on the back, blue shorts, chunky white-green sneakers, AAA mobile-game toy render`;

const jobs = [
  {
    file: "run-sheet.png",
    size: { width: 1536, height: 1024 },
    prompt: `Game animation SPRITE SHEET: exactly 4 frames of the SAME character in a horizontal row, evenly spaced, identical scale and identical ground line across all frames.
Character: ${character}, SEEN FROM BEHIND at a slight 3/4 back angle.
The 4 frames form one smooth run cycle: (1) right leg forward planted, (2) legs passing under body, (3) left leg forward planted, (4) push-off with both feet near ground.
Arms pump naturally opposite to legs. Feet stay near the same baseline in every frame.
FULLY TRANSPARENT BACKGROUND, no floor, no shadows, no frame borders, no text, no watermark.`,
  },
  {
    file: "action-sheet.png",
    size: { width: 1024, height: 1024 },
    prompt: `Game animation SPRITE SHEET: exactly 2 frames of the SAME character side by side, identical scale.
Character: ${character}, SEEN FROM BEHIND at a slight 3/4 back angle.
Frame 1 (left): jumping — knees tucked up high, arms raised, compact airborne pose.
Frame 2 (right): power slide — crouched very low and long, leaning back, one leg sliding forward.
FULLY TRANSPARENT BACKGROUND, no floor, no shadows, no frame borders, no text, no watermark.`,
  },
];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`fal.ai ${response.status}: ${(await response.text()).slice(0, 600)}`);
  return response.json();
}

await mkdir(outDir, { recursive: true });
await Promise.all(
  jobs.map(async (job) => {
    console.log(`Generating ${job.file}`);
    const submitted = await falFetch(endpoint, {
      method: "POST",
      body: JSON.stringify({ prompt: job.prompt, image_size: job.size, quality: "high", num_images: 1, output_format: "png" }),
    });
    for (let i = 0; i < 240; i += 1) {
      const status = await falFetch(submitted.status_url);
      if (status.status === "COMPLETED") {
        const result = await falFetch(submitted.response_url);
        const response = await fetch(result.images[0].url);
        await pipeline(response.body, createWriteStream(join(outDir, job.file)));
        return console.log(`Saved ${job.file}`);
      }
      if (status.status === "FAILED") throw new Error(`failed ${job.file}`);
      await sleep(2000);
    }
  }),
);
