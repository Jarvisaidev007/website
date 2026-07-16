import "dotenv/config";
import { createWriteStream, readFileSync, writeFileSync } from "node:fs";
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
const workDir = join(root, ".tmp", "hero-seedance-loop");
const resolution = process.env.SEEDANCE_RESOLUTION || "1080p";
const duration = process.env.SEEDANCE_DURATION || "5";
const fadeDuration = Number(process.env.SEEDANCE_LOOP_FADE || "0.08");

const stylePrompt = `Premium crypto game hero banner cinematic. Pepe is a glossy 3D green frog runner wearing a red cap, white PepeRunner hoodie, gold chain, black shorts, and oversized sneakers.
Pepe runs toward camera in a frontal or only very slightly three-quarter angle. Keep him facing forward through the whole shot, never profile, never side-on.
Use a bright green aura behind him, neon purple and green speed trails, a subtle under-shoe glow impact, and a deep cyber runner tunnel background.
High quality, sharp, polished, saturated, cinematic depth, clean compositing, smooth character motion, stable identity.
No floating coins. No doge coins. No random token objects. No text. No logos. No UI panels. No title typography. No buttons. No watermark.`;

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

function probeDuration(file) {
  return Number(
    run("ffprobe", [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=nw=1:nk=1",
      file,
    ]),
  );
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

function extractLastFrame(video, output) {
  run("ffmpeg", ["-y", "-sseof", "-0.08", "-i", video, "-frames:v", "1", output]);
}

function concatVideos(main, tail, output) {
  run("ffmpeg", [
    "-y",
    "-i",
    main,
    "-i",
    tail,
    "-filter_complex",
    "[0:v]fps=24,format=yuv420p[v0];[1:v]fps=24,format=yuv420p[v1];[v0][v1]concat=n=2:v=1:a=0[v]",
    "-map",
    "[v]",
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "18",
    "-movflags",
    "+faststart",
    output,
  ]);
}

function makeLoop(body, output) {
  const totalDuration = probeDuration(body);
  const offset = Math.max(0.1, totalDuration - fadeDuration);

  run("ffmpeg", [
    "-y",
    "-i",
    body,
    "-filter_complex",
    `[0:v]split=2[base][head];[head]trim=start=0:duration=${fadeDuration},setpts=PTS-STARTPTS,reverse[headr];[base][headr]xfade=transition=fade:duration=${fadeDuration}:offset=${offset},format=yuv420p[v]`,
    "-map",
    "[v]",
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    "18",
    "-movflags",
    "+faststart",
    output,
  ]);
}

async function generateLoopVariant({ name, aspectRatio, output, compositionPrompt }) {
  const variantDir = join(workDir, name);
  await mkdir(variantDir, { recursive: true });

  const heroReference = dataUri(join(root, "public/images/hero-banner.png"), "image/png");
  const characterReference = dataUri(join(root, "public/images/characters/hero-character-cutout-trimmed.png"), "image/png");

  const main = join(variantDir, "main.mp4");
  const lastFrame = join(variantDir, "last-frame.png");
  const tail = join(variantDir, "tail.mp4");
  const body = join(variantDir, "body.mp4");

  await falGenerate({
    output: main,
    aspectRatio,
    imageUrls: [heroReference, characterReference],
    prompt: `${stylePrompt}
Use @Image1 as the visual direction reference and @Image2 as the exact PepeRunner character reference.
${compositionPrompt}
Loop requirement: at the end of the shot Pepe must still be running toward the camera front-on or only slightly angled, with the same energy and camera distance, so the motion can continue infinitely.`,
  });

  extractLastFrame(main, lastFrame);
  const lastFrameReference = dataUri(lastFrame, "image/png");

  await falGenerate({
    output: tail,
    aspectRatio,
    imageUrls: [lastFrameReference, characterReference],
    prompt: `${stylePrompt}
Use @Image1 as the exact starting frame and @Image2 as the character identity reference.
Continue the same run cycle from the exact frame. Pepe keeps running toward camera, front-facing or only very slightly three-quarter. Preserve the same hoodie, cap, chain, body shape, lighting, lens, neon tunnel, green aura and under-shoe glow.
The continuation should feel like the same shot, not a new scene. End with Pepe still front-facing and running toward the viewer.`,
  });

  concatVideos(main, tail, body);
  await mkdir(dirname(output), { recursive: true });
  makeLoop(body, output);
  console.log(`Loop saved ${output}`);
}

if (!falKey) {
  throw new Error("Missing FAL_KEY. Add FAL_KEY=... to site/.env or export it before running this script.");
}

await rm(workDir, { recursive: true, force: true });
await mkdir(workDir, { recursive: true });

await generateLoopVariant({
  name: "desktop",
  aspectRatio: "16:9",
  output: join(root, "public/videos/hero-seedance.mp4"),
  compositionPrompt:
    "Horizontal 16:9 website hero. Pepe occupies the left and center-left, running toward viewer. Keep the right side darker and cleaner for overlaid website title and presale UI.",
});

await generateLoopVariant({
  name: "mobile",
  aspectRatio: "9:16",
  output: join(root, "public/videos/hero-seedance-mobile.mp4"),
  compositionPrompt:
    "Vertical 9:16 mobile hero. Pepe fills the upper and middle frame while running toward viewer. Keep the lower third slightly darker for mobile UI.",
});

writeFileSync(join(workDir, "done.txt"), `Generated ${new Date().toISOString()}\n`);
