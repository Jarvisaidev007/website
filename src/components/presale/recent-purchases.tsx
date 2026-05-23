"use client";

import { useEffect, useState } from "react";
import { cn, shortenAddress, formatToken } from "@/lib/utils";

interface Purchase {
  id: number;
  wallet: string;
  amount: number;
  timeLabel: string;
}

const MOCK_PURCHASES: Purchase[] = [
  { id: 1, wallet: "0x1a2B3c4D5e6F7890AbCdEf1234567890aBcDeF12", amount: 500_000, timeLabel: "2m ago" },
  { id: 2, wallet: "0xFe3d2C1b0A9876543210fEdCbA0987654321FeDc", amount: 1_200_000, timeLabel: "3m ago" },
  { id: 3, wallet: "0x9876AbCd5432EfAb1234CdEf5678AbCd9012EfAb", amount: 250_000, timeLabel: "5m ago" },
  { id: 4, wallet: "0xAaBbCcDdEeFf00112233445566778899AaBbCcDd", amount: 3_000_000, timeLabel: "7m ago" },
  { id: 5, wallet: "0x1234567890abcdef1234567890abcdef12345678", amount: 750_000, timeLabel: "8m ago" },
  { id: 6, wallet: "0xDeAdBeEf00000000DeAdBeEf00000000DeAdBeEf", amount: 2_100_000, timeLabel: "10m ago" },
  { id: 7, wallet: "0xCaFeBaBe11111111CaFeBaBe11111111CaFeBaBe", amount: 400_000, timeLabel: "12m ago" },
  { id: 8, wallet: "0x5555666677778888999900001111222233334444", amount: 900_000, timeLabel: "15m ago" },
  { id: 9, wallet: "0xAbCdEf0123456789AbCdEf0123456789AbCdEf01", amount: 1_500_000, timeLabel: "18m ago" },
  { id: 10, wallet: "0x0000111122223333444455556666777788889999", amount: 600_000, timeLabel: "20m ago" },
];

const VISIBLE_COUNT = 3;

export function RecentPurchases() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % MOCK_PURCHASES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const visible: Purchase[] = [];
  for (let i = 0; i < VISIBLE_COUNT; i++) {
    visible.push(MOCK_PURCHASES[(index + i) % MOCK_PURCHASES.length]);
  }

  return (
    <div className="flex flex-col gap-2 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] px-3 py-3">
      <span className="font-grotesk text-[10px] uppercase tracking-[0.18em] text-slate-500">
        Recent Purchases
      </span>
      <div className="flex flex-col gap-1">
        {visible.map((purchase) => (
          <div
            key={`${purchase.id}-${index}`}
            className={cn(
              "grid grid-cols-[auto_minmax(70px,auto)_auto_minmax(0,1fr)_auto] items-center gap-2 text-[11px]",
              "animate-fade-in-up",
            )}
          >
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pepe opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-pepe" />
            </span>
            <span className="font-mono text-slate-500">
              {shortenAddress(purchase.wallet)}
            </span>
            <span className="text-slate-500">bought</span>
            <span className="truncate font-mono font-bold text-pepe">
              {formatToken(purchase.amount)} $PEPER
            </span>
            <span className="text-right text-slate-600">{purchase.timeLabel}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
