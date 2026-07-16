"use client";

import type { CSSProperties } from "react";

type GameplayWorld = {
  name: string;
  poster: string;
  video: string;
  desc: string;
  stat: string;
};

const worldMeta = {
  "Crypto City": {
    label: "Level 01",
    biome: "Neon Market",
    color: "#00E5FF",
  },
  "Doge Desert": {
    label: "Level 02",
    biome: "Meme Dunes",
    color: "#FFD54F",
  },
  "Moon Base": {
    label: "Level 03",
    biome: "Low Gravity",
    color: "#A78BFA",
  },
} as const;

export function GameplayExperience({ worlds }: { worlds: GameplayWorld[] }) {
  return (
    <div className="gameplay-experience" aria-label="PepeRunner gameplay levels">
      {worlds.map((world, index) => {
        const meta = worldMeta[world.name as keyof typeof worldMeta] ?? worldMeta["Crypto City"];

        return (
          <article
            key={world.name}
            className="gameplay-level-card"
            style={{ "--level-accent": meta.color } as CSSProperties}
          >
            <div className="gameplay-level-frame">
              <video
                className="gameplay-level-video"
                src={world.video}
                poster={world.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={`${world.name} gameplay`}
              />
              <div className="gameplay-level-top">
                <span>{meta.label}</span>
                <strong>{world.stat}</strong>
              </div>
              <div className="gameplay-level-nameplate">
                <span>{meta.biome}</span>
                <h3>{world.name}</h3>
              </div>
            </div>
            <p>{world.desc}</p>
            <div className="gameplay-level-bottom-line" aria-hidden="true">
              <span />
              <em>0{index + 1}</em>
            </div>
          </article>
        );
      })}
    </div>
  );
}
