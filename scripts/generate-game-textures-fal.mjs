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
const outDir = join(root, "public/game/tex");

const jobs = [
  {
    file: "tunnel-wall.png",
    size: { width: 1024, height: 1024 },
    prompt: `Seamless tileable video game TEXTURE, flat frontal view: dark futuristic crypto-city building wall — graphite tech panels with thin glowing neon green #4ADE80 light seams, small glowing purple #A78BFA window strips, subtle circuit lines and vents. Perfectly tileable on all edges, even lighting, no perspective, no text, no watermark. AAA mobile game quality.`,
  },
  {
    file: "crate.png",
    size: { width: 1024, height: 1024 },
    prompt: `Seamless video game TEXTURE, flat frontal view of a crypto server crate face: dark armored metal panel with glowing cyan #38BDF8 hexagon emblem in the center, neon seams on the edges, rivets, vents. Square composition filling the frame, even lighting, no perspective, no text, no watermark. AAA mobile game quality.`,
  },
  {
    file: "barrel.png",
    size: { width: 1024, height: 1024 },
    prompt: `Seamless video game TEXTURE, flat unwrapped side of a futuristic energy barrel: dark graphite metal drum surface with two glowing neon green #4ADE80 horizontal bands and a small purple warning stripe, subtle scratches. Horizontally tileable, even lighting, no perspective, no text, no watermark. AAA mobile game quality.`,
  },
];

async function falFetch(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) } });
  if (!response.ok) throw new Error(`fal.ai ${response.status}: ${(await response.text()).slice(0, 600)}`);
  return response.json();
}

await mkdir(outDir, { recursive: true });
await Promise.all(jobs.map(async (job) => {
  const output = join(outDir, job.file);
  if (existsSync(output) && process.env.REGENERATE !== "1") return console.log(`skip ${job.file}`);
  console.log(`Generating ${job.file}`);
  const submitted = await falFetch(endpoint, { method: "POST", body: JSON.stringify({ prompt: job.prompt, image_size: job.size, quality: "high", num_images: 1, output_format: "png" }) });
  for (let i = 0; i < 240; i += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") {
      const result = await falFetch(submitted.response_url);
      const response = await fetch(result.images[0].url);
      await pipeline(response.body, createWriteStream(output));
      return console.log(`Saved ${job.file}`);
    }
    if (status.status === "FAILED") throw new Error(`failed ${job.file}`);
    await new Promise((r) => setTimeout(r, 2000));
  }
}));
console.log("textures done");
