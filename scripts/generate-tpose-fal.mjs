import "dotenv/config";
import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY || process.env.FAL_API_KEY || process.env.FALAI_KEY;

const prompt = `Character reference for 3D auto-rigging, matching this exact game character: a CHUNKY plump cute 3D Pepe the frog runner, big round head wearing a RED BASEBALL CAP forward, chubby body, thick limbs — standing in a STRICT T-POSE, arms perfectly horizontal fully extended, legs straight and apart, facing the camera straight on.
Outfit: bright BLUE t-shirt with "PEPE" written in white on the chest, RED shorts, white sneakers with orange accents, green skin, red cap clearly visible on the head.
Slightly elongated well-separated arms and legs for rigging, visible neck, distinct hands and feet.
Full body head to toe, perfectly symmetrical, neutral even studio lighting, AAA mobile-game toy render like Subway Surfers characters.
FULLY TRANSPARENT BACKGROUND, no floor, no shadow, no watermark.`;

async function falFetch(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) } });
  if (!response.ok) throw new Error(`fal.ai ${response.status}: ${(await response.text()).slice(0, 600)}`);
  return response.json();
}

await mkdir(join(root, "public/game/3d"), { recursive: true });
const submitted = await falFetch("https://queue.fal.run/openai/gpt-image-2", {
  method: "POST",
  body: JSON.stringify({ prompt, image_size: { width: 1024, height: 1536 }, quality: "high", num_images: 1, output_format: "png" }),
});
for (let i = 0; i < 240; i += 1) {
  const status = await falFetch(submitted.status_url);
  if (status.status === "COMPLETED") {
    const result = await falFetch(submitted.response_url);
    const response = await fetch(result.images[0].url);
    await pipeline(response.body, createWriteStream(join(root, "public/game/3d/pepe-tpose.png")));
    console.log("Saved pepe-tpose.png");
    process.exit(0);
  }
  if (status.status === "FAILED") throw new Error("failed");
  await new Promise((r) => setTimeout(r, 2000));
}
