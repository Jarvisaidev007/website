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
const workDir = join(root, ".tmp", "hero-seedance-hd-loop");
const resolution = process.env.SEEDANCE_RESOLUTION || "1080p";
const duration = process.env.SEEDANCE_DURATION || "5";

const promptBase = `Use @Image1 as the exact loop anchor for character pose, scale, camera angle, screen position and neon tunnel composition.
The generated video must start from a very similar frame to @Image1 and return to a very similar frame at the final frame, like one complete seamless sprint gait cycle.
Use @Image2 only as the clothing simplicity reference: matte white simple hoodie / sweatshirt, non-glossy cotton fabric, clean black PEPE RUNNER chest print.

Create a premium HD 3D crypto game hero background loop. PepeRunner sprints toward the camera in place, front-facing or only slightly three-quarter, with the neon grid and speed tunnel moving behind him.
The run must look athletic and powerful: forward lean, strong arm pump, clear alternating leg cycle, one oversized sneaker driving toward camera, green shockwave under the foot.
Keep exactly one consistent PepeRunner for the whole clip: red backward cap, gold chain, matte white simple hoodie, black athletic shorts or pants, white oversized sneakers with green sole glow.

Strict clothing rules: no shiny torso, no translucent hoodie, no glass fabric, no metallic hoodie, no glowing chest panel, no large neon circuit pattern across the chest, no shirt morphing, no changing outfit. Only the shoe soles and under-foot aura can glow.
Strict face rules: focused confident Pepe grin, eyes looking toward camera, no dumb vacant expression, no crossed eyes, no babyish face, no face morphing.
Strict loop rules: no first-frame character change, no sudden pose jump, no duplicate character, no camera cut, no scene change, no fade-to-black, no fade-in, no fade-out.
No coins, no doge coins, no ethereum crystals, no bitcoin icons, no floating tokens, no title typography, no presale UI, no buttons, no watermark.
Quality: crisp HD render, sharp face and clothing, high detail, low compression, clean edges, cinematic lighting, minimal motion blur on the character.`;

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

async function generateVariant({ name, aspectRatio, sourceVideo, output, compositionPrompt }) {
  const variantDir = join(workDir, name);
  const rawVideo = join(variantDir, "raw.mp4");
  const loopAnchor = join(variantDir, "loop-anchor.png");
  const simpleClothing = join(variantDir, "simple-clothing-reference.png");
  await mkdir(variantDir, { recursive: true });

  extractFrame(sourceVideo, loopAnchor, ["-sseof", "-0.12"]);
  extractFrame(sourceVideo, simpleClothing, ["-ss", "0"]);

  await falGenerate({
    output: rawVideo,
    aspectRatio,
    imageUrls: [
      dataUri(loopAnchor, "image/png"),
      dataUri(simpleClothing, "image/png"),
    ],
    prompt: `${promptBase}
${compositionPrompt}`,
  });

  await mkdir(dirname(output), { recursive: true });
  normalizeMp4(rawVideo, output);
  normalizeWebm(rawVideo, output.replace(/\.mp4$/, ".webm"));
  console.log(`HD loop candidate saved ${output}`);
}

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

await rm(workDir, { recursive: true, force: true });
await mkdir(workDir, { recursive: true });

await generateVariant({
  name: "desktop",
  aspectRatio: "16:9",
  sourceVideo: join(root, "public/videos/hero-seedance.mp4"),
  output: join(workDir, "hero-seedance-hd-loop.mp4"),
  compositionPrompt:
    "Horizontal 16:9 website hero. PepeRunner stays on the left / center-left. Keep the right side darker and cleaner for overlaid title and presale panel. Preserve the current clean neon tunnel depth, but make the hoodie matte and simple.",
});

await generateVariant({
  name: "mobile",
  aspectRatio: "9:16",
  sourceVideo: join(root, "public/videos/hero-seedance-mobile.mp4"),
  output: join(workDir, "hero-seedance-hd-loop-mobile.mp4"),
  compositionPrompt:
    "Vertical 9:16 mobile hero. PepeRunner stays centered and close to camera while sprinting toward the viewer. Keep the hoodie matte and simple, and keep the lower third dark enough for mobile UI.",
});

makePoster(join(workDir, "hero-seedance-hd-loop.mp4"), join(workDir, "hero-seedance-hd-loop-poster.jpg"));
