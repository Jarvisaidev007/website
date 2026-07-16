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

const charter = `PepeRunner brand charter: glossy 3D mobile-game render, dark navy #080B11 background, neon Pepe green #4ADE80 accents, electric purple #A78BFA rim light, gold coin highlights.
Hero character: chunky cute 3D Pepe the frog runner wearing a red baseball cap, white tee with a small round green PEPER badge, blue shorts and chunky white-green sneakers, seen from behind while sprinting.
Rendering: identical game engine look across all screens — same character model, same HUD, same lighting language.
HUD (identical on every screen): top-left round pause icon, top-center gold coin counter, top-right score number, thin green boost meter under the score. No other text anywhere.
Quality bar: AAA mobile game screenshot, crisp edges, no watermark, no gibberish text.`;

const jobs = [
  {
    file: "world-crypto-city.png",
    size: { width: 1024, height: 1536 },
    prompt: `${charter}
Full portrait 9:16 GAMEPLAY SCREENSHOT, edge to edge: the Pepe runner sprints down a three-lane neon highway through CRYPTO CITY — dark cyberpunk skyscrapers, green and purple neon signs, abstract chart billboards, floating gold $ coins in a curved line ahead, purple barrier obstacles. Coin counter "1,248", score "58,300".`,
  },
  {
    file: "world-doge-desert.png",
    size: { width: 1024, height: 1536 },
    prompt: `${charter}
Full portrait 9:16 GAMEPLAY SCREENSHOT, edge to edge: the same Pepe runner sprints down a three-lane sandy canyon road through DOGE DESERT at dusk — giant carved shiba-dog stone monuments, cacti, dust trail, warm gold sky with purple clouds, floating gold $ coins ahead, wooden crate obstacles. Same HUD, coin counter "2,410", score "74,150".`,
  },
  {
    file: "world-moon-base.png",
    size: { width: 1024, height: 1536 },
    prompt: `${charter}
Full portrait 9:16 GAMEPLAY SCREENSHOT, edge to edge: the same Pepe runner bounds in low gravity down a three-lane glowing track on MOON BASE — grey lunar surface, glass dome colony, Earth rising in the black starfield sky, green-purple aurora glow, floating gold $ coins in a high arc, asteroid obstacles. Same HUD, coin counter "3,980", score "112,600".`,
  },
  {
    file: "app-screen-claim.png",
    size: { width: 1024, height: 1536 },
    prompt: `${charter}
Full portrait 9:16 mobile app WALLET / CLAIM SCREEN mockup, edge to edge, same game UI language as the home screen: dark glass panels with neon green outlines, purple rim light.
Layout: top bar with round Pepe avatar and gold coin counter; center shows a large glossy green $PEPER coin (green coin with a subtle runner lightning mark) floating above a dark glass card showing a balance "128,540"; below it a wide glossy green CLAIM button pill; underneath two smaller dark glass tiles with a padlock icon and a chart-arrow icon.
Only allowed text: "128,540" on the balance and "CLAIM" on the button.`,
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
