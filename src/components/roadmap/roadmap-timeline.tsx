"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Bolt, Check, Circle } from "lucide-react";

const PHASES = [
  {
    n: "01",
    title: "Playable Presale",
    status: "Live",
    done: true,
    visual: "/images/generated/roadmap/phase-presale.png",
    items: ["Website and presale page", "Community launch", "Gameplay-first positioning", "Referral funnel"],
  },
  {
    n: "02",
    title: "Retention + Trackers",
    status: "Current sprint",
    active: true,
    visual: "/images/generated/roadmap/phase-trackers.png",
    items: ["Tap-to-jump prototype", "Score cards", "Crypto tracker listings", "CoinGecko prep"],
  },
  {
    n: "03",
    title: "Viral Game Layer",
    status: "Next build",
    visual: "/images/generated/roadmap/phase-viral.png",
    items: ["Telegram mini-app", "iOS & Android beta", "Ghost racing", "Clip export"],
  },
  {
    n: "04",
    title: "Moon Expansion",
    status: "Scale phase",
    visual: "/images/generated/roadmap/phase-moon.png",
    items: ["Staking", "NFT badges", "CEX campaigns", "Global runner events"],
  },
];

export function RoadmapTimeline() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    let frame = 0;
    const write = () => {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const viewport = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (viewport * 0.78 - rect.top) / rect.height));
      root.style.setProperty("--rm-bar", `${(progress * 100).toFixed(2)}%`);

      const fillY = rect.top + rect.height * progress;
      const items = root.querySelectorAll<HTMLElement>(".rm-item");
      let current: HTMLElement | null = null;
      items.forEach((item) => {
        const node = item.querySelector<HTMLElement>(".rm-node");
        if (!node) return;
        const nodeY = node.getBoundingClientRect().top + node.offsetHeight / 2;
        const on = nodeY <= fillY;
        item.classList.toggle("is-active", on);
        if (on) current = item;
      });
      items.forEach((item) => item.classList.toggle("is-current", item === current));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(write);
    };

    write();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="roadmap" className="px-4 py-28 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <span className="mb-4 block font-heading text-xs font-bold uppercase tracking-[0.22em] text-pepe">
            Roadmap
          </span>
          <h2 className="text-balance font-heading text-3xl font-bold leading-tight tracking-[-0.02em] text-[#F2F4F7] sm:text-[2.75rem]">
            From meme presale to playable crypto gaming loop.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#98A1B0] sm:text-lg">
            Every phase is designed to compound: awareness creates players, players create
            shares, shares create buyers, buyers fund better gameplay.
          </p>
        </div>

        <div ref={ref} className="rm-timeline">
          <div className="rm-line" aria-hidden="true">
            <span />
          </div>

          {PHASES.map((phase) => (
            <div key={phase.n} className="rm-item">
              <div className="rm-node" aria-hidden="true">
                <strong>{phase.n}</strong>
                <span className="rm-node-pulse" />
              </div>
              <article className="rm-card">
                <div className="rm-card-visual">
                  <Image
                    src={phase.visual}
                    alt={`${phase.title} illustration`}
                    width={1536}
                    height={1024}
                  />
                </div>
                <div className="rm-card-head">
                  <h3>{phase.title}</h3>
                  <span className="rm-status">{phase.status}</span>
                </div>
                <ul>
                  {phase.items.map((item) => (
                    <li key={item}>
                      {phase.done ? (
                        <Check className="h-4 w-4 shrink-0 text-pepe" />
                      ) : phase.active ? (
                        <Bolt className="h-4 w-4 shrink-0 text-doge" />
                      ) : (
                        <Circle className="h-3 w-3 shrink-0 text-[#3B4354]" />
                      )}
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
