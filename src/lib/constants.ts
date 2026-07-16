export const PRESALE_STAGES = [
  { stage: 1, price: 0.00005, tokenAllocation: 2_000_000_000, raised: 0 },
  { stage: 2, price: 0.00006, tokenAllocation: 1_000_000_000, raised: 0 },
  { stage: 3, price: 0.00008, tokenAllocation: 1_000_000_000, raised: 0 },
] as const;

// Single source of truth for the live presale state shown across the hero
// swap panel and the standalone presale widget. Mock figures until contracts
// are deployed — kept here so both surfaces stay in sync.
export const PRESALE = {
  stage: 1,
  totalStages: 3,
  raised: 2_450_000,
  target: 3_000_000,
  currentPrice: 0.000125,
  nextPrice: 0.000145,
  listingPrice: 0.0002,
  tokensSold: 19_600_000_000,
  // Next price increase / current stage end.
  endDate: "2026-07-18T12:00:00.000Z",
} as const;

export const TOKEN_INFO = {
  name: "PepeRunner",
  symbol: "PEPER",
  totalSupply: 10_000_000_000,
  decimals: 18,
} as const;

export const TOKENOMICS = [
  { key: "presale", label: "Presale", percentage: 40, color: "#22C55E" },
  { key: "ecosystem", label: "Ecosystem & Rewards", percentage: 20, color: "#3B82F6" },
  { key: "liquidity", label: "Liquidity Pool", percentage: 15, color: "#A855F7" },
  { key: "marketing", label: "Marketing", percentage: 10, color: "#F59E0B" },
  { key: "team", label: "Team & Advisors", percentage: 10, color: "#EF4444" },
  { key: "community", label: "Community Airdrops", percentage: 5, color: "#EC4899" },
] as const;

export const ROADMAP_PHASES = [
  {
    key: "launch",
    phase: 1,
    status: "completed" as const,
    items: ["Website Live", "Token Launch", "Community Kickoff", "Socials Live"],
  },
  {
    key: "grow",
    phase: 2,
    status: "active" as const,
    items: ["Exchange Listings", "Partnerships", "Community Expansion", "Marketing Campaigns"],
  },
  {
    key: "build",
    phase: 3,
    status: "upcoming" as const,
    items: ["Game Development", "NFT Collection", "Staking & Rewards", "DAO Governance"],
  },
  {
    key: "moon",
    phase: 4,
    status: "upcoming" as const,
    items: ["P2E Multiplayer", "Metaverse Expansion", "CEX Listings", "To The Moon!"],
  },
] as const;

export const SOCIAL_LINKS = {
  telegram: "https://t.me/peperunner",
  twitter: "https://twitter.com/peperunner",
  discord: "https://discord.gg/peperunner",
} as const;

export const CONTRACT_ADDRESSES = {
  eth: {
    presale: "",
    token: "",
  },
  bsc: {
    presale: "",
    token: "",
  },
  sol: {
    presale: "",
    token: "",
  },
} as const;

export const CHAIN_CONFIG = {
  eth: {
    id: 1,
    name: "Ethereum",
    icon: "/chains/eth.svg",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrl: "https://eth.llamarpc.com",
  },
  bsc: {
    id: 56,
    name: "BNB Chain",
    icon: "/chains/bsc.svg",
    nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
    rpcUrl: "https://bsc-dataseed.binance.org",
  },
  sol: {
    id: 0,
    name: "Solana",
    icon: "/chains/sol.svg",
    nativeCurrency: { name: "Solana", symbol: "SOL", decimals: 9 },
    rpcUrl: "https://api.mainnet-beta.solana.com",
  },
} as const;
