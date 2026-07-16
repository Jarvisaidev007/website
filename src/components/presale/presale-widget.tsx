"use client";

import { useState, useMemo } from "react";
import { ArrowRight, ChevronRight, ExternalLink } from "lucide-react";
import { cn, formatToken, calculateTokenAmount } from "@/lib/utils";
import { PresaleProgress } from "@/components/ui/progress-bar";
import { CountdownTimer } from "@/components/ui/countdown";
import { RecentPurchases } from "@/components/presale/recent-purchases";
import { PRESALE } from "@/lib/constants";

type ChainKey = "eth" | "bsc" | "sol";

const PRESALE_END = PRESALE.endDate;

const MOCK = {
  raised: PRESALE.raised,
  target: PRESALE.target,
  currentPrice: PRESALE.currentPrice,
  nextPrice: PRESALE.nextPrice,
  tokensSold: PRESALE.tokensSold,
} as const;

const CHAINS: { key: ChainKey; label: string }[] = [
  { key: "eth", label: "ETH" },
  { key: "bsc", label: "BNB" },
  { key: "sol", label: "SOL" },
];

export function PresaleWidget() {
  const [chain, setChain] = useState<ChainKey>("eth");
  const [amount, setAmount] = useState("");

  const tokenAmount = useMemo(() => {
    const parsed = parseFloat(amount);
    if (isNaN(parsed) || parsed <= 0) return 0;
    return calculateTokenAmount(parsed, MOCK.currentPrice);
  }, [amount]);

  return (
    <div id="presale" className="presale-card w-full max-w-[460px]">
      <div className="flex flex-col gap-5 rounded-[23px] bg-[#0a0e16]/95 p-5 backdrop-blur-xl sm:p-6">

        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-pepe">
              Public Round
            </span>
            <h2 className="mt-1 font-display text-2xl text-[#EAEDF2]">
              $PEPER Presale
            </h2>
          </div>
          <span className="rounded-full border border-cosmic/20 bg-cosmic/[0.08] px-3 py-1.5 font-mono text-[10px] font-bold text-cosmic-light">
            Stage 1 of 3
          </span>
        </div>

        <div>
          <p className="mb-3 text-[11px] font-semibold tracking-[0.15em] uppercase text-[#8B92A0]">
            Next price increase in:
          </p>
          <CountdownTimer targetDate={PRESALE_END} />
        </div>

        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.15em] uppercase text-[#8B92A0]">
            USDT Raised
          </p>
          <PresaleProgress raised={MOCK.raised} target={MOCK.target} />
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="rounded-2xl border border-white/[0.04] bg-white/[0.02] px-4 py-3">
            <p className="mb-1 text-[10px] font-semibold tracking-wide uppercase text-[#8B92A0]">Current</p>
            <p className="font-mono text-base font-bold text-pepe">${MOCK.currentPrice}</p>
          </div>
          <ChevronRight className="h-4 w-4 text-[#2A3040]" />
          <div className="rounded-2xl border border-doge/10 bg-doge/[0.03] px-4 py-3">
            <p className="mb-1 text-[10px] font-semibold tracking-wide uppercase text-[#8B92A0]">Next</p>
            <p className="font-mono text-base font-bold text-doge">${MOCK.nextPrice}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/[0.04] bg-surface-base p-1.5">
          {CHAINS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setChain(key)}
              className={cn(
                "rounded-xl py-2.5 text-xs font-bold transition-all duration-300",
                chain === key
                  ? "bg-pepe text-white shadow-[0_0_16px_rgba(76,175,80,0.2)]"
                  : "text-[#8B92A0] hover:bg-white/[0.03] hover:text-[#EAEDF2]",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <input
            type="number"
            inputMode="decimal"
            placeholder="Enter amount in USD"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-2xl border border-white/[0.04] bg-white/[0.02] px-4 py-4 pr-16 font-mono text-sm text-[#EAEDF2] outline-none transition-all placeholder:text-[#2A3040] focus:border-pepe/30"
          />
          <button
            type="button"
            onClick={() => setAmount("1000")}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-pepe/[0.08] px-2.5 py-1 text-[10px] font-bold text-pepe transition-premium hover:bg-pepe/[0.15]"
          >
            MAX
          </button>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-pepe/10 bg-pepe/[0.04] px-4 py-3">
          <span className="text-xs text-[#8B92A0]">You receive</span>
          <span className="font-mono text-sm font-bold text-pepe">
            {formatToken(tokenAmount)} $PEPER
          </span>
        </div>

        <button
          type="button"
          className="btn-primary flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm"
        >
          Buy Now <ArrowRight className="h-4 w-4" />
        </button>

        <div className="flex items-center justify-between gap-3 text-[10px]">
          <a href="#how-to-buy" className="flex items-center gap-1 text-[#8B92A0] transition-colors hover:text-pepe">
            How to Buy? <ExternalLink className="h-3 w-3" />
          </a>
          <div className="flex gap-2">
            <span className="rounded-full border border-white/[0.04] bg-white/[0.02] px-2 py-0.5 font-mono text-[#8B92A0]">SolidProof</span>
            <span className="rounded-full border border-white/[0.04] bg-white/[0.02] px-2 py-0.5 font-mono text-[#8B92A0]">Coinsult</span>
          </div>
        </div>

        <RecentPurchases />
      </div>
    </div>
  );
}
