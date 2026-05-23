"use client";

import Image from "next/image";
import { Gamepad2, Users, Trophy } from "lucide-react";
import { SectionTitle } from "@/components/ui/section-title";

const WORLDS = [
  { name: "Crypto City", src: "/images/gameplay/crypto-city.png" },
  { name: "Doge Desert", src: "/images/gameplay/doge-desert.png" },
  { name: "Moon Base", src: "/images/gameplay/moon.png" },
] as const;

const STATS = [
  { icon: Gamepad2, value: "50,000+", label: "Games Played" },
  { icon: Users, value: "10,000+", label: "Active Players" },
  { icon: Trophy, value: "985,463", label: "Highest Score" },
] as const;

export function AboutSection() {
  return (
    <section id="about" className="bg-night px-5 py-28 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionTitle
          badge="THE GAME"
          title="The First Playable Meme Coin"
          subtitle="Play before you invest"
        />

        <div className="mx-auto mt-12 max-w-3xl text-center">
          <p className="text-lg leading-8 text-slate-400">
            PepeRunner is the world&apos;s first playable meme coin — an
            endless runner where Pepe dashes through three unique worlds:
            Crypto City, Doge Desert, and Moon Base. Collect Dogecoins, dodge
            bears, and rack up the highest score. The higher you score, the
            more rewards you earn.
          </p>
          <a href="#presale" className="mt-8 inline-flex rounded-2xl bg-gradient-to-r from-pepe to-cosmic px-7 py-4 font-grotesk text-sm font-black uppercase tracking-[0.18em] text-white shadow-[0_0_35px_rgba(76,175,80,0.22)] transition hover:-translate-y-1">
            Play now
          </a>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          {WORLDS.map((world) => (
            <div
              key={world.name}
              className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] shadow-2xl shadow-black/20"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <Image
                  src={world.src}
                  alt={`${world.name} gameplay`}
                  width={609}
                  height={1080}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night via-night/70 to-transparent p-6 pt-20">
                <p className="font-grotesk text-2xl font-black text-white">
                  {world.name}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {STATS.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-center"
              >
                <Icon className="mx-auto h-6 w-6 text-pepe" />
                <p className="mt-3 font-mono text-2xl font-bold text-white">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
