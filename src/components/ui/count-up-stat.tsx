"use client";

import { useCountUp } from "@/hooks/use-count-up";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

// Scroll-triggered animated number. Formats with thousands separators and an
// optional prefix/suffix (e.g. "+", "K", "%").
export function CountUpStat({ value, prefix = "", suffix = "", decimals = 0, className }: Props) {
  const { ref, value: current } = useCountUp<HTMLSpanElement>(value);
  const formatted = current.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return (
    <span ref={ref} className={cn(className)} suppressHydrationWarning>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
