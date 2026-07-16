"use client";

import Image from "next/image";
import { SOCIAL_LINKS } from "@/lib/constants";

export function MobileBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 hidden items-center justify-between gap-3 border-t border-white/10 bg-[#080B11]/95 px-4 py-3 backdrop-blur-xl max-md:flex">
      <div className="flex items-center gap-3">
        <a
          href={SOCIAL_LINKS.telegram}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-xs font-black text-cyan transition-colors hover:border-cyan/40"
          aria-label="Telegram"
        >
          TG
        </a>
        <a
          href={SOCIAL_LINKS.twitter}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-xs font-black text-[#EAEDF2] transition-colors hover:border-white/25"
          aria-label="X / Twitter"
        >
          X
        </a>
      </div>

      <a
        href="#presale"
        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#9BFF3F] to-pepe-dark py-3 text-center font-heading text-sm font-black text-[#061006] shadow-[0_0_22px_rgba(76,175,80,0.24)]"
      >
        <Image src="/images/generated/ui/peper-token-orb.png" alt="" width={22} height={22} className="h-5 w-5 rounded-md object-cover" />
        BUY $PEPER
      </a>
    </div>
  );
}
