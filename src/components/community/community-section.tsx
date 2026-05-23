import { Send, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { SOCIAL_LINKS } from "@/lib/constants";

type SocialItem = {
  name: string;
  href: string;
  icon?: typeof Send;
  iconText?: string;
  count: string;
  cta: string;
  gradient: string;
  hoverBorder: string;
};

const SOCIALS: SocialItem[] = [
  {
    name: "Telegram",
    href: SOCIAL_LINKS.telegram,
    icon: Send,
    count: "15,000+",
    cta: "Join Chat",
    gradient: "from-[#0088cc]/30 to-[#0088cc]/10",
    hoverBorder: "hover:border-[#0088cc]",
  },
  {
    name: "Twitter / X",
    href: SOCIAL_LINKS.twitter,
    iconText: "X",
    count: "8,000+",
    cta: "Follow Us",
    gradient: "from-panel2 to-panel",
    hoverBorder: "hover:border-text",
  },
  {
    name: "Discord",
    href: SOCIAL_LINKS.discord,
    iconText: "DC",
    count: "2,000+",
    cta: "Join Server",
    gradient: "from-[#5865F2]/30 to-cosmic/10",
    hoverBorder: "hover:border-[#5865F2]",
  },
];

const FEATURED = ["CoinGecko", "CoinMarketCap", "DexTools", "DEXScreener"] as const;

export function CommunitySection() {
  return (
    <section id="community" className="bg-[#0b1118] px-5 py-28 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center gap-5 text-center">
          <h2 className="font-grotesk text-4xl font-black tracking-[-0.04em] text-text sm:text-6xl">
            JOIN THE MOVEMENT
          </h2>
          <span className="font-pixel text-6xl text-doge neon-text-gold sm:text-8xl">
            25,000+
          </span>
          <p className="font-grotesk text-lg text-slate-400">
            Runners and counting
          </p>
        </div>

        <div className="mx-auto mt-16 grid max-w-5xl gap-5 sm:grid-cols-3">
          {SOCIALS.map((social) => (
            <a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "group flex flex-col items-center gap-4 rounded-[2rem] border border-white/10 p-8",
                "bg-gradient-to-b",
                social.gradient,
                social.hoverBorder,
                "transition-all duration-300 hover:-translate-y-1 hover:shadow-lg",
              )}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10">
                {"icon" in social && social.icon ? (
                  <social.icon className="h-8 w-8 text-text" />
                ) : (
                  <span className="font-grotesk text-2xl font-bold text-text">
                    {social.iconText}
                  </span>
                )}
              </div>
              <span className="font-mono text-3xl font-bold text-text">
                {social.count}
              </span>
              <span className="text-sm text-slate-400">{social.name}</span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border border-white/10 px-5 py-2",
                  "font-grotesk text-xs font-bold text-text",
                  "transition-colors group-hover:border-pepe group-hover:text-pepe",
                )}
              >
                {social.cta}
                <ExternalLink className="h-3 w-3" />
              </span>
            </a>
          ))}
        </div>

        <div className="mt-20 flex flex-col items-center gap-6">
          <p className="font-grotesk text-xs font-black uppercase tracking-[0.3em] text-slate-500">
            As Seen On
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {FEATURED.map((name) => (
              <span
                key={name}
                className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-6 py-2.5 font-grotesk text-sm font-bold text-slate-400 transition-colors hover:border-pepe/40 hover:text-text"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
