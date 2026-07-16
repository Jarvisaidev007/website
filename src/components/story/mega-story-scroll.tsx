"use client";

import Image from "next/image";
import NumberFlow from "@number-flow/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Star } from "lucide-react";

const WORLDS = [
  {
    key: "city",
    kicker: "Level 01 — Neon Market",
    name: "Crypto City",
    stat: "12,500 score · x8 combo",
    desc: "Neon streets, coin chains and chart billboards. The fastest lanes in the game — built for clip-worthy near misses.",
    video: "/videos/vertical-crypto-city-gameplay.mp4",
    poster: "/images/generated/app/world-crypto-city.png",
    accent: "#4ADE80",
  },
  {
    key: "desert",
    kicker: "Level 02 — Meme Dunes",
    name: "Doge Desert",
    stat: "x23 combo record",
    desc: "Dust trails, Doge monuments and jump pads. Combo coins chain across the dunes for meme-native highlight moments.",
    video: "/videos/vertical-doge-desert-gameplay.mp4",
    poster: "/images/generated/app/world-doge-desert.png",
    accent: "#FBBF24",
  },
  {
    key: "moon",
    kicker: "Level 03 — Low Gravity",
    name: "Moon Base",
    stat: "278 coins a run",
    desc: "Low-gravity boosts, asteroid coins and shield pickups. The final runner lane toward Earthrise — and the biggest payouts.",
    video: "/videos/vertical-moonbase-gameplay.mp4",
    poster: "/images/generated/app/world-moon-base.png",
    accent: "#A78BFA",
  },
];

const appHighlights = [
  "60-second runs — one thumb, tap to jump",
  "Every run earns $PEPER on your account",
  "Wallet-optional: connect only to cash out",
];

const GEAR_ORBIT = [
  { key: "g0", file: "/images/generated/gear/doge-dashers.png", name: "Doge Dashers", rarity: "Rare", accent: "#38BDF8" },
  { key: "g1", file: "/images/generated/gear/pepe-hoodie.png", name: "Pepe Hoodie", rarity: "Epic", accent: "#A78BFA" },
  { key: "g2", file: "/images/generated/gear/runner-cap.png", name: "Runner Cap", rarity: "Epic", accent: "#A78BFA" },
  { key: "g3", file: "/images/generated/gear/neon-sliders.png", name: "Neon Sliders", rarity: "Rare", accent: "#38BDF8" },
];

const GENESIS_STATS = [
  { label: "Speed", value: 96 },
  { label: "Jump", value: 92 },
  { label: "Slide", value: 90 },
  { label: "Energy", value: 88 },
];

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function smoothStep(value: number, start: number, end: number) {
  const progress = clamp((value - start) / (end - start));
  return progress * progress * (3 - 2 * progress);
}

function setVars(section: HTMLElement, key: string, opacity: number, y: number, scale: number) {
  section.style.setProperty(`--${key}-o`, opacity.toFixed(3));
  section.style.setProperty(`--${key}-y`, `${y.toFixed(1)}px`);
  section.style.setProperty(`--${key}-s`, scale.toFixed(3));
  section.style.setProperty(`--${key}-b`, `${((1 - opacity) * 12).toFixed(1)}px`);
}

function AppleLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

function PlayLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 20.5v-17c0-.59.34-1.11.84-1.35L13.69 12l-9.85 9.85c-.5-.25-.84-.76-.84-1.35zm13.81-5.38L6.05 21.34l8.49-8.49 2.27 2.27zm3.35-4.31c.34.27.59.69.59 1.19s-.25.92-.59 1.19l-2.29 1.32-2.5-2.51 2.5-2.51 2.29 1.32zM6.05 2.66l10.76 6.22-2.27 2.27-8.49-8.49z" />
    </svg>
  );
}

function WorldsStage() {
  return (
    <>
      <div className="world-story-head">
        <span>World select</span>
        <h2>Three worlds. One runner.</h2>
      </div>
      <div className="world-story-stage">
        <div className="world-story-visual">
          {WORLDS.map((world) => (
            <div key={world.key} className="world-pane" data-world={world.key}>
              <div className="world-phone">
                <video
                  className="world-phone-screen"
                  src={world.video}
                  poster={world.poster}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={`${world.name} gameplay`}
                />
              </div>
              <div
                className="world-pane-copy"
                style={{ "--accent": world.accent } as CSSProperties}
              >
                <p>{world.kicker}</p>
                <h3>{world.name}</h3>
                <small>{world.desc}</small>
              </div>
            </div>
          ))}
        </div>
        <div className="world-story-copy">
          {WORLDS.map((world) => (
            <article
              key={world.key}
              className="world-copy-pane"
              data-world={world.key}
              style={{ "--accent": world.accent } as CSSProperties}
            >
              <p>{world.kicker}</p>
              <h3>{world.name}</h3>
              <span>{world.stat}</span>
              <small>{world.desc}</small>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}

function AppStage() {
  return (
    <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-8">
      <div className="app-copy">
        <span className="mb-4 block font-heading text-xs font-bold uppercase tracking-[0.22em] text-pepe">
          Mobile app
        </span>
        <h2 className="text-balance font-heading text-3xl font-bold leading-tight tracking-[-0.02em] text-[#F2F4F7] sm:text-[2.75rem]">
          The full runner, built for your <span className="gradient-text-green">phone</span>.
        </h2>
        <p className="mt-5 max-w-md text-base leading-relaxed text-[#98A1B0] sm:text-lg">
          A real mobile game — free to download, no ads. Your $PEPER, gear and rank sync with
          the web.
        </p>

        <ul className="app-highlight-list">
          {appHighlights.map((item) => (
            <li key={item}>
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        <div className="app-store-row">
          <a href="#community" className="store-badge" aria-label="App Store — coming soon">
            <AppleLogo />
            <span>
              <em>Coming soon on the</em>
              <strong>App Store</strong>
            </span>
          </a>
          <a href="#community" className="store-badge" aria-label="Google Play — coming soon">
            <PlayLogo />
            <span>
              <em>Coming soon on</em>
              <strong>Google Play</strong>
            </span>
          </a>
        </div>
      </div>

      <div className="app-phones" aria-label="PepeRunner mobile app preview">
        <div className="app-phones-glow" aria-hidden="true" />

        <div className="app-phone app-phone-back">
          <Image
            src="/images/generated/app/app-screen-claim.png"
            alt="PepeRunner app claim screen with $PEPER balance"
            width={1024}
            height={1536}
            className="app-phone-screen"
          />
        </div>

        <div className="app-phone app-phone-front">
          <Image
            src="/images/generated/app/app-screen-home.png"
            alt="PepeRunner app home screen"
            width={1024}
            height={1536}
            className="app-phone-screen"
          />
        </div>

        <div className="app-chip app-chip-rating">
          <Image
            src="/images/generated/app/app-icon.png"
            alt=""
            width={44}
            height={44}
            className="app-chip-icon"
          />
          <div>
            <strong>PepeRunner</strong>
            <span className="app-chip-stars" aria-label="Rated 4.9 out of 5">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} className="h-3 w-3" fill="currentColor" />
              ))}
              <em>4.9</em>
            </span>
          </div>
        </div>

        <div className="app-chip app-chip-earn">
          <span className="app-chip-coin" aria-hidden="true">
            $
          </span>
          <div>
            <strong>+120 $PEPER</strong>
            <span>earned this run</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function GenesisStats() {
  const [values, setValues] = useState<number[]>(() => GENESIS_STATS.map(() => 0));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValues(GENESIS_STATS.map((s) => s.value));
      return;
    }
    setValues(GENESIS_STATS.map((s) => s.value));
    const id = setInterval(() => {
      setValues(
        GENESIS_STATS.map((s) =>
          Math.min(99, Math.max(82, s.value + Math.round((Math.random() - 0.5) * 8))),
        ),
      );
    }, 1700);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="gear-genesis-card">
      <div className="gear-genesis-card-head">
        <strong>Genesis Kicks</strong>
        <span>Legendary · 1 of 500</span>
      </div>
      {GENESIS_STATS.map(({ label }, i) => (
        <div key={label} className="gear-stat">
          <span className="gear-stat-label">{label}</span>
          <span className="gear-stat-track">
            <span className="gear-stat-fill gear-stat-fill-gold" style={{ width: `${values[i]}%` }} />
          </span>
          <span className="gear-stat-value">
            <NumberFlow
              value={values[i]}
              locales="en-US"
              spinTiming={{ duration: 800, easing: "cubic-bezier(0.16,1,0.3,1)" }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

function GearStage() {
  return (
    <div className="gear-stage-grid">
      <div className="gear-cloud" aria-label="Runner gear items">
        <div className="gear-cloud-glow" aria-hidden="true" />
        {GEAR_ORBIT.map((item, index) => (
          <div
            key={item.key}
            className={`gear-obj gear-obj-${index}`}
            data-gear={item.key}
            style={{ "--accent": item.accent } as CSSProperties}
          >
            <Image src={item.file} alt={item.name} width={512} height={512} />
            <span>
              <em>{item.rarity}</em>
              {item.name}
            </span>
          </div>
        ))}
        <div className="gear-obj gear-obj-genesis" data-gear="gk">
          <div className="gear-genesis-burst" aria-hidden="true" />
          <Image
            src="/images/generated/gear/genesis-kicks.png"
            alt="Genesis Kicks — legendary golden sneaker"
            width={860}
            height={860}
            className="gear-genesis-img"
          />
          <span>
            <em>Legendary</em>
            Genesis Kicks
          </span>
        </div>
      </div>

      <div className="gear-copy">
        <span className="mb-4 block font-heading text-xs font-bold uppercase tracking-[0.22em] text-pepe">
          Runner gear
        </span>
        <h2 className="text-balance font-heading text-3xl font-bold leading-tight tracking-[-0.02em] text-[#F2F4F7] sm:text-[2.75rem]">
          Collect gear. <span className="gradient-text-green">Boost</span> every run.
        </h2>
        <p className="mt-5 max-w-md text-base leading-relaxed text-[#98A1B0]">
          Sneakers, caps and fits with real in-game stats. Equip them to run faster, jump higher
          and earn more $PEPER — the rarer the item, the bigger the boost.
        </p>

        <GenesisStats />
      </div>
    </div>
  );
}

export function MegaStoryScroll() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;

    let frame = 0;
    const write = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const distance = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = clamp(-rect.top / distance);

      // Top-level stages: worlds -> app -> gear
      const worldsOut = smoothStep(progress, 0.44, 0.54);
      const appIn = smoothStep(progress, 0.48, 0.58);
      const appOut = smoothStep(progress, 0.66, 0.76);
      const gearIn = smoothStep(progress, 0.7, 0.8);

      const worlds = 1 - worldsOut;
      const app = appIn * (1 - appOut);
      const gear = gearIn;

      setVars(section, "worlds", worlds, -worldsOut * 110, 1 - worldsOut * 0.04);
      setVars(section, "app", app, (1 - appIn) * 110 - appOut * 110, 0.97 + app * 0.03);
      setVars(section, "gear", gear, (1 - gearIn) * 110, 0.97 + gear * 0.03);

      // Sub-timeline: worlds (city -> desert -> moon)
      const wp = clamp(progress / 0.44);
      const cityOut = smoothStep(wp, 0.3, 0.44);
      const desertIn = smoothStep(wp, 0.36, 0.5);
      const desertOut = smoothStep(wp, 0.62, 0.76);
      const moonIn = smoothStep(wp, 0.68, 0.82);

      setVars(section, "city", 1 - cityOut, -cityOut * 110, 1 - cityOut * 0.04);
      setVars(
        section,
        "desert",
        desertIn * (1 - desertOut),
        (1 - desertIn) * 110 - desertOut * 110,
        0.97 + desertIn * (1 - desertOut) * 0.03,
      );
      setVars(section, "moon", moonIn, (1 - moonIn) * 110, 0.97 + moonIn * 0.03);

      // Sub-timeline: gear items pop in one by one, Genesis Kicks last
      const gp = clamp((progress - 0.76) / 0.22);
      for (let i = 0; i < 4; i += 1) {
        const inAt = 0.04 + i * 0.13;
        const o = smoothStep(gp, inAt, inAt + 0.24);
        setVars(section, `g${i}`, o, (1 - o) * 60, 0.7 + o * 0.3);
      }
      const gk = smoothStep(gp, 0.58, 0.9);
      setVars(section, "gk", gk, (1 - gk) * 90, 0.66 + gk * 0.34);

      section.style.setProperty("--story-bar", `${(progress * 100).toFixed(1)}%`);

      const stages: [string, number][] = [["worlds", worlds], ["app", app], ["gear", gear]];
      for (const [key, opacity] of stages) {
        const el = section.querySelector<HTMLElement>(`[data-stage="${key}"]`);
        if (el) el.style.pointerEvents = opacity > 0.5 ? "auto" : "none";
      }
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
    <section
      ref={ref}
      id="gameplay"
      className="mega-story"
      aria-label="Game worlds, mobile app and runner gear"
    >
      <div id="app" className="mega-story-anchor" style={{ top: "56%" }} aria-hidden="true" />

      <div className="mega-story-sticky">
        <div className="mega-stage mega-stage-worlds" data-stage="worlds">
          <WorldsStage />
        </div>
        <div className="mega-stage" data-stage="app">
          <AppStage />
        </div>
        <div className="mega-stage" data-stage="gear">
          <GearStage />
        </div>
        <div className="mega-story-progress" aria-hidden="true">
          <span />
        </div>
      </div>
    </section>
  );
}
