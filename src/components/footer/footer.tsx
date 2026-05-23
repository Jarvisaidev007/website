import { Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { SOCIAL_LINKS } from "@/lib/constants";

const QUICK_LINKS = [
  { label: "Home", href: "#" },
  { label: "About", href: "#about" },
  { label: "Tokenomics", href: "#tokenomics" },
  { label: "Roadmap", href: "#roadmap" },
  { label: "How to Buy", href: "#how-to-buy" },
  { label: "Staking", href: "#staking" },
] as const;

const RESOURCES = [
  { label: "Whitepaper", href: "#" },
  { label: "Audit Report", href: "#" },
  { label: "Smart Contract", href: "#" },
  { label: "GitHub", href: "#" },
  { label: "Media Kit", href: "#" },
] as const;

const COMMUNITY = [
  { label: "Telegram", href: SOCIAL_LINKS.telegram },
  { label: "Twitter / X", href: SOCIAL_LINKS.twitter },
  { label: "Discord", href: SOCIAL_LINKS.discord },
  { label: "Blog", href: "#" },
] as const;

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ label: string; href: string }>;
}) {
  return (
    <div>
      <h4 className="mb-4 font-grotesk text-sm font-bold uppercase tracking-wider text-text">
        {title}
      </h4>
      <ul className="flex flex-col gap-2.5">
        {links.map(({ label, href }) => (
          <li key={label}>
            <a
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="text-sm text-slate-500 transition-colors hover:text-pepe"
            >
              {label}
            </a>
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
            <div className="mb-3 font-pixel text-sm">
              <span className="text-pepe">PEPE</span>
              <span className="text-cosmic">RUNNER</span>
            </div>
            <p className="mb-3 font-grotesk text-xs font-bold uppercase tracking-[0.2em] text-doge">
              Run. Earn. Dominate.
            </p>
            <p className="text-xs leading-relaxed text-slate-500">
              The ultimate play-to-earn meme coin. Run through Crypto City and
              earn $PEPER tokens.
            </p>
          </div>

          <FooterColumn title="Quick Links" links={QUICK_LINKS} />
          <FooterColumn title="Resources" links={RESOURCES} />
          <FooterColumn title="Community" links={COMMUNITY} />
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 border-t border-white/10 pt-8 sm:flex-row sm:justify-between">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} PepeRunner. All rights reserved.
          </p>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <a href="#" className="transition-colors hover:text-text">
              Terms
            </a>
            <span className="text-white/10">|</span>
            <a href="#" className="transition-colors hover:text-text">
              Privacy
            </a>
            <span className="text-white/10">|</span>
            <a href="#" className="transition-colors hover:text-text">
              Disclaimer
            </a>
          </div>

          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-pepe/30 px-3 py-1",
              "text-[10px] font-bold text-pepe",
            )}
          >
            <Shield className="h-3 w-3" />
            Audited by SolidProof
          </span>
        </div>

        <p className="mt-8 text-center text-[11px] leading-relaxed text-slate-600">
          Cryptocurrency investments carry high risk. $PEPER tokens may lose
          value. This is not financial advice. Please do your own research
          before investing. PepeRunner is a meme token with no guaranteed
          returns. Past performance is not indicative of future results.
        </p>
      </div>
    </footer>
  );
}
