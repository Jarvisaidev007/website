"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface CountdownTimerProps {
  targetDate: Date | string;
  className?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calcTimeLeft(target: Date): TimeLeft {
  const diff = Math.max(0, target.getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

const units: { key: keyof TimeLeft; label: string }[] = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hrs" },
  { key: "minutes", label: "Min" },
  { key: "seconds", label: "Sec" },
];

export function CountdownTimer({ targetDate, className }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => {
    const target = typeof targetDate === "string" ? new Date(targetDate) : targetDate;
    return calcTimeLeft(target);
  });

  useEffect(() => {
    const target = typeof targetDate === "string" ? new Date(targetDate) : targetDate;
    const id = setInterval(() => setTimeLeft(calcTimeLeft(target)), 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  return (
    <div className={cn("grid grid-cols-4 gap-2", className)}>
      {units.map(({ key, label }) => (
        <div key={key} className="rounded-2xl border border-pepe/20 bg-pepe/[0.055] px-2 py-3 text-center shadow-[inset_0_0_22px_rgba(76,175,80,0.04)]">
          <div
            className="font-mono text-2xl font-black leading-none text-white sm:text-3xl"
            suppressHydrationWarning
          >
            {pad(timeLeft[key])}
          </div>
          <span className="mt-2 block font-grotesk text-[9px] uppercase tracking-[0.18em] text-slate-500">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
