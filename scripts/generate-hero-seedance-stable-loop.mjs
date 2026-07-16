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
const workDir = join(root, ".tmp", "hero-seedance-stable-loop");
const resolution = process.env.SEEDANCE_RESOLUTION || "1080p";
const duration = process.env.SEEDANCE_DURATION || "5";

const promptBase = `Use @Image1 as the exact visual starting reference and @Image2 as the exact character identity reference.
Create a premium crypto game hero video loop where PepeRunner runs toward the camera in place, front-facing or only 5 degrees three-quarter at most.
Pepe must keep exactly the same outfit, body shape, colors, materials and accessories for the entire video: red cap, white PepeRunner hoodie, gold chain, black shorts, white oversized sneakers.
Lock the character design. No outfit changes, no clothing morphing, no new logos, no text changes, no color shifts, no face changes, no body deformation.
Keep the camera nearly locked. Animate a clean endless running cycle: subtle body bounce, arm pump, leg cycle, under-shoe green glow, green aura and neon speed tunnel moving behind him.
Start and end should feel like the same run cycle for a seamless website hero loop.
No floating coins. No doge coins. No random token objects. No UI panels. No title typography. No buttons. No watermark.`;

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

function extractFrame(input, output) {
  run("ffmpeg", ["-y", "-ss", "0.3", "-i", input, "-frames:v", "1", output]);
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

function normalizeVideo(input, output) {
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

async function generateStableVariant({ name, aspectRatio, sourceVideo, output, compositionPrompt }) {
  const variantDir = join(workDir, name);
  await mkdir(variantDir, { recursive: true });

  const seedFrame = join(variantDir, "seed-frame.png");
  const rawVideo = join(variantDir, "raw.mp4");
  extractFrame(sourceVideo, seedFrame);

  await falGenerate({
    output: rawVideo,
    aspectRatio,
    imageUrls: [dataUri(seedFrame, "image/png"), dataUri(join(root, "public/images/characters/hero-character-cutout-trimmed.png"), "image/png")],
    prompt: `${promptBase}
${compositionPrompt}`,
  });

  await mkdir(dirname(output), { recursive: true });
  normalizeVideo(rawVideo, output);
  normalizeWebm(rawVideo, output.replace(/\.mp4$/, ".webm"));
  console.log(`Stable loop saved ${output}`);
}

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

await rm(workDir, { recursive: true, force: true });
await mkdir(workDir, { recursive: true });

await generateStableVariant({
  name: "desktop",
  aspectRatio: "16:9",
  sourceVideo: join(root, "public/videos/hero-seedance.mp4"),
  output: join(root, "public/videos/hero-seedance.mp4"),
  compositionPrompt:
    "Horizontal 16:9 website hero. Pepe stays on the left and center-left, facing the viewer while running in place. Keep the right side darker and cleaner for overlaid website title and presale UI.",
});

await generateStableVariant({
  name: "mobile",
  aspectRatio: "9:16",
  sourceVideo: join(root, "public/videos/hero-seedance-mobile.mp4"),
  output: join(root, "public/videos/hero-seedance-mobile.mp4"),
  compositionPrompt:
    "Vertical 9:16 mobile hero. Pepe stays centered, facing the viewer while running in place. Keep the lower third slightly darker for mobile UI.",
});
