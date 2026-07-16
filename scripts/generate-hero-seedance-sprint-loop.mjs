import "dotenv/config";
import { createWriteStream, readFileSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY || process.env.FAL_API_KEY || process.env.FALAI_KEY;

const MODEL = "bytedance/seedance-2.0/reference-to-video";
const ENDPOINT = `https://fal.run/${MODEL}`;
const workDir = join(root, ".tmp", "hero-seedance-sprint-loop");
const resolution = process.env.SEEDANCE_RESOLUTION || "1080p";
const duration = process.env.SEEDANCE_DURATION || "5";

const promptBase = `Use @Image1 as the hero mockup reference for pose, energy, camera angle and neon speed tunnel. Use @Image2 as the cleaner character reference for premium 3D material quality.
Create a high-end crypto game hero background video loop with PepeRunner sprinting toward the camera, front-facing or only slightly three-quarter.
The run must feel powerful and athletic: forward lean, strong arm pump, clear alternating leg cycle, one oversized glowing sneaker driving toward the viewer, fast neon grid rushing backward under him, green shockwave under the foot.
Keep PepeRunner in a stable left / center-left hero composition so website title and presale UI can sit on the right.
Keep exactly one consistent character for the entire video: red backward cap, white PEPE RUNNER shirt or hoodie, gold chain, black shorts or black athletic pants, white oversized sneakers with green glow. Do not switch clothes mid-video.
Expression direction: confident, sharp, focused Pepe grin. Eyes look toward the camera. Avoid dumb, vacant, babyish, crossed-eye, sleepy or confused facial expressions.
Loop direction: character stays roughly the same scale and screen position while the background speed tunnel moves, making an endless sprint cycle for a website hero.
Remove all mockup UI from @Image1. No coins, no doge coins, no ethereum crystals, no bitcoin icons, no floating tokens, no title typography, no presale panel, no buttons, no logos besides small clothing print, no watermark.
No morphing, no face changes, no extra limbs, no duplicate character, no camera cuts, no scene changes.`;

function dataUri(file, mimeType) {
  return `data:${mimeType};base64,${readFileSync(file).toString("base64")}`;
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8", stdio: "pipe" });
  if (result.status !== 0) {
    throw new Error(`${command} failed:\n${result.stderr || result.stdout}`);
  }
  return result.stdout.trim();
}

async function download(url, output) {
  await mkdir(dirname(output), { recursive: true });
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Could not download generated video: ${response.status}`);
  }
  await pipeline(response.body, createWriteStream(output));
}

async function falGenerate({ imageUrls, prompt, aspectRatio, output }) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_urls: imageUrls,
      resolution,
      duration,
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

  await download(videoUrl, output);
  console.log(`Saved ${output}`);
}

function normalizeMp4(input, output) {
  run("ffmpeg", [
    "-y",
    "-i",
    input,
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "18",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    output,
  ]);
}

function normalizeWebm(input, output) {
  run("ffmpeg", [
    "-y",
    "-i",
    input,
    "-an",
    "-c:v",
    "libvpx-vp9",
    "-b:v",
    "0",
    "-crf",
    "30",
    "-row-mt",
    "1",
    "-deadline",
    "good",
    "-cpu-used",
    "4",
    "-pix_fmt",
    "yuv420p",
    output,
  ]);
}

function makePoster(input, output) {
  run("ffmpeg", ["-y", "-ss", "0.18", "-i", input, "-frames:v", "1", "-q:v", "2", output]);
}

async function generateVariant({ name, aspectRatio, output, compositionPrompt }) {
  const variantDir = join(workDir, name);
  const rawVideo = join(variantDir, "raw.mp4");
  await mkdir(variantDir, { recursive: true });

  await falGenerate({
    output: rawVideo,
    aspectRatio,
    imageUrls: [
      dataUri(join(root, "public/images/hero-banner.png"), "image/png"),
      dataUri(join(root, "public/images/characters/hero-character-cutout-trimmed.png"), "image/png"),
    ],
    prompt: `${promptBase}
${compositionPrompt}`,
  });

  await mkdir(dirname(output), { recursive: true });
  normalizeMp4(rawVideo, output);
  normalizeWebm(rawVideo, output.replace(/\.mp4$/, ".webm"));
  console.log(`Sprint loop saved ${output}`);
}

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

await rm(workDir, { recursive: true, force: true });
await mkdir(workDir, { recursive: true });

await generateVariant({
  name: "desktop",
  aspectRatio: "16:9",
  output: join(root, ".tmp/hero-seedance-sprint-loop/hero-seedance-sprint.mp4"),
  compositionPrompt:
    "Horizontal 16:9. PepeRunner dominates the left half like the mockup, with the front sneaker and green trail selling speed. Right half remains darker, clean, no objects, ready for overlaid website UI.",
});

await generateVariant({
  name: "mobile",
  aspectRatio: "9:16",
  output: join(root, ".tmp/hero-seedance-sprint-loop/hero-seedance-sprint-mobile.mp4"),
  compositionPrompt:
    "Vertical 9:16. PepeRunner stays centered and close to camera, sprinting toward the viewer with a clear athletic stride. Keep the lower third readable and darker for mobile UI.",
});

makePoster(
  join(root, ".tmp/hero-seedance-sprint-loop/hero-seedance-sprint.mp4"),
  join(root, ".tmp/hero-seedance-sprint-loop/hero-seedance-sprint-poster.jpg"),
);
