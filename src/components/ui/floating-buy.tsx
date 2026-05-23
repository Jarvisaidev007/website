"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function FloatingBuy() {
  const [hovered, setHovered] = useState(false);

  return (
    <a
      href="#presale"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "fixed bottom-6 right-6 z-50 hidden items-center justify-center bg-gradient-to-r from-pepe to-pepe-dark text-white shadow-[0_0_40px_rgba(76,175,80,0.28)] md:flex",
        "transition-all duration-300 ease-out",
        hovered
          ? "rounded-full px-6 py-3.5 gap-2"
          : "h-14 w-14",
      )}
    >
      <span className="relative z-10 font-grotesk text-sm font-bold whitespace-nowrap">
        {hovered ? "BUY $PEPER NOW" : "$PEPER"}
      </span>
    </a>
  );
}
