import "dotenv/config";
import { createWriteStream, existsSync, readFileSync } from "node:fs";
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
const workDir = join(root, ".tmp", "hero-seedance-matte-loop");
const resolution = process.env.SEEDANCE_RESOLUTION || "1080p";
const duration = process.env.SEEDANCE_DURATION || "5";

const promptBase = `Use @Image1 as the exact character, clothing, pose, framing and loop anchor. The first frame and final frame of the video should be extremely close to @Image1, like one complete seamless running cycle.

Create a premium HD 3D website hero video loop where PepeRunner sprints toward the camera in place while the neon speed tunnel moves behind him.
Keep one consistent PepeRunner for the whole clip: red backward cap, focused confident Pepe face, gold chain, plain matte white cotton hoodie / sweatshirt, black athletic shorts, white oversized sneakers.

The hoodie must stay simple and matte from frame 1 to the final frame. It can have a normal dark PEPE RUNNER chest print, but it must not become luminous.
Absolute clothing bans: no shiny torso, no translucent fabric, no glossy plastic hoodie, no metallic hoodie, no green glowing chest print, no neon circuit panel on the chest, no glowing torso, no outfit morphing, no shirt changing.
Only the shoe soles, under-foot shockwave, and trail behind the runner may glow green.

Animation direction: athletic sprint, forward lean, arm pump, clear alternating leg cycle, subtle body bounce, no camera cuts, no fade-in, no fade-out, no duplicate character.
Loop direction: one complete gait cycle that starts and ends in nearly the same pose, scale and screen position. Keep the right side clean and darker for website UI.
No coins, no doge coins, no ethereum crystals, no bitcoin icons, no floating tokens, no title typography, no presale panel, no buttons, no watermark.
Quality: crisp HD render, sharp face, sharp hoodie, clean edges, low compression look, minimal character motion blur.`;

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

function extractFrame(input, output, timingArgs) {
  run("ffmpeg", ["-y", ...timingArgs, "-i", input, "-frames:v", "1", output]);
}

async function download(url, output) {
  await mkdir(dirname(output), { recursive: true });
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Could not download generated video: ${response.status}`);
  }
  await pipeline(response.body, createWriteStream(output));
}

async function falGenerate({ imageUrl, prompt, aspectRatio, output }) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Key ${falKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_urls: [imageUrl],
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
    "-vf",
    "unsharp=5:5:0.35:3:3:0.15",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "14",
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
    "-vf",
    "unsharp=5:5:0.35:3:3:0.15",
    "-c:v",
    "libvpx-vp9",
    "-b:v",
    "0",
    "-crf",
    "22",
    "-row-mt",
    "1",
    "-deadline",
    "good",
    "-cpu-used",
    "3",
    "-pix_fmt",
    "yuv420p",
    output,
  ]);
}

function makePoster(input, output) {
  run("ffmpeg", ["-y", "-ss", "0.2", "-i", input, "-frames:v", "1", "-q:v", "1", output]);
}

async function generateVariant({ name, aspectRatio, anchorImage, output, compositionPrompt }) {
  const variantDir = join(workDir, name);
  const rawVideo = join(variantDir, "raw.mp4");
  await mkdir(variantDir, { recursive: true });

  await falGenerate({
    output: rawVideo,
    aspectRatio,
    imageUrl: dataUri(anchorImage, anchorImage.endsWith(".png") ? "image/png" : "image/jpeg"),
    prompt: `${promptBase}
${compositionPrompt}`,
  });

  await mkdir(dirname(output), { recursive: true });
  normalizeMp4(rawVideo, output);
  normalizeWebm(rawVideo, output.replace(/\.mp4$/, ".webm"));
  console.log(`Matte loop candidate saved ${output}`);
}

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

await rm(workDir, { recursive: true, force: true });
await mkdir(workDir, { recursive: true });

const desktopAnchor = join(root, "public/images/generated/hero-loop-anchor-desktop.jpg");
const mobileAnchor = join(root, "public/images/generated/hero-loop-anchor-mobile.jpg");
const only = process.env.ONLY;

if (only !== "mobile") {
  await generateVariant({
    name: "desktop",
    aspectRatio: "16:9",
    anchorImage: process.env.DESKTOP_ANCHOR ? join(root, process.env.DESKTOP_ANCHOR) : desktopAnchor,
    output: join(workDir, "hero-seedance-matte-loop.mp4"),
    compositionPrompt:
      "Horizontal 16:9. PepeRunner remains on the left / center-left and the right side remains dark and empty for website title and presale UI.",
  });
}

const mobileAnchorFallback = join(workDir, "mobile-anchor-fallback.jpg");
if (!existsSync(mobileAnchor)) {
  extractFrame(join(root, "public/videos/hero-seedance-mobile.mp4"), mobileAnchorFallback, ["-ss", "0.25"]);
}

if (only !== "desktop") {
  await generateVariant({
    name: "mobile",
    aspectRatio: "9:16",
    anchorImage: process.env.MOBILE_ANCHOR
      ? join(root, process.env.MOBILE_ANCHOR)
      : existsSync(mobileAnchor)
        ? mobileAnchor
        : mobileAnchorFallback,
    output: join(workDir, "hero-seedance-matte-loop-mobile.mp4"),
    compositionPrompt:
      "Vertical 9:16. Adapt the reference to a full portrait composition. PepeRunner should be fully visible, centered and close to camera, with enough darker space in the lower third for mobile UI.",
  });
}

if (only !== "mobile") {
  makePoster(join(workDir, "hero-seedance-matte-loop.mp4"), join(workDir, "hero-seedance-matte-loop-poster.jpg"));
}
