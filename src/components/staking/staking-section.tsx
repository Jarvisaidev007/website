"use client";

import { useState, useMemo } from "react";
import { Coins, Clock, Lock, Trophy, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionTitle } from "@/components/ui/section-title";

const APY = 250;

const STATS = [
  { label: "Total Staked", value: "$1.2M", icon: Coins },
  { label: "Your Stake", value: "0 $PEPER", icon: Lock },
  { label: "Rewards Earned", value: "0 $PEPER", icon: Trophy },
  { label: "Lock Period", value: "30 Days", icon: Clock },
] as const;

export function StakingSection() {
  const [activeTab, setActiveTab] = useState<"stake" | "unstake">("stake");
  const [amount, setAmount] = useState("");

  const rewards = useMemo(() => {
    const num = parseFloat(amount) || 0;
    const daily = (num * APY) / 100 / 365;
    const monthly = daily * 30;
    const yearly = num * (APY / 100);
    return { daily, monthly, yearly };
  }, [amount]);

  return (
    <section id="staking" className="relative isolate overflow-hidden bg-[#0b1118] px-5 py-28 sm:px-8 lg:px-10">
      <div className="absolute left-0 top-1/3 -z-10 h-80 w-80 rounded-full bg-pepe/10 blur-3xl" />
      <div className="absolute right-0 top-1/4 -z-10 h-80 w-80 rounded-full bg-cosmic/10 blur-3xl" />

      <div className="mx-auto max-w-7xl">
        <SectionTitle
          badge="STAKING"
          title="Stake $PEPER, Earn Rewards"
          subtitle="Lock your tokens and earn passive income"
        />

        <div className="mt-16 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.045] p-6 shadow-2xl shadow-black/20 sm:p-8">
            <div className="rounded-[1.5rem] border border-pepe/15 bg-pepe/[0.05] p-8 text-center">
              <span className="font-pixel text-5xl text-pepe neon-text-green sm:text-7xl">
                {APY}%
              </span>
              <p className="mt-5 font-grotesk text-2xl font-black text-white">APY</p>
              <p className="mt-2 text-sm text-slate-400">
                Estimated Annual Percentage Yield
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              {STATS.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-[#111a25] p-5 text-center"
                >
                  <Icon className="mx-auto h-5 w-5 text-cosmic" />
                  <span className="mt-3 block font-mono text-lg font-bold text-white">
                    {value}
                  </span>
                  <span className="mt-1 block text-xs text-slate-400">{label}</span>
                </div>
              ))}
            </div>

            <p className="mt-5 text-center text-xs text-slate-500">
              Staking rewards come from the 20% Ecosystem allocation
            </p>
          </div>

          <div className="rounded-[2rem] border border-cosmic/30 bg-[#101722] p-6 shadow-2xl shadow-black/25 sm:p-8">
            <div className="mb-6 grid grid-cols-2 rounded-2xl border border-white/10 bg-black/20 p-1.5">
              {(["stake", "unstake"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "rounded-xl py-3 font-grotesk text-sm font-black uppercase tracking-[0.16em] transition-all duration-200",
                    activeTab === tab
                      ? "bg-gradient-to-r from-pepe to-cosmic text-white"
                      : "text-slate-500 hover:text-white",
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-400">Amount</label>
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4 transition-colors focus-within:border-cosmic/60">
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent font-mono text-xl text-white outline-none placeholder:text-slate-600"
                />
                <button
                  onClick={() => setAmount("1000000")}
                  className="rounded-xl bg-cosmic/20 px-3 py-2 font-grotesk text-xs font-black text-cosmic transition-colors hover:bg-cosmic/30"
                >
                  MAX
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Available: 0 $PEPER
              </p>
            </div>

            <div className="my-6 rounded-2xl border border-white/10 bg-white/[0.035] p-5">
              <p className="mb-4 font-grotesk text-base font-black text-white">
                Estimated Rewards
              </p>
              <div className="space-y-3">
                {[
                  { label: "Daily", value: rewards.daily },
                  { label: "Monthly", value: rewards.monthly },
                  { label: "Yearly", value: rewards.yearly },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">{label}</span>
                    <span className="font-mono text-sm font-bold text-pepe">
                      {value.toLocaleString("en-US", {
                        maximumFractionDigits: 2,
                      })}{" "}
                      $PEPER
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pepe to-pepe-dark py-4 font-grotesk text-sm font-black uppercase tracking-[0.18em] text-white shadow-[0_0_35px_rgba(76,175,80,0.24)] transition hover:-translate-y-1">
              <Zap className="h-5 w-5" />
              {activeTab === "stake" ? "STAKE NOW" : "UNSTAKE"}
            </button>

            <p className="mt-4 text-center text-xs text-slate-500">
              Unstaking has a 7-day cooldown period
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
