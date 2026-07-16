import "dotenv/config";
import { createWriteStream, existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY || process.env.FAL_API_KEY || process.env.FALAI_KEY;
const endpoint = "https://queue.fal.run/openai/gpt-image-2";
const outDir = join(root, "public/images/generated/howto");

if (!falKey) throw new Error("Missing FAL_KEY");

const charter = `PepeRunner brand illustration: glossy AAA 3D render, dark navy #07090D background filling the whole frame, neon Pepe green #4ADE80 accents, electric purple #A78BFA rim light, gold highlights.
Wide 3:2 cinematic composition, centered subject with breathing room, soft depth of field, premium toy-like finish. No text, no watermark, no UI chrome.`;

const jobs = [
  {
    file: "connect-wallet.png",
    prompt: `${charter}
Scene: crypto wallet apps as floating glossy 3D rounded-square app icons orbiting a soft green energy ring — the orange MetaMask fox icon, the blue Trust Wallet shield icon, the purple Phantom ghost icon and the blue WalletConnect icon, each as a polished 3D app tile with accurate brand colors and logos, connected by thin glowing green light threads.`,
  },
  {
    file: "favorite-coin.png",
    prompt: `${charter}
Scene: a floating vertical stack of glossy 3D crypto coins — AT THE VERY TOP, biggest and brightest with a golden halo: the $PEPER coin (green enamel face, gold rim, embossed cheeky Pepe frog head with red cap). Below it, smaller orbiting coins with accurate brand marks: Tether USDT teal coin, Ethereum silver-violet coin, BNB gold coin, Solana dark coin with gradient bars, USDC blue coin.`,
  },
  {
    file: "play-earn.png",
    prompt: `${charter}
Scene: the chunky cute 3D Pepe the frog runner (red baseball cap, white tee with round green PEPER badge, blue shorts, white-green sneakers) sprinting joyfully while a trail of gold $ coins he collects flows behind him into a glowing green holographic vault, small rising green arrow made of light above the vault.`,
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
  const output = join(outDir, job.file);
  if (existsSync(output) && process.env.REGENERATE !== "1") {
    console.log(`Skipping existing ${output}`);
    return;
  }
  console.log(`Generating ${job.file}`);
  const submitted = await falFetch(endpoint, {
    method: "POST",
    body: JSON.stringify({ prompt: job.prompt, image_size: { width: 1536, height: 1024 }, quality: "high", num_images: 1, output_format: "png" }),
  });
  for (let i = 0; i < 240; i += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") {
      const result = await falFetch(submitted.response_url);
      const response = await fetch(result.images[0].url);
      await pipeline(response.body, createWriteStream(output));
      console.log(`Saved ${job.file}`);
      return;
    }
    if (status.status === "FAILED") throw new Error(`failed: ${JSON.stringify(status)}`);
    await sleep(2000);
  }
  throw new Error(`timeout ${job.file}`);
}));
