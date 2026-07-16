"use client";

import Image from "next/image";
import Link from "next/link";
import NumberFlow from "@number-flow/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Map, Pause, Play, RotateCcw, ShoppingBag, Trophy, X } from "lucide-react";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Wallet } from "lucide-react";
import { applyAction, createRunState, startRun, tick } from "@/game/engine";
import { SHOP_ITEMS, STORAGE_KEYS, WORLD_THEMES } from "@/game/config";
import { attachInput } from "@/game/input";
import { GameRenderer } from "@/game/three-renderer";
import { playMusic, stopMusic, playSfx } from "@/game/audio";
import { recordRun } from "@/game/score-store";
import type { GameAction, GamePhase, RunState } from "@/game/types";

const WORLD_CARDS = [
  {
    key: "city",
    name: "Crypto City",
    level: "Level 01",
    tagline: "Neon market lanes",
    image: "/images/generated/app/world-crypto-city.png",
    accent: "#4ADE80",
  },
  {
    key: "desert",
    name: "Doge Desert",
    level: "Level 02",
    tagline: "Meme dune canyons",
    image: "/images/generated/app/world-doge-desert.png",
    accent: "#FBBF24",
  },
  {
    key: "moon",
    name: "Moon Base",
    level: "Level 03",
    tagline: "Low gravity payouts",
    image: "/images/generated/app/world-moon-base.png",
    accent: "#A78BFA",
  },
];

type Overlay = "none" | "worlds" | "shop" | "stats";

interface HudSnapshot {
  phase: GamePhase;
  score: number;
  coins: number;
  boost: number;
  boostActive: boolean;
  best: number;
  worldName: string;
}

function snapshot(state: RunState): HudSnapshot {
  return {
    phase: state.phase,
    score: Math.round(state.score),
    coins: state.coins,
    boost: state.boost,
    boostActive: state.boostActive,
    best: state.best,
    worldName: WORLD_THEMES[state.worldIndex].name,
  };
}

function loadWallet() {
  if (typeof window === "undefined") return { total: 0, owned: [] as string[], equipped: "" };
  return {
    total: Number(window.localStorage.getItem(STORAGE_KEYS.coins)) || 0,
    owned: JSON.parse(window.localStorage.getItem(STORAGE_KEYS.owned) || "[]") as string[],
    equipped: window.localStorage.getItem(STORAGE_KEYS.equipped) || "",
  };
}

function loadWorld() {
  if (typeof window === "undefined") return 0;
  return Number(window.localStorage.getItem("peper-world")) || 0;
}

function PeperCoinIcon({ size = 22 }: { size?: number }) {
  return (
    <Image
      src="/images/generated/gear/peper-coin.png"
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="object-contain"
    />
  );
}

export function GameScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<RunState>(createRunState());
  const [hud, setHud] = useState<HudSnapshot>(() => snapshot(stateRef.current));
  const [wallet, setWallet] = useState(loadWallet);
  const [overlay, setOverlay] = useState<Overlay>("none");
  const [world, setWorld] = useState(loadWorld);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { address } = useAccount();
  const addressRef = useRef<string | null>(null);
  useEffect(() => {
    addressRef.current = address ?? null;
  }, [address]);

  const dispatch = useCallback((action: GameAction) => {
    const state = stateRef.current;
    if (action === "pause") {
      if (state.phase === "running") state.phase = "paused";
      else if (state.phase === "paused") state.phase = "running";
      setHud(snapshot(state));
      return;
    }
    if (state.phase === "running") {
      if (action === "jump" && !state.player.jumping) playSfx("jump", 0.55);
      if (action === "slide" && !state.player.sliding) playSfx("slide", 0.55);
    }
    applyAction(state, action);
  }, []);

  const play = useCallback(
    (worldIndex?: number) => {
      const target = worldIndex ?? loadWorld();
      const equipped = SHOP_ITEMS.find((item) => item.id === loadWallet().equipped);
      setOverlay("none");
      playMusic(target);
      startRun(stateRef.current, equipped?.scoreMult ?? 1, target);
      setHud(snapshot(stateRef.current));
    },
    [],
  );

  const selectWorld = useCallback((index: number) => {
    window.localStorage.setItem("peper-world", String(index));
    setWorld(index);
  }, []);

  const buy = useCallback((id: string) => {
    const item = SHOP_ITEMS.find((entry) => entry.id === id);
    if (!item) return;
    const current = loadWallet();
    if (current.owned.includes(id) || current.total < item.price) return;
    const next = { total: current.total - item.price, owned: [...current.owned, id], equipped: id };
    window.localStorage.setItem(STORAGE_KEYS.coins, String(next.total));
    window.localStorage.setItem(STORAGE_KEYS.owned, JSON.stringify(next.owned));
    window.localStorage.setItem(STORAGE_KEYS.equipped, id);
    setWallet(next);
  }, []);

  const equip = useCallback((id: string) => {
    window.localStorage.setItem(STORAGE_KEYS.equipped, id);
    setWallet((w) => ({ ...w, equipped: id }));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const renderer = new GameRenderer(canvas);
    const detachInput = attachInput(wrap, dispatch);
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);

    let raf = 0;
    let last = performance.now();
    let hudTimer = 0;
    let prevCoins = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const state = stateRef.current;

      const result = tick(state, dt);
      if (state.coins > prevCoins) playSfx("coin", 0.45);
      prevCoins = state.coins;

      renderer.render(state, dt);

      hudTimer += dt;
      if (result === "crash" || hudTimer > 0.12) {
        hudTimer = 0;
        setHud(snapshot(state));
        if (result === "crash") {
          renderer.crash();
          playSfx("crash", 0.85);
          stopMusic();
          setWallet(loadWallet());
          recordRun(state, addressRef.current);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      detachInput();
      renderer.dispose();
    };
  }, [dispatch]);

  // Keep the idle backdrop in the selected world while on the menu
  useEffect(() => {
    if (stateRef.current.phase === "menu") stateRef.current.worldIndex = world;
  }, [world]);

  const selectedWorld = WORLD_CARDS[world];

  return (
    <div ref={wrapRef} className="game-shell">
      <canvas ref={canvasRef} className="game-canvas" />

      {/* ===== RUNNING HUD (matches the in-game screenshots) ===== */}
      {hud.phase === "running" || hud.phase === "paused" ? (
        <div className="game-hud">
          <button
            type="button"
            className="game-hud-pause"
            onClick={() => dispatch("pause")}
            aria-label={hud.phase === "paused" ? "Resume" : "Pause"}
          >
            {hud.phase === "paused" ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          </button>
          <div className="game-hud-center">
            <div className="game-hud-coins">
              <PeperCoinIcon size={24} />
              <NumberFlow value={hud.coins} locales="en-US" spinTiming={{ duration: 400, easing: "ease-out" }} />
            </div>
            <span className="game-hud-world">{hud.worldName}</span>
          </div>
          <div className="game-hud-score">
            <NumberFlow value={hud.score} locales="en-US" spinTiming={{ duration: 300, easing: "linear" }} />
            <span className={`game-hud-boost ${hud.boostActive ? "is-active" : ""}`}>
              <span style={{ width: `${(hud.boostActive ? 1 : hud.boost) * 100}%` }} />
            </span>
          </div>
        </div>
      ) : null}

      {/* ===== HOME MENU (matches the app home screen visual) ===== */}
      {mounted && hud.phase === "menu" && overlay === "none" ? (
        <div className="gm-home">
          <div className="gm-topbar">
            <div className="gm-avatar">
              <Image src="/images/generated/app/app-icon.png" alt="" width={52} height={52} />
            </div>
            <div className="gm-topbar-right">
              <ConnectButton.Custom>
                {({ account, chain, openAccountModal, openConnectModal, mounted }) => {
                  const connected = mounted && account && chain;
                  return (
                    <button
                      type="button"
                      onClick={connected ? openAccountModal : openConnectModal}
                      className="gm-wallet-btn"
                    >
                      <Wallet className="h-4 w-4" aria-hidden="true" />
                      {connected ? account.displayName : "Connect wallet"}
                    </button>
                  );
                }}
              </ConnectButton.Custom>
              <div className="gm-coins">
                <PeperCoinIcon size={26} />
                <NumberFlow value={wallet.total} locales="en-US" />
              </div>
            </div>
          </div>

          <div className="gm-hero">
            <span className="gm-wordmark">
              <em>pepe</em>runner
            </span>
            <div className="gm-stage gm-stage-3d">
              <div className="gm-podium" aria-hidden="true" />
            </div>
            <button type="button" className="gm-world-chip" onClick={() => setOverlay("worlds")}>
              <span style={{ background: selectedWorld.accent }} />
              {selectedWorld.level} · {selectedWorld.name}
            </button>
          </div>

          <div className="gm-bottom">
            <button type="button" className="gm-play" onClick={() => play(world)}>
              Play
            </button>
            <div className="gm-dock">
              <button type="button" onClick={() => setOverlay("worlds")}>
                <Map className="h-5 w-5" />
                <span>Worlds</span>
              </button>
              <button type="button" onClick={() => setOverlay("shop")}>
                <ShoppingBag className="h-5 w-5" />
                <span>Gear</span>
              </button>
              <button type="button" onClick={() => setOverlay("stats")}>
                <Trophy className="h-5 w-5" />
                <span>Stats</span>
              </button>
            </div>
            <Link href="/" className="game-menu-back">
              <ArrowLeft className="h-4 w-4" /> Back to site
            </Link>
          </div>
        </div>
      ) : null}

      {/* ===== WORLD SELECT ===== */}
      {overlay === "worlds" ? (
        <div className="game-overlay">
          <div className="gm-panel gm-panel-wide">
            <div className="gm-panel-head">
              <h2>Select world</h2>
              <button type="button" className="game-shop-close" onClick={() => setOverlay("none")} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="gm-worlds">
              {WORLD_CARDS.map((card, index) => (
                <button
                  key={card.key}
                  type="button"
                  className={`gm-world-card ${world === index ? "is-selected" : ""}`}
                  style={{ "--accent": card.accent } as React.CSSProperties}
                  onClick={() => selectWorld(index)}
                >
                  <Image src={card.image} alt={card.name} width={512} height={768} />
                  <span className="gm-world-level">{card.level}</span>
                  <div className="gm-world-meta">
                    <strong>{card.name}</strong>
                    <em>{card.tagline}</em>
                  </div>
                  {world === index ? (
                    <span className="gm-world-selected">
                      <Check className="h-4 w-4" /> Selected
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
            <button type="button" className="gm-play" onClick={() => play(world)}>
              Run {selectedWorld.name}
            </button>
          </div>
        </div>
      ) : null}

      {/* ===== GEAR SHOP ===== */}
      {overlay === "shop" ? (
        <div className="game-overlay">
          <div className="gm-panel gm-panel-wide">
            <div className="gm-panel-head">
              <h2>Gear shop</h2>
              <div className="game-wallet-chip">
                <PeperCoinIcon size={22} />
                <NumberFlow value={wallet.total} locales="en-US" />
              </div>
              <button type="button" className="game-shop-close" onClick={() => setOverlay("none")} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="game-shop-sub">Spend the $PEPER you collect in runs. Equipped gear boosts your score.</p>
            <div className="game-shop-grid">
              {SHOP_ITEMS.map((item) => {
                const owned = wallet.owned.includes(item.id);
                const equipped = wallet.equipped === item.id;
                const affordable = wallet.total >= item.price;
                return (
                  <div key={item.id} className={`game-shop-item rarity-${item.rarity.toLowerCase()}`}>
                    <span className="game-shop-rarity">{item.rarity}</span>
                    <Image src={item.image} alt={item.name} width={220} height={220} className="game-shop-art" />
                    <strong>{item.name}</strong>
                    <em>{item.perk}</em>
                    {equipped ? (
                      <button type="button" className="game-shop-action is-equipped" disabled>
                        <Check className="h-4 w-4" /> Equipped
                      </button>
                    ) : owned ? (
                      <button type="button" className="game-shop-action" onClick={() => equip(item.id)}>
                        Equip
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="game-shop-action is-buy"
                        disabled={!affordable}
                        onClick={() => buy(item.id)}
                      >
                        <PeperCoinIcon size={18} /> {item.price.toLocaleString("en-US")}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* ===== STATS ===== */}
      {overlay === "stats" ? (
        <div className="game-overlay">
          <div className="gm-panel">
            <div className="gm-panel-head">
              <h2>Runner stats</h2>
              <button type="button" className="game-shop-close" onClick={() => setOverlay("none")} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="game-over-stats">
              <div>
                <strong>{hud.best.toLocaleString("en-US")}</strong>
                <span>best score</span>
              </div>
              <div>
                <strong>{wallet.total.toLocaleString("en-US")}</strong>
                <span>$PEPER</span>
              </div>
              <div>
                <strong>
                  {wallet.owned.length}/{SHOP_ITEMS.length}
                </strong>
                <span>gear owned</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* ===== PAUSE ===== */}
      {hud.phase === "paused" ? (
        <div className="game-overlay">
          <div className="gm-panel">
            <h2 className="gm-panel-title">Paused</h2>
            <button type="button" className="gm-play" onClick={() => dispatch("pause")}>
              Resume
            </button>
            <button
              type="button"
              className="game-shop-btn"
              onClick={() => {
                stateRef.current.phase = "menu";
                setHud(snapshot(stateRef.current));
              }}
            >
              Quit to menu
            </button>
          </div>
        </div>
      ) : null}

      {/* ===== GAME OVER ===== */}
      {hud.phase === "gameover" ? (
        <div className="game-overlay">
          <div className="gm-panel">
            <h2 className="gm-panel-title">Run over</h2>
            <div className="game-over-stats">
              <div>
                <strong>{hud.score.toLocaleString("en-US")}</strong>
                <span>score</span>
              </div>
              <div>
                <strong>{hud.coins.toLocaleString("en-US")}</strong>
                <span>$PEPER</span>
              </div>
              <div>
                <strong>{hud.best.toLocaleString("en-US")}</strong>
                <span>best</span>
              </div>
            </div>
            <button type="button" className="gm-play" onClick={() => play(world)}>
              <RotateCcw className="h-5 w-5" /> Run again
            </button>
            <button
              type="button"
              className="game-shop-btn"
              onClick={() => {
                stateRef.current.phase = "menu";
                setHud(snapshot(stateRef.current));
              }}
            >
              Menu
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
