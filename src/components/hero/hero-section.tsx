import {
  Gamepad2,
  Trophy,
  Users,
  ShieldCheck,
  Send,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";
import { SOCIAL_LINKS } from "@/lib/constants";
import { PresaleWidget } from "@/components/presale/presale-widget";

const TRUST_BADGES = [
  { icon: Gamepad2, label: "Play to Earn" },
  { icon: ShieldCheck, label: "Audited" },
  { icon: Users, label: "Multi-Chain" },
  { icon: Trophy, label: "250% APY Staking" },
] as const;

const SOCIALS = [
  { href: SOCIAL_LINKS.telegram, icon: Send, label: "Telegram" },
  { href: SOCIAL_LINKS.twitter, icon: MessageCircle, label: "X / Twitter" },
  { href: SOCIAL_LINKS.discord, icon: MessageCircle, label: "Discord" },
] as const;

export function HeroSection() {
  return (
    <section id="home" className="relative isolate w-full overflow-hidden hero-bg">
      <div className="absolute inset-0 grid-bg pointer-events-none" />
      <div className="absolute -left-32 top-24 h-72 w-72 rounded-full bg-pepe/20 blur-3xl" />
      <div className="absolute right-[-10%] top-10 h-96 w-96 rounded-full bg-cosmic/20 blur-3xl" />
      <div className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-doge/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-24 sm:px-8 lg:px-10 lg:pb-24 lg:pt-32">
        <div className="grid min-h-[calc(100vh-8rem)] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-14">
          <div className="flex flex-col gap-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-pepe/35 bg-pepe/10 px-4 py-2 font-grotesk text-xs font-bold uppercase tracking-[0.22em] text-pepe shadow-[0_0_30px_rgba(76,175,80,0.12)]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pepe opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-pepe" />
                </span>
                Presale live
              </span>
              <span className="rounded-full border border-doge/25 bg-doge/10 px-4 py-2 font-grotesk text-xs font-semibold uppercase tracking-[0.18em] text-doge">
                Stage 1 open
              </span>
            </div>

            <div className="space-y-4">
              <h1 className="font-pixel text-[clamp(3.2rem,9vw,6.7rem)] leading-[0.86] tracking-[-0.06em]">
                <span className="block text-pepe neon-text-green">PEPE</span>
                <span className="block text-cosmic neon-text-purple">RUNNER</span>
              </h1>
              <p className="font-grotesk text-sm font-bold uppercase tracking-[0.42em] text-doge sm:text-lg">
                Run. Earn. Dominate.
              </p>
            </div>

            <p className="max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              A play-to-earn meme coin built like an arcade rush: run through Crypto City, collect rewards, climb the leaderboard, and stack $PEPER before the next price stage.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <a href="#presale" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pepe to-pepe-dark px-6 py-4 font-grotesk text-sm font-black uppercase tracking-[0.16em] text-white shadow-[0_0_35px_rgba(76,175,80,0.25)] transition hover:-translate-y-1">
                Buy $PEPER <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#about" className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-4 font-grotesk text-sm font-bold uppercase tracking-[0.16em] text-text transition hover:border-pepe/40 hover:bg-pepe/10">
                Explore game
              </a>
            </div>

            <div className="grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {TRUST_BADGES.map(({ icon: Icon, label }) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.045] p-3 backdrop-blur-md">
                  <Icon className="mb-2 h-4 w-4 text-pepe" />
                  <span className="block font-grotesk text-xs font-semibold leading-tight text-slate-200">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {SOCIALS.map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-text transition hover:-translate-y-0.5 hover:border-pepe/50 hover:text-pepe"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <PresaleWidget />
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-8 left-[max(1.25rem,calc((100vw-80rem)/2+1rem))] hidden xl:block">
        <div className="relative h-44 w-44 overflow-hidden rounded-[2rem] border border-pepe/25 bg-panel/80 shadow-[0_0_60px_rgba(76,175,80,0.2)] animate-character-float">
          <Image
            src="/images/characters/portrait.png"
            alt="PepeRunner character"
            width={176}
            height={176}
            priority
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-pepe/60 to-transparent" />
    </section>
  );
}
