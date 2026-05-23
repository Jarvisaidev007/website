import {
  Wallet,
  Globe,
  Coins,
  CheckCircle2,
  Shield,
  Zap,
  Gift,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionTitle } from "@/components/ui/section-title";

const STEPS = [
  {
    number: 1,
    title: "Connect Wallet",
    description: "Connect MetaMask or any supported wallet",
    icon: Wallet,
  },
  {
    number: 2,
    title: "Select Chain",
    description: "Choose ETH, BSC, or SOL network",
    icon: Globe,
  },
  {
    number: 3,
    title: "Enter Amount",
    description: "Enter the amount of $PEPER you want to buy",
    icon: Coins,
  },
  {
    number: 4,
    title: "Confirm & Play",
    description: "Confirm transaction and start playing!",
    icon: CheckCircle2,
  },
] as const;

const TRUST_BADGES = [
  { icon: Shield, title: "Safe & Secure", subtitle: "Audited Contract" },
  { icon: Zap, title: "Fast & Easy", subtitle: "Quick Transactions" },
  { icon: Gift, title: "Play & Earn", subtitle: "Fun Rewards Await" },
] as const;

export function HowToBuySection() {
  return (
    <section id="how-to-buy" className="bg-[#0b1118] px-5 py-28 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionTitle
          badge="HOW TO BUY"
          title="Join the $PEPER Presale"
          subtitle="4 Easy Steps"
        />

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.number} className="relative">
                {i < STEPS.length - 1 && (
                  <div className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 lg:block">
                    <ArrowRight className="h-5 w-5 text-slate-600" />
                  </div>
                )}

                <div
                  className={cn(
                    "group flex min-h-[280px] flex-col items-center rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 text-center",
                    "transition-all duration-300 hover:-translate-y-1 hover:border-pepe/40 hover:bg-pepe/[0.05]",
                  )}
                >
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-pepe to-cosmic font-grotesk text-xl font-black text-white shadow-lg">
                    {step.number}
                  </div>

                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#111a25] transition-colors duration-200 group-hover:bg-[#172232]">
                    <Icon className="h-7 w-7 text-pepe" />
                  </div>

                  <h3 className="mb-2 font-grotesk text-xl font-black text-white">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-6 text-slate-400">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mx-auto mt-14 flex max-w-4xl flex-wrap items-center justify-center gap-5 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
          {TRUST_BADGES.map((badge) => {
            const BadgeIcon = badge.icon;
            return (
              <div
                key={badge.title}
                className="flex items-center gap-3 text-sm"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-pepe/10">
                  <BadgeIcon className="h-5 w-5 text-pepe" />
                </div>
                <div>
                  <p className="font-semibold text-white">{badge.title}</p>
                  <p className="text-xs text-slate-400">{badge.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
