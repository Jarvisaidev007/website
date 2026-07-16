import "dotenv/config";
import { createWriteStream } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY || process.env.FAL_API_KEY || process.env.FALAI_KEY;
const dir = join(root, process.env.CUTOUT_DIR || "public/images/generated/gear");

const files = process.env.CUTOUT_FILES
  ? process.env.CUTOUT_FILES.split(",")
  : ["genesis-kicks.png", "doge-dashers.png", "pepe-hoodie.png", "runner-cap.png", "neon-sliders.png", "peper-coin.png"];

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
    throw new Error(`fal.ai ${response.status}: ${detail.slice(0, 600)}`);
  }
  return response.json();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function cutout(file) {
  const buf = await readFile(join(dir, file));
  const dataUri = `data:image/png;base64,${buf.toString("base64")}`;
  const submitted = await falFetch("https://queue.fal.run/fal-ai/birefnet/v2", {
    method: "POST",
    body: JSON.stringify({
      image_url: dataUri,
      model: "General Use (Heavy)",
      operating_resolution: "1024x1024",
      output_format: "png",
      refine_foreground: true,
    }),
  });

  for (let attempt = 0; attempt < 120; attempt += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") {
      const result = await falFetch(submitted.response_url);
      const url = result?.image?.url;
      if (!url) throw new Error(`No image for ${file}: ${JSON.stringify(result).slice(0, 400)}`);
      const response = await fetch(url);
      await pipeline(response.body, createWriteStream(join(dir, file)));
      console.log(`Cut out ${file}`);
      return;
    }
    if (status.status === "FAILED") throw new Error(`birefnet failed for ${file}: ${JSON.stringify(status)}`);
    await sleep(1500);
  }
  throw new Error(`Timed out for ${file}`);
}

for (const file of files) {
  await cutout(file);
}
