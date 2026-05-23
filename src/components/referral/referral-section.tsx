"use client";

import { useState, useCallback } from "react";
import {
  Copy,
  Check,
  Gift,
  Users,
  ArrowRight,
  Send,
  Coins,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionTitle } from "@/components/ui/section-title";

const STATS = [
  { label: "Total Earned", value: "$0.00 USDT", icon: Coins },
  { label: "Friends Referred", value: "0", icon: Users },
  { label: "Pending Payout", value: "$0.00 USDT", icon: Clock },
] as const;

const STEPS = [
  { icon: Send, title: "Share your link", description: "Send your unique referral link to friends" },
  { icon: Coins, title: "Friend buys $PEPER", description: "They purchase tokens using your link" },
  { icon: Gift, title: "You earn 10% in USDT", description: "Receive cashback directly in USDT" },
] as const;

export function ReferralSection() {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    void navigator.clipboard.writeText(
      "https://peperunner.io/ref/YOUR_WALLET",
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  return (
    <section id="referral" className="bg-night px-5 py-28 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionTitle
          badge="REFERRAL"
          title="Earn 10% USDT Cashback"
          subtitle="Share your link and earn on every purchase"
        />

        <div className="mx-auto mt-16 max-w-3xl">
          <div className="rounded-[2rem] border border-cosmic/25 bg-[#101722] p-6 shadow-2xl shadow-black/25 sm:p-8">
            <label className="mb-2 block text-sm font-bold text-text">
              Your Referral Link
            </label>
            <div className="mb-6 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <input
                type="text"
                readOnly
                value="https://peperunner.io/ref/YOUR_WALLET"
                className="min-w-0 flex-1 truncate bg-transparent font-mono text-sm text-slate-400 outline-none"
              />
              <button
                onClick={handleCopy}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-all duration-200",
                  copied
                    ? "bg-pepe/20 text-pepe"
                    : "bg-cosmic/20 text-cosmic hover:bg-cosmic/30",
                )}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="mb-6 grid gap-3 sm:grid-cols-3">
              {STATS.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-center transition-all duration-200 hover:border-doge/40"
                >
                  <Icon className="mx-auto h-5 w-5 text-doge" />
                  <span className="mt-2 block font-mono text-sm font-bold text-text">
                    {value}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">{label}</span>
                </div>
              ))}
            </div>

            <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pepe to-cosmic py-4 font-grotesk text-sm font-black uppercase tracking-[0.18em] text-white transition hover:-translate-y-1">
              <Gift className="h-4 w-4" />
              Claim USDT
            </button>

            <div className="mt-8 border-t border-white/10 pt-6">
              <p className="mb-5 text-center font-grotesk text-sm font-bold text-text">
                How it works
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                {STEPS.map(({ icon: Icon, title, description }, i) => (
                  <div key={title} className="relative text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-pepe/20 to-cosmic/20">
                        <Icon className="h-5 w-5 text-pepe" />
                      </div>
                      <p className="text-xs font-bold text-text">{title}</p>
                      <p className="mt-1 text-[11px] leading-5 text-slate-500">
                        {description}
                      </p>
                    </div>
                    {i < STEPS.length - 1 && (
                      <ArrowRight className="absolute -right-2 top-5 hidden h-4 w-4 text-slate-600 sm:block" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Referral payouts are processed every 48 hours. KYC required for
            payouts above $500.
          </p>
        </div>
      </div>
    </section>
  );
}
