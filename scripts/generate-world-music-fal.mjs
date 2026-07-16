import "dotenv/config";
import { createWriteStream, existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY;
const audioDir = join(root, "public/game/audio");

async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`fal ${response.status}: ${(await response.text()).slice(0, 300)}`);
  return response.json();
}

async function runQueue(model, body, label) {
  const submitted = await falFetch(`https://queue.fal.run/${model}`, { method: "POST", body: JSON.stringify(body) });
  for (let i = 0; i < 300; i += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") return falFetch(submitted.response_url);
    if (status.status === "FAILED") throw new Error(`[${label}] failed`);
    if (i % 20 === 0) console.log(`[${label}] ${status.status}`);
    await new Promise((r) => setTimeout(r, 2500));
  }
  throw new Error(`[${label}] timeout`);
}

const tracks = [
  ["music-city.mp3", "Dark energetic cyberpunk synthwave for an endless runner video game: driving analog bass, neon arpeggios, punchy electronic drums, futuristic city night vibe, seamless loop, no vocals"],
  ["music-desert.mp3", "Ancient Egypt desert adventure video game music: hypnotic oriental scale melody on ney flute and oud, tribal percussion groove, driving rhythm for an endless runner, mysterious pyramids atmosphere, seamless loop, no vocals"],
  ["music-moon.mp3", "Space exploration video game music for an endless runner: dreamy cosmic synth pads, pulsing electronic bassline, sparkling arpeggios like stars, weightless wonder on the moon, energetic but ethereal, seamless loop, no vocals"],
];

await mkdir(audioDir, { recursive: true });
for (const [file, prompt] of tracks) {
  const dest = join(audioDir, file);
  if (existsSync(dest) && process.env.REGENERATE !== "1") continue;
  const result = await runQueue("cassetteai/music-generator", { prompt, duration: 120 }, file);
  const url = result?.audio_file?.url || result?.audio?.url || result?.url;
  if (url) {
    const dl = await fetch(url);
    await pipeline(dl.body, createWriteStream(dest));
    console.log("saved", file);
  }
}
console.log("WORLD MUSIC DONE");
