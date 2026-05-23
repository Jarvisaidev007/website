"use client";

import { Send } from "lucide-react";
import { SOCIAL_LINKS } from "@/lib/constants";

export function MobileBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 hidden items-center justify-between gap-3 border-t border-white/10 bg-night/95 px-4 py-3 backdrop-blur-xl max-md:flex">
      <div className="flex items-center gap-3">
        <a
          href={SOCIAL_LINKS.telegram}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-slate-400 transition-colors hover:border-[#0088cc] hover:text-[#0088cc]"
          aria-label="Telegram"
        >
          <Send className="h-4 w-4" />
        </a>
        <a
          href={SOCIAL_LINKS.twitter}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 font-grotesk text-xs font-bold text-slate-400 transition-colors hover:border-text hover:text-text"
          aria-label="X / Twitter"
        >
          X
        </a>
      </div>

      <a
        href="#presale"
        className="flex-1 rounded-xl bg-gradient-to-r from-pepe to-pepe-dark py-3 text-center font-grotesk text-sm font-black text-white"
      >
        BUY NOW
      </a>
    </div>
  );
}
