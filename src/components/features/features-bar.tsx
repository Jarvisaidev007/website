import { Gamepad2, Trophy, Users, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: Gamepad2,
    title: "Play to Earn",
    description:
      "Run through Crypto City and earn $PEPER tokens with every game session.",
  },
  {
    icon: Trophy,
    title: "Epic Rewards",
    description:
      "Climb the leaderboard and unlock massive token rewards and exclusive NFTs.",
  },
  {
    icon: Users,
    title: "Community Driven",
    description:
      "Governed by holders. Vote on features, events, and the future of PepeRunner.",
  },
  {
    icon: ShieldCheck,
    title: "Audited & Secure",
    description:
      "Smart contracts audited by top firms. Liquidity locked. Fully transparent.",
  },
];

export function FeaturesBar() {
  return (
    <section className="w-full border-y border-white/10 bg-[#111821] py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition hover:-translate-y-1 hover:border-pepe/40 hover:bg-pepe/[0.06]"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-pepe to-cosmic">
                <Icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-grotesk text-lg font-bold text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
