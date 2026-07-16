import "dotenv/config";
import { createWriteStream, existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY;

async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`fal ${response.status} ${url}: ${(await response.text()).slice(0, 400)}`);
  return response.json();
}

async function runQueue(model, body, label) {
  const submitted = await falFetch(`https://queue.fal.run/${model}`, { method: "POST", body: JSON.stringify(body) });
  for (let i = 0; i < 300; i += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") return falFetch(submitted.response_url);
    if (status.status === "FAILED") throw new Error(`[${label}] failed: ${JSON.stringify(status).slice(0, 300)}`);
    if (i % 15 === 0) console.log(`[${label}] ${status.status}`);
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`[${label}] timeout`);
}

async function download(url, dest) {
  const response = await fetch(url);
  await pipeline(response.body, createWriteStream(dest));
  console.log("saved", dest.split("/").pop());
}

const audioDir = join(root, "public/game/audio");
const skyDir = join(root, "public/game/world");
await mkdir(audioDir, { recursive: true });

// ===== Music (CassetteAI) =====
if (!existsSync(join(audioDir, "bgmusic.mp3")) || process.env.REGENERATE === "1") {
  const music = await runQueue(
    "cassetteai/music-generator",
    { prompt: "Upbeat energetic synthwave chiptune endless-runner video game music, driving bassline, catchy arcade melody, neon retro-futuristic vibe, seamless loop, no vocals", duration: 120 },
    "music",
  );
  const url = music?.audio_file?.url || music?.audio?.url || music?.url;
  if (url) await download(url, join(audioDir, "bgmusic.mp3"));
  else console.log("music output:", JSON.stringify(music).slice(0, 300));
}

// ===== SFX (ElevenLabs) =====
const sfx = [
  ["coin.mp3", "bright cheerful arcade coin pickup chime, short single ding, video game sound effect", 1],
  ["jump.mp3", "cartoon character jump, quick springy whoosh up, video game sound effect", 1],
  ["slide.mp3", "fast slide swoosh on the ground, short, video game sound effect", 1],
  ["crash.mp3", "cartoon crash impact thud with a comedic wobble, game over hit, video game sound effect", 2],
  ["powerup.mp3", "magical power up sparkle rising arpeggio, video game sound effect", 2],
];
for (const [file, text, seconds] of sfx) {
  const dest = join(audioDir, file);
  if (existsSync(dest) && process.env.REGENERATE !== "1") continue;
  const result = await runQueue(
    "fal-ai/elevenlabs/sound-effects/v2",
    { text, duration_seconds: seconds, output_format: "mp3_44100_128" },
    file,
  );
  const url = result?.audio?.url || result?.audio_file?.url || result?.url;
  if (url) await download(url, dest);
  else console.log(file, "output:", JSON.stringify(result).slice(0, 300));
}

// ===== World skies (gpt-image-2) =====
const skies = [
  ["city-sky.png", `Video game SKY texture, wide night sky over a cyberpunk city: deep dark blue-violet gradient with faint neon glow on the horizon, sparse stars, thin clouds catching purple light. No buildings, no ground, no text, no watermark. Horizontally repeating.`],
  ["desert-sky.png", `Video game SKY texture, wide desert sunset sky: warm orange to golden yellow gradient, a big soft sun glow low on the horizon, purple-tinted clouds. No ground, no text, no watermark. Horizontally repeating.`],
  ["moon-sky.png", `Video game SKY texture, wide outer space sky seen from the moon: pure black with dense stars, planet Earth rising blue and bright at center-left, a faint green aurora ribbon. No ground, no text, no watermark. Horizontally repeating.`],
];
for (const [file, prompt] of skies) {
  const dest = join(skyDir, file);
  if (existsSync(dest) && process.env.REGENERATE !== "1") continue;
  const result = await runQueue(
    "openai/gpt-image-2",
    { prompt, image_size: { width: 1536, height: 1024 }, quality: "high", num_images: 1, output_format: "png" },
    file,
  );
  await download(result.images[0].url, dest);
}

console.log("AUDIO + SKIES DONE");
