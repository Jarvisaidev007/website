"use client";

import { useEffect, useState } from "react";
import { Menu, Wallet, X } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { cn } from "@/lib/utils";

function ConnectWalletButton({ className }: { className?: string }) {
  return (
    <ConnectButton.Custom>
      {({ account, chain, openAccountModal, openConnectModal, mounted }) => {
        const connected = mounted && account && chain;
        return (
          <button
            type="button"
            onClick={connected ? openAccountModal : openConnectModal}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-2.5 font-heading text-sm font-bold text-[#F2F4F7] transition-all duration-300 hover:border-pepe/50 hover:bg-pepe/[0.08] hover:text-pepe-light",
              className,
            )}
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
            {connected ? account.displayName : "Connect wallet"}
          </button>
        );
      }}
    </ConnectButton.Custom>
  );
}

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Tokenomics", href: "#tokenomics" },
  { label: "Roadmap", href: "#roadmap" },
  { label: "How to Buy", href: "#how-to-buy" },
  { label: "Community", href: "#community" },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState<string>("#home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_LINKS.map((l) => l.href.slice(1));
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(`#${visible.target.id}`);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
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
        <a href="#home" className="font-heading text-xl font-bold leading-none tracking-tight">
          <span className="text-pepe">pepe</span>
          <span className="text-[#F2F4F7]">runner</span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              aria-current={active === href ? "true" : undefined}
              className={cn(
                "relative px-4 py-2 text-sm transition-colors duration-300 after:absolute after:bottom-0 after:left-4 after:h-[2px] after:bg-pepe after:transition-all after:duration-300",
                active === href
                  ? "text-[#EAEDF2] after:w-[calc(100%-32px)]"
                  : "text-[#8B92A0] hover:text-[#EAEDF2] after:w-0 hover:after:w-[calc(100%-32px)]",
              )}
            >
              {label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <ConnectWalletButton />
          <a href="#presale" className="btn-primary px-6 py-2.5 text-sm">
            Buy $PEPER
          </a>
        </div>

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
          <span className="font-heading text-lg font-bold tracking-tight">
            <span className="text-pepe">pepe</span>
            <span className="text-[#F2F4F7]">runner</span>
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
              aria-current={active === href ? "true" : undefined}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "rounded-xl px-3 py-3 text-sm transition-colors hover:bg-white/[0.03] hover:text-pepe",
                active === href ? "bg-white/[0.04] text-pepe" : "text-[#8B92A0]",
              )}
            >
              {label}
            </a>
          ))}
        </div>

        <div className="mt-auto grid gap-3 border-t border-white/[0.04] p-4">
          <ConnectWalletButton className="w-full" />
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
