import "dotenv/config";
import { createWriteStream, readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY || process.env.FAL_API_KEY || process.env.FALAI_KEY;

const MODEL = "bytedance/seedance-2.0/reference-to-video";
const ENDPOINT = `https://fal.run/${MODEL}`;

const promptBase = `Use @Image1 as the visual direction reference and @Image2 as the exact PepeRunner character reference.
Create a premium crypto game hero banner cinematic. Pepe is a glossy 3D green frog runner wearing a red cap, white PepeRunner hoodie, gold chain, black shorts, and oversized sneakers.
He sprints in from the left toward the camera, one shoe close to lens, with a bright green aura behind him, neon speed trails, subtle under-shoe energy impact, and a purple/green cyber tunnel background.
The shot feels like a high-budget mobile game trailer, sharp, polished, saturated, dynamic, with realistic character motion, cinematic depth, and clean compositing.
No floating coins. No doge coins. No random token objects. No text. No logos. No UI panels. No title typography. No buttons. No watermark.`;

function dataUri(file, mimeType) {
  return `data:${mimeType};base64,${readFileSync(file).toString("base64")}`;
}

async function generate({ aspectRatio, output, prompt }) {
  const references = [
    dataUri(join(root, "public/images/hero-banner.png"), "image/png"),
    dataUri(join(root, "public/images/characters/hero-character-cutout-trimmed.png"), "image/png"),
  ];

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_urls: references,
      resolution: "720p",
      duration: "5",
      aspect_ratio: aspectRatio,
      generate_audio: false,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`fal.ai ${response.status}: ${detail}`);
  }

  const result = await response.json();
  const videoUrl = result?.video?.url;
  if (!videoUrl) {
    throw new Error(`fal.ai response did not include video.url: ${JSON.stringify(result)}`);
  }

  await mkdir(dirname(output), { recursive: true });
  const videoResponse = await fetch(videoUrl);
  if (!videoResponse.ok || !videoResponse.body) {
    throw new Error(`Could not download generated video: ${videoResponse.status}`);
  }

  await pipeline(videoResponse.body, createWriteStream(output));
  console.log(`Saved ${output}`);
}

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

await generate({
  aspectRatio: "16:9",
  output: join(root, "public/videos/hero-seedance.mp4"),
  prompt: `${promptBase}
Composition: horizontal 16:9. Keep the right side darker and cleaner so website title and presale UI can sit on top. Pepe occupies the left half and center-left, running toward viewer.`,
});

await generate({
  aspectRatio: "9:16",
  output: join(root, "public/videos/hero-seedance-mobile.mp4"),
  prompt: `${promptBase}
Composition: vertical 9:16. Pepe fills the upper and middle frame, running toward viewer, with lower third slightly darker so mobile UI can sit on top.`,
});
