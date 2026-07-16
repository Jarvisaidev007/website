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
const outDir = join(root, "public/images/generated/app");

const charter = `PepeRunner brand charter: glossy 3D mobile-game render, dark navy #07090D background, neon Pepe green #4ADE80 accents, electric purple #A78BFA rim light, gold coin highlights.
Hero character: chunky cute 3D Pepe the frog runner wearing a red baseball cap, white tee with a small round green PEPER badge, blue shorts and chunky white-green sneakers.
UI language: dark glass panels, thin neon green outlines, rounded corners, premium AAA mobile game polish. No watermark, no gibberish text.`;

const jobs = [
  {
    file: "app-screen-home.png",
    prompt: `${charter}
Full portrait 9:16 mobile game HOME SCREEN mockup, edge to edge like a real app screenshot.
Layout: minimal top bar with round Pepe avatar and a gold coin counter "12,540"; center: the 3D Pepe runner in a confident idle pose on a floating neon-ringed platform above a blurred night city, soft green spotlight; bottom third: one huge glossy green PLAY button pill with subtle purple rim, and below it a slim dark glass dock with three small icon slots (map, sneaker, trophy).
Clean, airy, premium — much less clutter than a typical mobile game. Only text allowed: "PLAY" and "12,540".`,
  },
  {
    file: "app-screen-claim.png",
    prompt: `${charter}
Full portrait 9:16 mobile app WALLET/CLAIM SCREEN mockup, edge to edge, same UI language as the home screen.
Layout: minimal top bar with back arrow and round Pepe avatar; center: a large glossy 3D $PEPER coin (green enamel face, gold rim, embossed Pepe head with red cap) floating with soft green glow above a dark glass balance card reading "128,540"; below: one wide glossy green CLAIM button pill; bottom: a slim row of two small dark glass tiles with a padlock and a chart-arrow icon.
Clean, airy, premium. Only text allowed: "128,540" and "CLAIM".`,
  },
];

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`fal.ai ${response.status}: ${(await response.text()).slice(0, 600)}`);
  return response.json();
}

await mkdir(outDir, { recursive: true });
await Promise.all(jobs.map(async (job) => {
  console.log(`Generating ${job.file}`);
  const submitted = await falFetch(endpoint, {
    method: "POST",
    body: JSON.stringify({ prompt: job.prompt, image_size: { width: 1024, height: 1536 }, quality: "high", num_images: 1, output_format: "png" }),
  });
  for (let i = 0; i < 240; i += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") {
      const result = await falFetch(submitted.response_url);
      const url = result?.images?.[0]?.url;
      const response = await fetch(url);
      await pipeline(response.body, createWriteStream(join(outDir, job.file)));
      console.log(`Saved ${job.file}`);
      return;
    }
    if (status.status === "FAILED") throw new Error(`failed: ${JSON.stringify(status)}`);
    await sleep(2000);
  }
  throw new Error(`timeout ${job.file}`);
}));
