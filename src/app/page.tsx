import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { Navbar } from "@/components/navbar/navbar";
import { MobileBar } from "@/components/ui/mobile-bar";
import ScrollReveal from "@/components/ui/scroll-reveal";
import { Footer } from "@/components/footer/footer";
import { FaqAccordion } from "@/components/faq/faq-accordion";
import { CountUpFlow } from "@/components/ui/flow";
import { SOCIAL_LINKS } from "@/lib/constants";
import { HeroVideoSlot } from "@/components/hero/hero-video-slot";
import { HeroSwapPanel } from "@/components/hero/hero-swap-panel";
import { MegaStoryScroll } from "@/components/story/mega-story-scroll";
import { RoadmapTimeline } from "@/components/roadmap/roadmap-timeline";
import { TokenomicsDonut } from "@/components/tokenomics/tokenomics-donut";

const trackedOn = [
  { name: "CoinGecko", logo: "/images/tracker-logos/coingecko.png", href: "https://www.coingecko.com" },
  { name: "CoinMarketCap", logo: "/images/tracker-logos/coinmarketcap.png", href: "https://coinmarketcap.com" },
];

const tokenomics = [
  { name: "Presale", pct: 40, color: "#22C55E", desc: "Public allocation for early runners" },
  { name: "Ecosystem", pct: 20, color: "#A78BFA", desc: "Game rewards, quests and partnerships" },
  { name: "Liquidity", pct: 15, color: "#38BDF8", desc: "Locked at launch for trading depth and price stability" },
  { name: "Marketing", pct: 10, color: "#FBBF24", desc: "Creators, ads, listings and growth loops" },
  { name: "Team", pct: 10, color: "#F472B6", desc: "Vested linearly over 12 months — no early unlock" },
  { name: "Community", pct: 5, color: "#F0F0F5", desc: "Airdrops to active players, contests and meme campaigns" },
];

const trackerLogos = [
  { name: "CoinGecko", logo: "/images/tracker-logos/coingecko.png", url: "https://www.coingecko.com" },
  { name: "CoinMarketCap", logo: "/images/tracker-logos/coinmarketcap.png", url: "https://coinmarketcap.com" },
  { name: "DEXTools", logo: "/images/tracker-logos/dextools.png", url: "https://www.dextools.io" },
  { name: "DEXScreener", logo: "/images/tracker-logos/dexscreener.png", url: "https://dexscreener.com" },
  { name: "ICOHolder", logo: "/images/tracker-logos/icoholder.png", url: "https://icoholder.com" },
  { name: "CoinCodex", logo: "/images/tracker-logos/coincodex.png", url: "https://coincodex.com" },
  { name: "CryptoTotem", logo: "/images/tracker-logos/cryptototem.png", url: "https://cryptototem.com" },
  { name: "CoinCarp", logo: "/images/tracker-logos/coincarp.png", url: "https://www.coincarp.com" },
  { name: "LiveCoinWatch", logo: "/images/tracker-logos/livecoinwatch.png", url: "https://www.livecoinwatch.com" },
  { name: "TopICOList", logo: "/images/tracker-logos/topicolist.png", url: "https://topicolist.com" },
  { name: "ICOBench", logo: "/images/tracker-logos/icobench.png", url: "https://icobench.com" },
  { name: "CoinScope", logo: "/images/tracker-logos/coinscope.png", url: "https://www.coinscope.co" },
  { name: "ICODrops", logo: "/images/tracker-logos/icodrops.png", url: "https://icodrops.com" },
  { name: "ICOMarks", logo: "/images/tracker-logos/icomarks.png", url: "https://icomarks.com" },
  { name: "CoinSniper", logo: "/images/tracker-logos/coinsniper.png", url: "https://coinsniper.net" },
];

const htbCards = [
  {
    visual: "/images/generated/howto/connect-wallet.png",
    title: "Connect wallet",
    desc: "MetaMask, Phantom, Trust or WalletConnect.",
  },
  {
    visual: "/images/generated/howto/favorite-coin.png",
    title: "Invest with your favorite coin",
    desc: "USDT, USDC, ETH, BNB or SOL — $PEPER locks to your address.",
  },
  {
    visual: "/images/generated/howto/play-earn.png",
    title: "Stake & earn when you play",
    desc: "Every run stacks more $PEPER before listing.",
  },
];

const faqs = [
  {
    q: "What makes PepeRunner different from other meme coins?",
    a: "The token is wrapped around a simple, replayable runner game loop. We sell a playable meme brand, not just a chart narrative — most presales launch with no product at all, while PepeRunner is built game-first.",
  },
  {
    q: "Do players need a wallet to play?",
    a: "No. Gameplay is free and wallet-optional. We recommend playing first, then connecting a wallet once you already care about your score, streak and in-game $PEPER balance.",
  },
  {
    q: "Is there a mobile app?",
    a: "Yes — PepeRunner ships as a native iOS and Android app. The game is free to download, wallet-optional and synced with your web account. The beta opens to presale holders first; store links are announced on Telegram and X the moment they go live.",
  },
  {
    q: "When does the presale end and the token list?",
    a: "The presale runs across three price stages; the countdown in the buy panel shows the next price increase. Public DEX listing follows once the presale hard cap is reached. Exact listing date is announced to the community first via Telegram and X.",
  },
  {
    q: "Which wallets and chains are supported?",
    a: "You can contribute on Ethereum, BNB Chain or Solana using popular wallets such as MetaMask, Trust Wallet, WalletConnect and Phantom. Pay with USDT, USDC or the chain's native coin.",
  },
  {
    q: "What is the minimum purchase?",
    a: "There is no hard minimum beyond covering network gas — quick-amount buttons start at $100. Earlier stages lock in a lower price, so the earlier you join the more $PEPER per dollar you receive.",
  },
  {
    q: "Is the contract audited and is liquidity locked?",
    a: "The smart contracts are being audited by SolidProof and Coinsult ahead of launch, and launch liquidity (15% of supply) is locked. Audit reports and the verified contract address are published before listing — never trust an address shared in DMs.",
  },
  {
    q: "Is there a buy/sell tax?",
    a: "No transaction tax on $PEPER. The presale price is the price — what you allocate is what you hold, attached to your wallet.",
  },
  {
    q: "Where will PepeRunner be tracked?",
    a: "The tracker board targets CoinGecko, CoinMarketCap, DEXTools, DEXScreener and 11 presale directories from the launch playbook. Statuses stay conservative and only flip to live once each submission is actually accepted.",
  },
];

function SectionHeader({ badge, title, desc }: { badge: string; title: string; desc?: string }) {
  return (
    <div className="mx-auto mb-14 max-w-3xl text-center">
      <span className="mb-4 block font-heading text-xs font-bold uppercase tracking-[0.22em] text-pepe">
        {badge}
      </span>
      <h2 className="text-balance font-heading text-3xl font-bold leading-tight tracking-[-0.02em] text-[#F2F4F7] sm:text-[2.75rem]">
        {title}
      </h2>
      {desc ? (
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#98A1B0] sm:text-lg">
          {desc}
        </p>
      ) : null}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="overflow-x-clip">
        <section id="home" className="hero-v3">
          <HeroVideoSlot>{null}</HeroVideoSlot>

          <div className="hero-v3-inner">
            <div className="hero-v3-copy">
              <span className="hero-v3-eyebrow">
                <span className="pp-pulse" aria-hidden="true" />
                Presale live — stage 1 of 3
              </span>
              <h1>
                The meme coin you actually <em>play</em>.
              </h1>
              <p>
                PepeRunner pairs an endless-runner game with the $PEPER token. Play free on iOS,
                Android and web — every run earns tokens before the DEX listing.
              </p>
              <div className="tracked-strip">
                <span className="tracked-label">Tracked on</span>
                <div className="tracked-logos">
                  {trackedOn.map(({ name, logo, href }) => (
                    <a key={name} className="tracked-item" href={href} target="_blank" rel="noopener noreferrer">
                      <Image src={logo} alt="" width={26} height={26} /> {name}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <HeroSwapPanel />
          </div>
        </section>


        <MegaStoryScroll />

        <ScrollReveal>
          <section id="tokenomics" className="relative overflow-hidden bg-surface-low px-4 py-28 sm:px-6">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_84%_20%,rgba(34,197,94,0.09),transparent_36%),radial-gradient(circle_at_12%_80%,rgba(139,92,246,0.1),transparent_36%)]" />
            <div className="relative mx-auto max-w-7xl">
              <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-10">
                <div>
                  <span className="mb-4 block font-heading text-xs font-bold uppercase tracking-[0.22em] text-pepe">
                    Tokenomics
                  </span>
                  <h2 className="text-balance font-heading text-3xl font-bold leading-tight tracking-[-0.02em] text-[#F2F4F7] sm:text-[2.75rem]">
                    Simple allocation, <span className="gradient-text-green">clear utility</span>.
                  </h2>
                  <div className="tok-supply mt-10">
                    <CountUpFlow value={10_000_000_000} className="tok-supply-number" />
                    <span>$PEPER total supply</span>
                  </div>
                </div>

                <div className="tok-visual">
                  <div className="tok-coin-glow" aria-hidden="true" />
                  <Image
                    src="/images/generated/gear/peper-coin.png"
                    alt="The $PEPER token — 3D coin"
                    width={860}
                    height={860}
                    className="tok-coin"
                  />
                </div>
              </div>

              <div className="mt-24">
                <TokenomicsDonut allocations={tokenomics} />
              </div>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section id="listings" className="relative px-4 py-28 sm:px-6">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(34,197,94,0.08),transparent_34%),radial-gradient(circle_at_84%_14%,rgba(139,92,246,0.08),transparent_28%)]" />
            <div className="relative mx-auto max-w-7xl">
              <SectionHeader
                badge="Tracker listings"
                title="A visible launch board for every crypto tracker target."
              />

              <div className="logo-marquee" aria-label="Crypto tracker listing targets">
                <div className="logo-marquee-track">
                  {[...trackerLogos, ...trackerLogos].map((listing, i) => (
                    <a
                      key={`${listing.name}-${i}`}
                      href={listing.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="logo-marquee-item"
                      aria-hidden={i >= trackerLogos.length}
                      tabIndex={i >= trackerLogos.length ? -1 : undefined}
                    >
                      <span className="logo-marquee-badge">
                        <Image src={listing.logo} alt={listing.name} width={64} height={64} />
                      </span>
                      <span className="logo-marquee-name">{listing.name}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        <RoadmapTimeline />

        <ScrollReveal>
          <section id="how-to-buy" className="relative overflow-hidden bg-surface-low px-4 py-28 sm:px-6">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_30%,rgba(34,197,94,0.07),transparent_34%),radial-gradient(circle_at_88%_74%,rgba(139,92,246,0.09),transparent_36%)]" />
            <div className="relative mx-auto max-w-6xl">
              <SectionHeader badge="How to buy" title="From wallet to runner." />

              <div className="htb-cards">
                {htbCards.map(({ visual, title, desc }) => (
                  <div key={title} className="htb-card">
                    <div className="htb-card-visual">
                      <Image src={visual} alt="" width={1536} height={1024} />
                    </div>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                ))}
              </div>

              <div className="buy-flow-cta">
                <a href="#presale" className="pp-cta buy-flow-btn">
                  Buy $PEPER now
                </a>
                <div className="buy-flow-pay">
                  <span>Pay with</span>
                  {["usdt", "usdc", "eth", "bnb", "sol"].map((token) => (
                    <Image key={token} src={`/images/tokens/${token}.svg`} alt={token.toUpperCase()} width={26} height={26} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="px-4 py-28 sm:px-6">
            <div className="mx-auto max-w-5xl">
              <SectionHeader badge="Questions" title="FAQ" />
              <FaqAccordion items={faqs} />

              <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.025] p-6 text-center sm:flex-row sm:justify-between sm:text-left">
                <div>
                  <h3 className="font-heading text-lg font-black text-white">Still have questions?</h3>
                  <p className="mt-1 text-sm text-[#8B92A0]">Ask the team and the runner army directly on Telegram.</p>
                </div>
                <a
                  href={SOCIAL_LINKS.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex shrink-0 items-center gap-2 text-sm"
                >
                  Join Telegram <MessageCircle className="h-4 w-4" />
                </a>
              </div>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section id="community" className="community-hero relative overflow-hidden bg-surface-low px-4 py-36 sm:px-6 sm:py-44">
            <video
              className="community-video"
              src="/videos/community-army.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
            />
            <div className="community-scrim" aria-hidden="true" />
            <div className="relative z-10 mx-auto max-w-5xl text-center">
              <div className="mx-auto mb-9 flex h-32 w-32 items-center justify-center rounded-[32px] shadow-[0_0_80px_rgba(74,222,128,0.35)]">
                <Image src="/images/generated/app/app-icon.png" alt="" width={128} height={128} className="h-32 w-32 rounded-[32px] object-cover" />
              </div>
              <h2 className="font-heading text-4xl font-black tracking-normal text-white sm:text-6xl">
                <CountUpFlow value={25000} suffix="+" /> runners. One runner army.
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-[#8B92A0]">
                Community is part of the product: Discord progression, Telegram group challenges, score flexes, weekly raids and meme submissions that keep the loop moving.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <a href={SOCIAL_LINKS.telegram} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex items-center gap-2 text-sm">
                  Join Telegram <MessageCircle className="h-4 w-4" />
                </a>
                <a href={SOCIAL_LINKS.twitter} target="_blank" rel="noopener noreferrer" className="btn-outline inline-flex items-center gap-2 text-sm">
                  Follow on X
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zM17.083 19.77h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              </div>
            </div>
          </section>
        </ScrollReveal>
      </main>
      <MobileBar />
      <Footer />
    </>
  );
}
