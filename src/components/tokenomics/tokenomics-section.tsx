"use client";

import { useState } from "react";
import { ShieldCheck, Ban, KeyRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { TOKENOMICS } from "@/lib/constants";
import { SectionTitle } from "@/components/ui/section-title";

const CHART_COLORS = {
  presale: "#4CAF50",
  ecosystem: "#7C3AED",
  liquidity: "#00E5FF",
  marketing: "#FF4081",
  team: "#FFD54F",
  community: "#6B7280",
} as const;

const DESCRIPTIONS: Record<string, string> = {
  presale: "Available during presale phases at discounted rates",
  ecosystem: "Rewards for gameplay, staking, and ecosystem growth",
  liquidity: "Locked liquidity for DEX trading pairs",
  marketing: "Partnerships, influencers, and community campaigns",
  team: "Vested over 12 months with 3-month cliff",
  community: "Free airdrops for early supporters and holders",
};

const SEGMENTS = TOKENOMICS.map((t) => ({
  ...t,
  chartColor: CHART_COLORS[t.key as keyof typeof CHART_COLORS] ?? t.color,
  description: DESCRIPTIONS[t.key] ?? "",
}));

const RADIUS = 70;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const STROKE_WIDTH = 28;

export function TokenomicsSection() {
  const [hovered, setHovered] = useState<string | null>(null);

  const arcs = SEGMENTS.reduce<{ key: string; percentage: number; color: string; label: string; chartColor: string; description: string; length: number; offset: number }[]>((items, seg) => {
    const accumulated = items.reduce((sum, item) => sum + item.length, 0);
    const length = (seg.percentage / 100) * CIRCUMFERENCE;
    return [...items, { ...seg, length, offset: CIRCUMFERENCE - accumulated }];
  }, []);

  return (
    <section id="tokenomics" className="bg-[#0b1118] px-5 py-28 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionTitle
          badge="TOKENOMICS"
          title="$PEPER Token Distribution"
          subtitle="Total Supply: 10,000,000,000 $PEPER"
        />

        <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="flex items-center justify-center rounded-[2rem] border border-white/10 bg-white/[0.035] p-8">
            <svg
              viewBox="0 0 200 200"
              className="h-72 w-72 sm:h-80 sm:w-80 lg:h-96 lg:w-96"
            >
              {arcs.map((arc) => (
                <circle
                  key={arc.key}
                  cx="100"
                  cy="100"
                  r={RADIUS}
                  fill="none"
                  stroke={arc.chartColor}
                  strokeWidth={STROKE_WIDTH}
                  strokeDasharray={`${arc.length} ${CIRCUMFERENCE - arc.length}`}
                  strokeDashoffset={arc.offset}
                  strokeLinecap="butt"
                  className="origin-center -rotate-90 transition-all duration-200"
                  style={{
                    transformOrigin: "100px 100px",
                    opacity: hovered && hovered !== arc.key ? 0.3 : 1,
                    filter:
                      hovered === arc.key
                        ? `drop-shadow(0 0 8px ${arc.chartColor})`
                        : "none",
                  }}
                  onMouseEnter={() => setHovered(arc.key)}
                  onMouseLeave={() => setHovered(null)}
                />
              ))}
              <text
                x="100"
                y="95"
                textAnchor="middle"
                className="fill-white font-mono text-[22px] font-bold"
              >
                10B
              </text>
              <text
                x="100"
                y="115"
                textAnchor="middle"
                className="fill-slate-500 font-mono text-[11px]"
              >
                $PEPER
              </text>
            </svg>
          </div>

          <div className="flex flex-col gap-3">
            {SEGMENTS.map((seg) => (
              <div
                key={seg.key}
                onMouseEnter={() => setHovered(seg.key)}
                onMouseLeave={() => setHovered(null)}
                className={cn(
                  "flex items-center gap-4 rounded-2xl border border-white/10 border-l-4 bg-white/[0.04] px-5 py-4 transition-all duration-200",
                  hovered === seg.key
                    ? "scale-[1.02] bg-white/[0.06]"
                    : "hover:bg-white/[0.03]",
                )}
                style={{ borderLeftColor: seg.chartColor }}
              >
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full"
                  style={{ backgroundColor: seg.chartColor }}
                />
                <div className="flex flex-1 flex-col">
                  <span className="text-sm font-semibold text-white">
                    {seg.label}
                  </span>
                  <span className="text-xs text-slate-500">{seg.description}</span>
                </div>
                <span className="font-mono text-lg font-bold text-white">
                  {seg.percentage}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-16 flex max-w-4xl flex-wrap items-center justify-center gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
          <div className="flex items-center gap-2 text-sm text-white">
            <ShieldCheck className="h-5 w-5 text-pepe" />
            <span>Smart Contract Audited by SolidProof</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-white">
            <Ban className="h-5 w-5 text-pink" />
            <span>No Mint Function</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-white">
            <KeyRound className="h-5 w-5 text-cosmic" />
            <span>Ownership Renounced</span>
          </div>
        </div>
      </div>
    </section>
  );
}
