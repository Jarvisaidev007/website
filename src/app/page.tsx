import Image from "next/image";
import {
  ArrowRight,
  Ban,
  Check,
  Circle,
  Clock,
  Coins,
  Gamepad2,
  KeyRound,
  Lock,
  Rocket,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/navbar/navbar";
import { PresaleWidget } from "@/components/presale/presale-widget";
import { FloatingBuy } from "@/components/ui/floating-buy";
import { MobileBar } from "@/components/ui/mobile-bar";
import { SOCIAL_LINKS } from "@/lib/constants";
import ScrollReveal from "@/components/ui/scroll-reveal";

/* ────────────────────── DATA ────────────────────── */

const features = [
  { icon: Gamepad2, title: "Play to Earn", desc: "An arcade runner built on-chain. Play, compete, and earn real $PEPER tokens." },
  { icon: Trophy, title: "Leaderboard Rewards", desc: "Top runners unlock exclusive airdrops, NFTs, and bonus token allocations." },
  { icon: ShieldCheck, title: "Audited & Secure", desc: "Smart contracts audited by SolidProof. LP locked, ownership renounced." },
  { icon: Users, title: "Community First", desc: "25,000+ runners strong. Telegram raids, referral loops, holder rewards." },
];

const tokenomics = [
  { name: "Presale", pct: 40, color: "#4CAF50", icon: Rocket },
  { name: "Ecosystem", pct: 20, color: "#7C3AED", icon: Sparkles },
  { name: "Liquidity", pct: 15, color: "#00E5FF", icon: Lock },
  { name: "Marketing", pct: 10, color: "#FF4081", icon: Send },
  { name: "Team", pct: 10, color: "#FFD54F", icon: Users },
  { name: "Airdrops", pct: 5, color: "#8B92A0", icon: Trophy },
];

const roadmap = [
  { n: 1, title: "Launch", subtitle: "Foundation", items: ["Website live", "Presale open", "Socials live", "Community kickoff"], done: true },
  { n: 2, title: "Grow", subtitle: "Expansion", items: ["Exchange listings", "Partnerships", "Influencer push", "Referral system"], active: true },
  { n: 3, title: "Build", subtitle: "Product", items: ["Game beta launch", "NFT collection", "Staking rewards", "DAO voting"] },
  { n: 4, title: "Moon", subtitle: "Domination", items: ["P2E multiplayer", "CEX listings", "Metaverse maps", "Global events"] },
];

const steps = [
  { icon: Wallet, title: "Connect Wallet", desc: "MetaMask, Trust Wallet, or any Web3 wallet. Multi-chain supported." },
  { icon: Coins, title: "Choose Amount", desc: "Enter your USDT amount. Min $10. Early buyers get the cheapest price." },
  { icon: Shield, title: "Confirm TX", desc: "Approve the transaction. Tokens are allocated instantly to your wallet." },
  { icon: Gamepad2, title: "Start Running", desc: "Jump into the game, climb the leaderboard, and stack more $PEPER." },
];

/* ────────────────────── HELPERS ────────────────────── */

function SectionHeader({ badge, title, desc }: { badge: string; title: string; desc: string }) {
  return (
    <div className="text-center mb-20">
      <span className="inline-flex items-center gap-2 rounded-full bg-pepe/[0.08] px-4 py-1.5 text-xs font-bold tracking-wide uppercase text-pepe-light mb-5">
        <span className="h-1.5 w-1.5 rounded-full bg-pepe animate-pulse" />
        {badge}
      </span>
      <h2 className="text-[#EAEDF2] text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.2] tracking-tight mb-4">
        {title}
      </h2>
      <p className="text-[#8B92A0] text-lg max-w-2xl mx-auto leading-relaxed">{desc}</p>
    </div>
  );
}

/* ────────────────────── PAGE ────────────────────── */

export default function Home() {
  return (
    <>
      <Navbar />
      <main>

        {/* ═══ HERO ═══ */}
        <section id="home" className="relative min-h-screen flex items-center pt-32 pb-20 px-4 overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[700px] bg-[radial-gradient(ellipse_at_center,_rgba(76,175,80,0.1)_0%,_transparent_65%)] pointer-events-none" />
          <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-[radial-gradient(ellipse_at_center,_rgba(124,58,237,0.08)_0%,_transparent_65%)] pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-center gap-16 max-w-7xl mx-auto w-full">
            <div className="flex-1 text-center lg:text-left">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-8">
                <span className="inline-flex items-center gap-2 rounded-full bg-pepe/[0.08] px-4 py-2 text-xs font-bold tracking-wide uppercase text-pepe-light">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pepe opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-pepe" />
                  </span>
                  Presale live
                </span>
                <span className="rounded-full bg-doge/[0.08] px-4 py-2 text-xs font-bold tracking-wide uppercase text-doge">
                  Stage 1
                </span>
              </div>

              <h1 className="mb-6 leading-[1.1]">
                <span className="block font-display text-[clamp(3.5rem,10vw,8rem)] text-pepe neon-green">pepe</span>
                <span className="block font-display text-[clamp(3.5rem,10vw,8rem)] text-cosmic neon-purple">runner</span>
              </h1>

              <p className="text-doge text-sm sm:text-base font-bold tracking-[0.3em] uppercase mb-6">
                Run. Earn. Dominate.
              </p>

              <p className="text-[#8B92A0] text-lg max-w-xl mx-auto lg:mx-0 mb-10 leading-relaxed">
                The ultimate play-to-earn meme coin. Run through Crypto City, collect rewards, climb the leaderboard, and stack <span className="font-mono font-semibold text-pepe">$PEPER</span> before the next price stage.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <a href="#presale" className="btn-primary inline-flex items-center gap-2 text-sm">
                  Buy $PEPER <ArrowRight className="h-4 w-4" />
                </a>
                <a href="#about" className="btn-outline text-sm">
                  Explore Game
                </a>
              </div>
            </div>

            <div className="flex-1 flex justify-center lg:justify-end">
              <PresaleWidget />
            </div>
          </div>
        </section>

        {/* ═══ FEATURES BAR ═══ */}
        <ScrollReveal>
          <section className="py-20 px-4 bg-surface-low">
            <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="card-glass p-6">
                  <div className="w-11 h-11 rounded-2xl bg-pepe/[0.08] flex items-center justify-center text-pepe mb-5">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-[#EAEDF2] text-lg font-bold mb-2">{title}</h3>
                  <p className="text-[#8B92A0] text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </section>
        </ScrollReveal>

        {/* ═══ ABOUT / GAME ═══ */}
        <ScrollReveal>
          <section id="about" className="py-28 px-4">
            <div className="max-w-6xl mx-auto">
              <SectionHeader badge="The Game" title="Run The Crypto World" desc="Three worlds, endless rewards, one legendary frog runner." />

              <div className="grid gap-8 lg:grid-cols-2 lg:items-stretch">
                <div className="card-surface overflow-hidden p-2">
                  <Image src="/images/game-worlds.png" alt="PepeRunner game worlds" width={1024} height={1024} className="w-full h-full min-h-[400px] object-cover rounded-[20px]" />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    { name: "Crypto City", desc: "Neon-lit streets, holographic billboards, and Bitcoin rain. The ultimate cyberpunk playground." },
                    { name: "Doge Desert", desc: "Golden dunes, Dogecoin monuments, and sand-surfing through meme paradise." },
                    { name: "Moon Base", desc: "Low gravity, space stations, and cosmic rewards. The final frontier awaits." },
                    { name: "Leaderboard", desc: "Compete globally. Top runners earn exclusive airdrops and bonus $PEPER." },
                  ].map(({ name, desc }) => (
                    <div key={name} className="card-glass flex flex-col p-6">
                      <h3 className="text-[#EAEDF2] text-xl font-bold mb-3">{name}</h3>
                      <p className="text-[#8B92A0] text-sm leading-relaxed flex-1">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* ═══ TOKENOMICS ═══ */}
        <ScrollReveal>
          <section id="tokenomics" className="py-28 px-4 bg-surface-low">
            <div className="max-w-6xl mx-auto">
              <SectionHeader badge="Tokenomics" title="$PEPER Distribution" desc="10 billion tokens. Fair launch. Transparent allocation." />

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {tokenomics.map(({ name, pct, color, icon: Icon }) => (
                  <div key={name} className="card-glass group p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}12` }}>
                        <Icon className="h-5 w-5" style={{ color }} />
                      </div>
                      <div className="h-1 flex-1 rounded-full bg-white/[0.04] overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700 group-hover:opacity-100 opacity-80" style={{ backgroundColor: color, width: `${pct}%` }} />
                      </div>
                    </div>
                    <div className="flex items-end justify-between">
                      <h3 className="text-[#EAEDF2] text-lg font-bold">{name}</h3>
                      <span className="font-mono text-2xl font-bold" style={{ color }}>{pct}%</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card-glass mx-auto mt-10 flex max-w-4xl flex-wrap items-center justify-center gap-6 p-6">
                <span className="flex items-center gap-2 text-sm text-[#EAEDF2]"><ShieldCheck className="h-4 w-4 text-pepe" /> SolidProof Audited</span>
                <span className="h-4 w-px bg-white/[0.06]" />
                <span className="flex items-center gap-2 text-sm text-[#EAEDF2]"><Ban className="h-4 w-4 text-pink" /> No Mint Function</span>
                <span className="h-4 w-px bg-white/[0.06]" />
                <span className="flex items-center gap-2 text-sm text-[#EAEDF2]"><KeyRound className="h-4 w-4 text-cosmic" /> Ownership Renounced</span>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* ═══ STAKING ═══ */}
        <ScrollReveal>
          <section id="staking" className="py-28 px-4">
            <div className="max-w-6xl mx-auto">
              <SectionHeader badge="Staking" title="Stake & Earn" desc="Lock your $PEPER, earn passive rewards. Up to 250% APY." />

              <div className="grid gap-8 lg:grid-cols-2">
                <div className="card-surface p-8">
                  <div className="rounded-[20px] border border-white/[0.04] bg-pepe/[0.04] p-10 text-center mb-6">
                    <p className="font-display text-7xl text-pepe neon-green sm:text-8xl">250%</p>
                    <p className="mt-4 text-xl font-bold text-[#EAEDF2]">Annual Percentage Yield</p>
                    <p className="mt-2 text-sm text-[#8B92A0]">Estimated rewards for early stakers</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      [Coins, "$1.2M", "Total Staked"],
                      [Lock, "0 $PEPER", "Your Stake"],
                      [Trophy, "0 $PEPER", "Rewards"],
                      [Clock, "30 Days", "Min Lock"],
                    ].map(([Icon, val, label]) => {
                      const I = Icon as typeof Coins;
                      return (
                        <div key={label as string} className="rounded-2xl border border-white/[0.04] bg-surface p-4 text-center">
                          <I className="mx-auto h-5 w-5 text-cosmic mb-2" />
                          <p className="font-mono text-base font-bold text-[#EAEDF2]">{val as string}</p>
                          <p className="mt-1 text-xs text-[#8B92A0]">{label as string}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="card-surface p-8">
                  <div className="grid grid-cols-2 gap-1 rounded-2xl border border-white/[0.04] bg-base p-1.5 mb-7">
                    <button className="btn-primary rounded-xl py-3 text-sm">Stake</button>
                    <button className="rounded-xl py-3 text-sm font-semibold text-[#8B92A0] transition-premium hover:text-[#EAEDF2]">Unstake</button>
                  </div>

                  <label className="block text-sm font-semibold text-[#8B92A0] mb-2">Amount</label>
                  <div className="flex rounded-2xl border border-white/[0.04] bg-white/[0.02] p-4 transition-all focus-within:border-pepe/30">
                    <input placeholder="0.00" className="min-w-0 flex-1 bg-transparent font-mono text-xl text-[#EAEDF2] outline-none placeholder:text-[#2A3040]" />
                    <button className="rounded-xl bg-pepe/[0.08] px-4 py-1 text-xs font-bold text-pepe transition-premium hover:bg-pepe/[0.15]">MAX</button>
                  </div>

                  <div className="my-6 rounded-2xl border border-white/[0.04] bg-white/[0.015] divide-y divide-white/[0.03]">
                    {[["Daily Rewards", "0 $PEPER"], ["Monthly Rewards", "0 $PEPER"], ["Yearly Rewards", "0 $PEPER"]].map(([a, b]) => (
                      <div key={a} className="flex justify-between px-5 py-3">
                        <span className="text-sm text-[#8B92A0]">{a}</span>
                        <span className="font-mono text-sm font-bold text-pepe">{b}</span>
                      </div>
                    ))}
                  </div>

                  <button className="btn-primary w-full flex items-center justify-center gap-2 rounded-2xl py-4 text-sm">
                    <Zap className="h-5 w-5" /> Stake Now
                  </button>
                  <p className="mt-4 text-center text-xs text-[#8B92A0]">Connect your wallet to start staking</p>
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* ═══ ROADMAP ═══ */}
        <ScrollReveal>
          <section id="roadmap" className="py-28 px-4 bg-surface-low">
            <div className="max-w-6xl mx-auto">
              <SectionHeader badge="Roadmap" title="The Road to the Moon" desc="Clear milestones, transparent progress, community-driven execution." />

              <div className="relative grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <div className="hidden xl:block absolute top-[28px] left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-pepe/20 to-transparent" />

                {roadmap.map((phase) => (
                  <div key={phase.title} className="card-glass p-6">
                    <div className="flex items-center gap-3 mb-5">
                      <span className="w-10 h-10 rounded-full bg-gradient-to-br from-pepe to-cosmic flex items-center justify-center text-white text-sm font-bold shadow-[0_0_20px_rgba(76,175,80,0.25)] relative z-10">
                        {phase.n}
                      </span>
                      {phase.active && (
                        <span className="flex items-center gap-1.5 rounded-full bg-cosmic/[0.1] px-3 py-1 text-xs font-bold tracking-wide text-cosmic-light">
                          <span className="h-1.5 w-1.5 rounded-full bg-cosmic-light animate-pulse" />
                          Current
                        </span>
                      )}
                    </div>
                    <h3 className="text-[#EAEDF2] text-2xl font-bold mb-1">{phase.title}</h3>
                    <p className="text-xs font-bold tracking-wide uppercase text-[#8B92A0] mb-5">{phase.subtitle}</p>
                    <ul className="space-y-2.5">
                      {phase.items.map((item) => (
                        <li key={item} className="flex items-center gap-2.5 text-sm text-[#8B92A0]">
                          {phase.done ? <Check className="h-4 w-4 shrink-0 text-pepe" /> : <Circle className="h-3 w-3 shrink-0 text-[#2A3040]" />}
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* ═══ HOW TO BUY ═══ */}
        <ScrollReveal>
          <section id="how-to-buy" className="py-28 px-4">
            <div className="max-w-6xl mx-auto">
              <SectionHeader badge="How to Buy" title="4 Simple Steps" desc="From wallet to runner in under 2 minutes." />

              <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="hidden lg:block absolute top-[48px] left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-pepe/20 to-transparent" />

                {steps.map(({ icon: Icon, title, desc }, i) => (
                  <div key={title} className="relative flex flex-col items-center text-center group">
                    <span className="w-10 h-10 rounded-full bg-gradient-to-br from-pepe to-cosmic flex items-center justify-center text-white text-sm font-bold shadow-[0_0_20px_rgba(76,175,80,0.3)] mb-6 relative z-10">
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <div className="relative mb-6">
                      <div className="absolute inset-0 bg-[radial-gradient(circle,_rgba(76,175,80,0.06)_0%,_transparent_70%)] scale-150 pointer-events-none" />
                      <Icon className="relative z-10 h-12 w-12 text-pepe group-hover:scale-110 transition-transform duration-500" />
                    </div>

                    <h3 className="text-[#EAEDF2] text-lg font-bold mb-3">{title}</h3>
                    <p className="text-[#8B92A0] text-sm leading-relaxed max-w-[260px]">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* ═══ COMMUNITY ═══ */}
        <ScrollReveal>
          <section id="community" className="py-28 px-4 bg-surface-low">
            <div className="max-w-6xl mx-auto text-center">
              <SectionHeader badge="Community" title="Join The Movement" desc="The strongest meme army in crypto. Are you in?" />

              <div className="relative mb-14">
                <div className="absolute inset-0 w-[400px] h-[200px] mx-auto bg-[radial-gradient(ellipse_at_center,_rgba(255,213,79,0.08)_0%,_transparent_65%)] pointer-events-none animate-glow-pulse" />
                <p className="font-display text-7xl text-doge neon-gold sm:text-8xl relative z-10">25,000+</p>
                <p className="mt-4 text-lg font-semibold text-[#8B92A0] relative z-10">Runners and counting</p>
              </div>

              <div className="grid max-w-4xl mx-auto gap-6 sm:grid-cols-3">
                {[
                  { name: "Telegram", href: SOCIAL_LINKS.telegram, count: "15,000+", desc: "Active members" },
                  { name: "Twitter / X", href: SOCIAL_LINKS.twitter, count: "8,000+", desc: "Followers" },
                  { name: "Discord", href: SOCIAL_LINKS.discord, count: "2,000+", desc: "Community" },
                ].map(({ name, href, count, desc }) => (
                  <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="card-glass block p-8 text-center">
                    <Send className="mx-auto h-6 w-6 text-pepe mb-4" />
                    <p className="font-mono text-3xl font-bold text-[#EAEDF2]">{count}</p>
                    <p className="mt-1 text-sm font-semibold text-[#8B92A0]">{name}</p>
                    <p className="text-xs text-[#8B92A0]">{desc}</p>
                  </a>
                ))}
              </div>
            </div>
          </section>
        </ScrollReveal>

      </main>
      <FloatingBuy />
      <MobileBar />
    </>
  );
}
