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
const workDir = join(root, ".tmp", "hero-seedance-plain-wardrobe");
const resolution = process.env.SEEDANCE_RESOLUTION || "1080p";
const duration = process.env.SEEDANCE_DURATION || "5";

const promptBase = `Use @Image1 only as the clean neon tunnel / loop composition reference: character scale, front-facing sprint direction, camera angle, left-side placement, and empty dark right side.
Use @Image2 as the strict wardrobe reference: simple matte white PEPE RUNNER cotton shirt / sweatshirt, plain fabric, normal black chest print, gold chain, black shorts, white sneakers.

Create a premium HD 3D website hero video loop where PepeRunner runs toward the camera in place. He must be front-facing or only slightly three-quarter, athletic and focused, with a strong arm pump, alternating leg cycle, and a green shockwave only under the shoe.

WARDROBE LOCK - this is the most important requirement:
- The torso must stay plain matte white cotton from the first frame to the final frame.
- No glossy plastic, no metallic fabric, no translucent fabric, no glowing torso, no shiny half-shirt, no fluo hoodie, no cyber armor.
- No green patches, no green sleeve icons, no shoulder badge, no neon circuit pattern, no token logo on the shirt, no coin graphic replacing letters.
- Keep only a normal dark PEPE RUNNER chest print, like @Image2. The print must not glow.
- The clothes must not morph, change color, or become more futuristic during the loop.

CHARACTER LOCK:
- Exactly one PepeRunner for the whole clip.
- Red backward cap, confident focused Pepe face, eyes toward camera, gold chain, black shorts, white oversized sneakers.
- No dumb vacant expression, no crossed eyes, no babyish face, no face morphing, no extra limbs, no duplicate character.

LOOP LOCK:
- One complete running gait cycle.
- First and final frames should be very close in pose, scale and screen position.
- No camera cut, no scene change, no fade in, no fade out, no text overlays.

BACKGROUND LOCK:
- Neon speed tunnel and grid can move fast behind him.
- Keep the right side clean, darker and empty for website UI.
- No coins, no doge coins, no ethereum crystals, no bitcoin icons, no floating tokens, no title typography, no presale panel, no buttons, no watermark.

QUALITY:
- Crisp 1080p HD, sharp face, sharp matte clothing, clean edges, low-compression look, minimal character motion blur.`;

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

function cropWardrobeReference(output) {
  run("magick", [
    join(root, "public/images/hero-banner.png"),
    "-crop",
    "430x360+90+135",
    "-resize",
    "1200x1005",
    "-gravity",
    "center",
    "-extent",
    "1200x1005",
    output,
  ]);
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

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

await rm(workDir, { recursive: true, force: true });
await mkdir(workDir, { recursive: true });

const loopAnchor = join(workDir, "loop-anchor.png");
const wardrobeReference = join(workDir, "wardrobe-reference.png");
const rawVideo = join(workDir, "raw.mp4");
const outputMp4 = join(workDir, "hero-seedance-plain-wardrobe.mp4");

extractFrame(join(root, "public/videos/hero-seedance.mp4"), loopAnchor, ["-ss", "0"]);
cropWardrobeReference(wardrobeReference);

await falGenerate({
  output: rawVideo,
  aspectRatio: "16:9",
  imageUrls: [
    dataUri(loopAnchor, "image/png"),
    dataUri(wardrobeReference, "image/png"),
  ],
  prompt: `${promptBase}
Horizontal 16:9 website hero. PepeRunner stays on the left / center-left. The right half remains darker, clean, and empty. Replace the current cyber hoodie details from @Image1 with the simple matte white shirt/sweatshirt from @Image2.`,
});

normalizeMp4(rawVideo, outputMp4);
normalizeWebm(rawVideo, outputMp4.replace(/\.mp4$/, ".webm"));
makePoster(outputMp4, join(workDir, "hero-seedance-plain-wardrobe-poster.jpg"));

console.log(`Plain wardrobe loop candidate saved ${outputMp4}`);
