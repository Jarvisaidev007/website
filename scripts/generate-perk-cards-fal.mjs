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

const shared = `Create a single premium collectible trading card in the style of Pokemon and Yu-Gi-Oh TCG cards, reimagined for the PepeRunner crypto runner game.
Portrait card, full ornate metallic frame with holographic foil edges, a rarity gem in the corner, a title plate at the top and a glossy art window in the middle.
Art direction: dark glossy crypto game aesthetic, neon Pepe green, purple and cyan rim light, doge-yellow highlights, premium holographic shine.
Mascot when shown: a cool cartoon Pepe the frog runner wearing a red cap, white PepeRunner hoodie, gold chain, white oversized sneakers.
The card must clearly show a bonus/power-up banner. Keep any text short, bold and correctly spelled. No real-world brand logos, no watermark, no extra cards, single card centered on a dark background.`;

const jobs = [
  {
    file: "card-og-skin.png",
    prompt: `${shared}
Card title: "OG RUNNER". Rarity: LEGENDARY (gold gem). Art: the Pepe runner mascot in a heroic dynamic running pose bursting with green energy. Bonus banner text: "EXCLUSIVE HOLDER SKIN". Frame color: gold and green holo.`,
  },
  {
    file: "card-coin-rush.png",
    prompt: `${shared}
Card title: "COIN RUSH". Rarity: EPIC (purple gem). Art: a stream of glowing green PEPER coins and a magnet power-up. Bonus banner text: "x2 COINS". Frame color: purple and green holo.`,
  },
  {
    file: "card-leaderboard.png",
    prompt: `${shared}
Card title: "TOP RUNNER". Rarity: RARE (cyan gem). Art: a neon podium and trophy with leaderboard ranks glowing. Bonus banner text: "WEEKLY $PEPER REWARDS". Frame color: cyan and green holo.`,
  },
  {
    file: "card-referral.png",
    prompt: `${shared}
Card title: "RECRUITER". Rarity: RARE (green gem). Art: two Pepe runners high-fiving with a glowing referral link portal. Bonus banner text: "+10% USDT CASHBACK". Frame color: green holo.`,
  },
  {
    file: "card-staking.png",
    prompt: `${shared}
Card title: "VAULT KEEPER". Rarity: EPIC (gold gem). Art: a glowing crypto vault with green PEPER tokens stacking and an upward APY arrow. Bonus banner text: "250% APY STAKING". Frame color: gold and green holo.`,
  },
  {
    file: "card-turbo.png",
    prompt: `${shared}
Card title: "TURBO DASH". Rarity: EPIC (cyan gem). Art: the Pepe runner in a neon speed tunnel with motion blur and a rocket boost under his sneakers. Bonus banner text: "SPEED BOOST". Frame color: cyan and green holo.`,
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
      image_size: { width: 1024, height: 1536 },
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

console.log("All perk cards generated.");
