import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { SOCIAL_LINKS } from "@/lib/constants";

type FooterLink = { label: string; href?: string; soon?: boolean };

const QUICK_LINKS: FooterLink[] = [
  { label: "Play the game", href: "/game" },
  { label: "Home", href: "#home" },
  { label: "Gameplay", href: "#gameplay" },
  { label: "Mobile App", href: "#app" },
  { label: "Tokenomics", href: "#tokenomics" },
  { label: "Listings", href: "#listings" },
  { label: "Roadmap", href: "#roadmap" },
  { label: "How to Buy", href: "#how-to-buy" },
  { label: "Community", href: "#community" },
];

const RESOURCES: FooterLink[] = [
  { label: "iOS App", soon: true },
  { label: "Android App", soon: true },
  { label: "Whitepaper", soon: true },
  { label: "Audit Report", soon: true },
  { label: "Smart Contract", soon: true },
  { label: "Media Kit", soon: true },
];

const COMMUNITY: FooterLink[] = [
  { label: "Telegram", href: SOCIAL_LINKS.telegram },
  { label: "Twitter / X", href: SOCIAL_LINKS.twitter },
  { label: "Discord", href: SOCIAL_LINKS.discord },
];

const LEGAL: FooterLink[] = [
  { label: "Terms", soon: true },
  { label: "Privacy", soon: true },
  { label: "Disclaimer", href: "#disclaimer" },
];

function FooterColumn({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <h4 className="mb-4 font-grotesk text-sm font-bold uppercase tracking-wider text-text">
        {title}
      </h4>
      <ul className="flex flex-col gap-2.5">
        {links.map(({ label, href, soon }) => (
          <li key={label}>
            {href ? (
              <a
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="text-sm text-slate-400 transition-colors hover:text-pepe"
              >
                {label}
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                {label}
                {soon ? (
                  <span className="rounded-full border border-doge/25 bg-doge/[0.08] px-1.5 py-0.5 font-mono text-[8px] font-black uppercase tracking-[0.14em] text-doge">
                    Soon
                  </span>
                ) : null}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#080d13]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-3 font-grotesk text-base font-bold tracking-tight">
              <span className="text-pepe">pepe</span>
              <span className="text-white">runner</span>
            </div>
            <p className="mb-3 font-grotesk text-xs font-bold uppercase tracking-[0.2em] text-doge">
              Run. Earn. Dominate.
            </p>
            <p className="text-xs leading-relaxed text-slate-400">
              The ultimate play-to-earn meme coin. Run through Crypto City and
              earn $PEPER tokens.
            </p>
          </div>

          <FooterColumn title="Quick Links" links={QUICK_LINKS} />
          <FooterColumn title="Resources" links={RESOURCES} />
          <FooterColumn title="Community" links={COMMUNITY} />
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 border-t border-white/10 pt-8 sm:flex-row sm:justify-between">
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} PepeRunner. All rights reserved.
          </p>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            {LEGAL.map(({ label, href, soon }, i) => (
              <span key={label} className="flex items-center gap-3">
                {i > 0 ? <span className="text-white/10">|</span> : null}
                {href ? (
                  <a href={href} className="transition-colors hover:text-text">
                    {label}
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    {label}
                    {soon ? <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-doge">soon</span> : null}
                  </span>
                )}
              </span>
            ))}
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-doge/30 bg-doge/[0.06] px-3 py-1",
              "text-[10px] font-bold text-doge",
            )}
          >
            <Shield className="h-3 w-3" />
            Audit in progress · SolidProof
          </span>
        </div>

        <p id="disclaimer" className="mt-8 scroll-mt-24 text-center text-xs leading-relaxed text-slate-500">
          Cryptocurrency investments carry high risk. $PEPER tokens may lose
          value. This is not financial advice. Please do your own research
          before investing. PepeRunner is a meme token with no guaranteed
          returns. Past performance is not indicative of future results.
        </p>
      </div>
    </footer>
  );
}
