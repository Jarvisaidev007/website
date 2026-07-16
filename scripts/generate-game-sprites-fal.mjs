import "dotenv/config";
import { createWriteStream, existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const falKey = process.env.FAL_KEY || process.env.FAL_API_KEY || process.env.FALAI_KEY;
const endpoint = "https://queue.fal.run/openai/gpt-image-2";
const outDir = join(root, "public/game/sprite");

const style = `Video game prop sprite, glossy AAA 3D mobile-game render matching a neon crypto-city endless runner: dark graphite materials, neon green #4ADE80 and purple #A78BFA light accents.
Single object, VIEWED STRAIGHT FROM THE FRONT at eye level (the player runs toward it), centered, FULLY TRANSPARENT BACKGROUND — no floor, no shadow, no backdrop. No text, no watermark.`;

const character = `The PepeRunner character: chunky cute glossy 3D Pepe the frog runner, green skin, red baseball cap, white tee with round green PEPER badge on the back, blue shorts, chunky white-green sneakers. SEEN FROM BEHIND at a slight 3/4 back angle, single character, full body, FULLY TRANSPARENT BACKGROUND, no shadow, no backdrop, no text.`;

const jobs = [
  { file: "obstacle-barrier.png", size: { width: 1024, height: 1024 }, prompt: `${style}
Object: a LOW roadblock barrier to jump over — wide horizontal striped barrier panel on two short legs, purple neon warning stripes and small blinking lights on top, about knee height, wider than tall.` },
  { file: "obstacle-gate.png", size: { width: 1024, height: 1024 }, prompt: `${style}
Object: an overhead scaffold gate to slide under — two tall side pillars supporting a thick horizontal beam across the TOP with purple neon hazard stripes and hanging warning lights, the space below the beam is completely open.` },
  { file: "obstacle-block.png", size: { width: 1024, height: 1024 }, prompt: `${style}
Object: a full-height blocking obstacle — a big rugged crypto server crate, dark armored panels with glowing cyan #38BDF8 seams, vents and a glowing cyan hexagon emblem, taller than a person, slightly wider than tall.` },
  { file: "run-c.png", size: { width: 1024, height: 1024 }, prompt: `${character}
Pose: running, mid-stride passing position — both legs nearly together under the body, arms mid-swing, slight forward lean.` },
  { file: "run-d.png", size: { width: 1024, height: 1024 }, prompt: `${character}
Pose: running, airborne push-off — LEFT leg extended far forward, right leg trailing far back, big arm swing, dynamic full sprint extension.` },
];

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
async function falFetch(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) } });
  if (!response.ok) throw new Error(`fal.ai ${response.status}: ${(await response.text()).slice(0, 600)}`);
  return response.json();
}

await mkdir(outDir, { recursive: true });
await Promise.all(jobs.map(async (job) => {
  const output = join(outDir, job.file);
  if (existsSync(output) && process.env.REGENERATE !== "1") return console.log(`skip ${job.file}`);
  console.log(`Generating ${job.file}`);
  const submitted = await falFetch(endpoint, { method: "POST", body: JSON.stringify({ prompt: job.prompt, image_size: job.size, quality: "high", num_images: 1, output_format: "png" }) });
  for (let i = 0; i < 240; i += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") {
      const result = await falFetch(submitted.response_url);
      const response = await fetch(result.images[0].url);
      await pipeline(response.body, createWriteStream(output));
      return console.log(`Saved ${job.file}`);
    }
    if (status.status === "FAILED") throw new Error(`failed ${job.file}`);
    await sleep(2000);
  }
  throw new Error(`timeout ${job.file}`);
}));
console.log("done");
