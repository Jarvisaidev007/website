"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Tokenomics", href: "#tokenomics" },
  { label: "Roadmap", href: "#roadmap" },
  { label: "How to Buy", href: "#how-to-buy" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <nav
      className={cn(
        "fixed left-0 right-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-[#080B11]/80 backdrop-blur-2xl border-b border-white/[0.04] py-3"
          : "py-5",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6">
        <a href="#home" className="font-display text-2xl leading-none">
          <span className="text-pepe neon-green">pepe</span>
          <span className="text-cosmic neon-purple">runner</span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              className="relative px-4 py-2 text-sm text-[#8B92A0] transition-colors duration-300 hover:text-[#EAEDF2] after:absolute after:bottom-0 after:left-4 after:right-4 after:h-[2px] after:w-0 after:bg-pepe after:transition-all after:duration-300 hover:after:w-[calc(100%-32px)]"
            >
              {label}
            </a>
          ))}
        </div>

        <a
          href="#presale"
          className="btn-primary hidden px-6 py-2.5 text-sm lg:inline-flex"
        >
          Buy $PEPER
        </a>

        <button
          className="rounded-full border border-white/[0.06] bg-white/[0.03] p-2.5 text-[#EAEDF2] lg:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-[#080B11]/80 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setMobileOpen(false)}
      />

      {/* Mobile panel */}
      <div
        className={cn(
          "fixed top-0 right-0 z-50 flex h-full w-72 flex-col bg-[#10151E] border-l border-white/[0.04] transition-transform duration-300 lg:hidden",
          mobileOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-white/[0.04] p-4">
          <span className="font-display text-xl">
            <span className="text-pepe">pepe</span>
            <span className="text-cosmic">runner</span>
          </span>
          <button onClick={() => setMobileOpen(false)} className="p-1 text-[#EAEDF2]" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col gap-1 p-4">
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-3 text-sm text-[#8B92A0] transition-colors hover:bg-white/[0.03] hover:text-pepe"
            >
              {label}
            </a>
          ))}
        </div>

        <div className="mt-auto border-t border-white/[0.04] p-4">
          <a
            href="#presale"
            onClick={() => setMobileOpen(false)}
            className="btn-primary block text-center text-sm"
          >
            Buy $PEPER
          </a>
        </div>
      </div>
    </nav>
  );
}
