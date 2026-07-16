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
const outDir = join(root, "public/game");

if (!falKey) throw new Error("Missing FAL_KEY");

const character = `The PepeRunner character: chunky cute glossy 3D Pepe the frog runner, green skin, red baseball cap worn forward, white tee with a small round green PEPER badge on the back, blue shorts, chunky white-green sneakers. AAA mobile-game toy-like render, crisp edges.`;

const pose = (desc) => `${character}
Single character only, SEEN FROM BEHIND at a slight 3/4 back angle (the camera chases him), ${desc}
Centered, full body visible, FULLY TRANSPARENT BACKGROUND — no floor, no shadow, no backdrop. No text, no watermark.`;

const jobs = [
  // Character poses (cut out afterwards with birefnet)
  { file: "pose/run-a.png", size: { width: 1024, height: 1024 }, prompt: pose("mid running stride: RIGHT leg forward and planted, left leg kicked back, arms pumping opposite, energetic sprint pose.") },
  { file: "pose/run-b.png", size: { width: 1024, height: 1024 }, prompt: pose("mid running stride: LEFT leg forward and planted, right leg kicked back, arms pumping opposite, energetic sprint pose.") },
  { file: "pose/jump.png", size: { width: 1024, height: 1024 }, prompt: pose("jumping high: both knees tucked up, arms raised, dynamic mid-air pose.") },
  { file: "pose/slide.png", size: { width: 1024, height: 1024 }, prompt: pose("power slide: crouched very low, leaning back, one leg extended forward sliding, one arm trailing on the ground.") },

  // World skyline strips (used as side/backdrop textures)
  { file: "world/city-skyline.png", size: { width: 1536, height: 1024 }, prompt: `Video game environment texture, wide side view of a dark cyberpunk CRYPTO CITY street wall at night: dense skyscraper facades with glowing windows, neon green and purple signs, holographic chart billboards with abstract candlestick shapes, cables, vents. Dark navy #05070B sky at the top. Horizontally repeating composition, even lighting, no ground, no road, no characters, no readable text, no watermark. AAA mobile game quality.` },
  { file: "world/desert-skyline.png", size: { width: 1536, height: 1024 }, prompt: `Video game environment texture, wide side view of DOGE DESERT canyon walls at dusk: warm orange-gold sandstone cliffs with giant carved shiba-dog stone monuments, cacti, scattered rocks, warm gold sky with purple clouds at the top. Horizontally repeating composition, even lighting, no ground, no road, no characters, no readable text, no watermark. AAA mobile game quality.` },
  { file: "world/moon-skyline.png", size: { width: 1536, height: 1024 }, prompt: `Video game environment texture, wide side view of a MOON BASE horizon at night: grey lunar hills, glass dome colony buildings with green-purple interior glow, antenna towers, Earth rising in a black starfield sky with green aurora. Horizontally repeating composition, even lighting, no ground, no road, no characters, no readable text, no watermark. AAA mobile game quality.` },

  // Road textures (top-down, tileable along the run direction)
  { file: "world/city-road.png", size: { width: 1024, height: 1024 }, prompt: `Seamless tileable video game ROAD texture, perfectly top-down view: dark wet asphalt three-lane highway, two thin glowing neon green lane divider lines running perfectly vertical, subtle cyan reflections, faint tire marks. Edges must tile vertically. No text, no arrows, no watermark. AAA mobile game quality.` },
  { file: "world/desert-road.png", size: { width: 1024, height: 1024 }, prompt: `Seamless tileable video game ROAD texture, perfectly top-down view: hard packed sandy desert trail with three subtle lanes, two thin glowing warm gold lane divider lines running perfectly vertical, small stones and cracks, warm tones. Edges must tile vertically. No text, no watermark. AAA mobile game quality.` },
  { file: "world/moon-road.png", size: { width: 1024, height: 1024 }, prompt: `Seamless tileable video game ROAD texture, perfectly top-down view: dark lunar metal-and-regolith track with three lanes, two thin glowing neon green light strips running perfectly vertical, hexagonal panel seams, faint purple glow. Edges must tile vertically. No text, no watermark. AAA mobile game quality.` },
];

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function falFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Key ${falKey}`, "Content-Type": "application/json", ...(options.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`fal.ai ${response.status}: ${(await response.text()).slice(0, 600)}`);
  return response.json();
}

await mkdir(join(outDir, "pose"), { recursive: true });
await mkdir(join(outDir, "world"), { recursive: true });

await Promise.all(jobs.map(async (job) => {
  const output = join(outDir, job.file);
  if (existsSync(output) && process.env.REGENERATE !== "1") {
    console.log(`Skipping existing ${job.file}`);
    return;
  }
  console.log(`Generating ${job.file}`);
  const submitted = await falFetch(endpoint, {
    method: "POST",
    body: JSON.stringify({ prompt: job.prompt, image_size: job.size, quality: "high", num_images: 1, output_format: "png" }),
  });
  for (let i = 0; i < 240; i += 1) {
    const status = await falFetch(submitted.status_url);
    if (status.status === "COMPLETED") {
      const result = await falFetch(submitted.response_url);
      const response = await fetch(result.images[0].url);
      await pipeline(response.body, createWriteStream(output));
      console.log(`Saved ${job.file}`);
      return;
    }
    if (status.status === "FAILED") throw new Error(`failed ${job.file}: ${JSON.stringify(status)}`);
    await sleep(2000);
  }
  throw new Error(`timeout ${job.file}`);
}));
console.log("all done");
