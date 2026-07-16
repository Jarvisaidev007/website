export const GAME = {
  lanes: [-2.2, 0, 2.2],
  laneChangeSpeed: 10,

  baseSpeed: 16,
  maxSpeed: 40,
  acceleration: 0.28,

  jumpDuration: 0.68,
  jumpHeight: 2.1,
  slideDuration: 0.62,

  spawnZ: -150,
  despawnZ: 12,
  minGap: 16,
  maxGap: 30,

  coinValue: 1,
  coinScore: 25,
  distanceScore: 8,

  boostTarget: 30, // coins to fill the boost meter
  boostDuration: 6, // seconds of x2 score

  worldLength: 550, // distance units per world before switching
} as const;

export interface WorldTheme {
  key: string;
  name: string;
  fog: number;
  fogNear: number;
  fogFar: number;
  road: string;
  skyline: string;
  line: number;
  accent: number;
}

export const WORLD_THEMES: WorldTheme[] = [
  {
    key: "city",
    name: "Crypto City",
    fog: 0x05070b,
    fogNear: 34,
    fogFar: 135,
    road: "/game/world/city-road.png",
    skyline: "/game/world/city-skyline.png",
    line: 0x4ade80,
    accent: 0xa78bfa,
  },
  {
    key: "desert",
    name: "Doge Desert",
    fog: 0x241205,
    fogNear: 34,
    fogFar: 140,
    road: "/game/world/desert-road.png",
    skyline: "/game/world/desert-skyline.png",
    line: 0xfbbf24,
    accent: 0xf59e0b,
  },
  {
    key: "moon",
    name: "Moon Base",
    fog: 0x04040a,
    fogNear: 34,
    fogFar: 145,
    road: "/game/world/moon-road.png",
    skyline: "/game/world/moon-skyline.png",
    line: 0x4ade80,
    accent: 0x8b5cf6,
  },
];

export interface ShopItem {
  id: string;
  name: string;
  rarity: "Rare" | "Epic" | "Legendary";
  price: number;
  image: string;
  perk: string;
  scoreMult: number;
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: "doge-dashers",
    name: "Doge Dashers",
    rarity: "Rare",
    price: 250,
    image: "/images/generated/gear/doge-dashers.png",
    perk: "+10% score",
    scoreMult: 1.1,
  },
  {
    id: "neon-sliders",
    name: "Neon Sliders",
    rarity: "Rare",
    price: 400,
    image: "/images/generated/gear/neon-sliders.png",
    perk: "+15% score",
    scoreMult: 1.15,
  },
  {
    id: "runner-cap",
    name: "Runner Cap",
    rarity: "Epic",
    price: 650,
    image: "/images/generated/gear/runner-cap.png",
    perk: "+20% score",
    scoreMult: 1.2,
  },
  {
    id: "pepe-hoodie",
    name: "Pepe Hoodie",
    rarity: "Epic",
    price: 1000,
    image: "/images/generated/gear/pepe-hoodie.png",
    perk: "+30% score",
    scoreMult: 1.3,
  },
  {
    id: "genesis-kicks",
    name: "Genesis Kicks",
    rarity: "Legendary",
    price: 2500,
    image: "/images/generated/gear/genesis-kicks.png",
    perk: "+50% score",
    scoreMult: 1.5,
  },
];

export const STORAGE_KEYS = {
  best: "peper-best-score",
  coins: "peper-total-coins",
  owned: "peper-owned-gear",
  equipped: "peper-equipped-gear",
} as const;
