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
const outDir = join(root, "public/images/generated/ui");

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

const shared = `Create a single premium game UI icon asset for PepeRunner.
Style: glossy dark crypto mobile-game interface, neon Pepe green, purple/cyan rim light, doge-yellow highlights, black/navy glass material.
Shape: centered object on a dark transparent-looking square background that will sit on a dark website. No text, no watermark, no UI screenshot, no emoji.
Keep the icon readable at 48px and polished at 256px.`;

const jobs = [
  {
    file: "peper-token-orb.png",
    prompt: `${shared}
Subject: a custom $PEPER token orb, green/gold coin with a subtle runner lightning mark, glossy bevel, soft neon aura.`,
  },
  {
    file: "swap-core.png",
    prompt: `${shared}
Subject: a futuristic swap/exchange core, two curved arrows orbiting a green coin and a cyan stablecoin crystal, cyber glow.`,
  },
  {
    file: "listing-orb.png",
    prompt: `${shared}
Subject: a crypto listing tracker orb, tiny chart grid, gecko-like silhouette abstracted as a friendly green signal, exchange-ready badge energy. No readable brand logos.`,
  },
  {
    file: "audit-shield.png",
    prompt: `${shared}
Subject: a premium audited-security shield, green check core, purple rim, carbon fiber dark metal, smart-contract trust symbol.`,
  },
  {
    file: "token-usdt.png",
    prompt: `${shared}
Subject: a USDT-inspired stablecoin payment badge, emerald tether-like coin mark, premium neon game treatment. No readable logo text.`,
  },
  {
    file: "token-usdc.png",
    prompt: `${shared}
Subject: a USDC-inspired stablecoin payment badge, blue circular dollar-coin energy, premium neon game treatment. No readable logo text.`,
  },
  {
    file: "chain-eth.png",
    prompt: `${shared}
Subject: an Ethereum-inspired network badge, faceted violet crystal diamond, cyber rim lighting, premium neon game treatment. No readable logo text.`,
  },
  {
    file: "chain-bnb.png",
    prompt: `${shared}
Subject: a BNB Chain-inspired network badge, golden geometric diamond coin, premium neon game treatment. No readable logo text.`,
  },
  {
    file: "chain-sol.png",
    prompt: `${shared}
Subject: a Solana-inspired network badge, cyan purple speed bars, premium neon game treatment. No readable logo text.`,
  },
  {
    file: "tracker-market.png",
    prompt: `${shared}
Subject: an abstract market tracker badge for CoinGecko and CoinMarketCap style listings, green signal orb with tiny chart geometry. No readable brand logos.`,
  },
  {
    file: "tracker-dex.png",
    prompt: `${shared}
Subject: an abstract DEX analytics badge for DEXTools and DEXScreener style listings, neon scanner radar with coin route lines. No readable brand logos.`,
  },
  {
    file: "tracker-presale.png",
    prompt: `${shared}
Subject: an abstract presale directory badge, launch checklist slate with green verified signal and gold coin glow. No readable brand logos.`,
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
      image_size: { width: 512, height: 512 },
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
