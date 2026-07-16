"use client";

import Image from "next/image";
import NumberFlow from "@number-flow/react";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { calculateTokenAmount, cn } from "@/lib/utils";
import { PRESALE } from "@/lib/constants";
import { CountUpFlow } from "@/components/ui/flow";

type PayToken = "USDT" | "USDC" | "ETH" | "BNB" | "SOL";

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function calcLeft(target: number) {
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function useCountdown(endDate: string) {
  const target = useMemo(() => new Date(endDate).getTime(), [endDate]);
  const [left, setLeft] = useState(() => calcLeft(target));
  useEffect(() => {
    const id = setInterval(() => setLeft(calcLeft(target)), 1000);
    return () => clearInterval(id);
  }, [target]);
  return left;
}

const TOKEN_ICON: Record<PayToken, string> = {
  USDT: "/images/tokens/usdt.svg",
  USDC: "/images/tokens/usdc.svg",
  ETH: "/images/tokens/eth.svg",
  BNB: "/images/tokens/bnb.svg",
  SOL: "/images/tokens/sol.svg",
};

const PAY_TOKENS: PayToken[] = ["USDT", "USDC", "ETH", "BNB", "SOL"];

const RECENT_BUYS = [
  { wallet: "0x8f…c3a4", amount: "$1,250" },
  { wallet: "7dK…mQ2p", amount: "$480" },
  { wallet: "0x2b…91ef", amount: "$5,000" },
  { wallet: "0xa4…77d0", amount: "$920" },
  { wallet: "3xF…tR8s", amount: "$2,300" },
];

export function HeroSwapPanel() {
  const [amount, setAmount] = useState("500");
  const [payToken, setPayToken] = useState<PayToken>("USDT");
  const [buyIndex, setBuyIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setBuyIndex((i) => (i + 1) % RECENT_BUYS.length), 4000);
    return () => clearInterval(id);
  }, []);

  const parsedAmount = Number.parseFloat(amount);
  const safeAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;
  const tokenAmount = useMemo(
    () => calculateTokenAmount(safeAmount, PRESALE.currentPrice),
    [safeAmount],
  );

  const left = useCountdown(PRESALE.endDate);
  const percent = (PRESALE.raised / PRESALE.target) * 100;
  const listingGain = Math.round((PRESALE.listingPrice / PRESALE.currentPrice - 1) * 100);
  const recentBuy = RECENT_BUYS[buyIndex];

  return (
    <div id="presale" className="hero-presale-panel">
      <div className="pp-card">
        <div className="pp-head-row">
          <div className="pp-brand">
            <Image
              src="/images/generated/gear/peper-coin.png"
              alt=""
              width={46}
              height={46}
              className="pp-brand-coin"
            />
            <div>
              <strong>$PEPER presale</strong>
              <span>
                <span className="pp-pulse" aria-hidden="true" /> Live · Stage {PRESALE.stage} of{" "}
                {PRESALE.totalStages}
              </span>
            </div>
          </div>
          <span className="pp-sold-chip">{percent.toFixed(0)}% sold</span>
        </div>

        <div className="pp-countdown-block">
          <span className="pp-label">Next price increase in</span>
          <div className="pp-countdown" aria-label="Time until next price increase">
            {[
              ["Days", pad(left.days)],
              ["Hours", pad(left.hours)],
              ["Min", pad(left.minutes)],
              ["Sec", pad(left.seconds)],
            ].map(([label, value]) => (
              <div key={label} className="pp-countdown-cell">
                <strong suppressHydrationWarning>
                  <NumberFlow
                    value={Number(value)}
                    format={{ minimumIntegerDigits: 2 }}
                    locales="en-US"
                    spinTiming={{ duration: 700, easing: "cubic-bezier(0.16,1,0.3,1)" }}
                  />
                </strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pp-raised">
          <div className="pp-raised-row">
            <strong>
              <CountUpFlow value={PRESALE.raised} prefix="$" />
            </strong>
            <em>of ${(PRESALE.target / 1e6).toFixed(0)}M raised</em>
          </div>
          <div className="pp-progress" role="progressbar" aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}>
            <div className="pp-progress-fill" style={{ width: `${percent}%` }}>
              <span>{percent.toFixed(0)}%</span>
            </div>
          </div>
          <div className="pp-price-row">
            <span>
              1 $PEPER = <strong>${PRESALE.currentPrice}</strong>
            </span>
            <span className="pp-gain-chip">+{listingGain}% at listing</span>
          </div>
        </div>

        <div className="pp-field">
          <div className="pp-field-head">
            <span>You pay</span>
            <div className="pp-token-row" role="radiogroup" aria-label="Pay with">
              {PAY_TOKENS.map((token) => (
                <button
                  key={token}
                  type="button"
                  role="radio"
                  aria-checked={payToken === token}
                  aria-label={`Pay with ${token}`}
                  title={token}
                  onClick={() => setPayToken(token)}
                  className={cn("pp-token-chip", payToken === token && "is-active")}
                >
                  <Image src={TOKEN_ICON[token]} alt="" width={22} height={22} />
                </button>
              ))}
            </div>
          </div>
          <div className="pp-input-row">
            <input
              aria-label="Amount to spend in dollars"
              inputMode="decimal"
              min="0"
              type="number"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            <div className="pp-input-token">
              <Image src={TOKEN_ICON[payToken]} alt="" width={24} height={24} className="rounded-full" />
              {payToken}
            </div>
          </div>
          <div className="pp-receive" aria-live="polite">
            You receive
            <strong>
              <NumberFlow
                value={Math.round(tokenAmount)}
                locales="en-US"
                spinTiming={{ duration: 650, easing: "cubic-bezier(0.16,1,0.3,1)" }}
              />{" "}
              <em>$PEPER</em>
            </strong>
          </div>
        </div>

        <a href="#how-to-buy" className="pp-cta">
          Buy $PEPER now <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </a>

        <div className="pp-trust">
          <span>
            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Audited
          </span>
          <span>0% tax</span>
          <span>Instant allocation</span>
        </div>

        <div className="pp-live-ticker" aria-hidden="true">
          <span className="pp-live-dot" />
          <span key={buyIndex} className="pp-live-text">
            {recentBuy.wallet} just bought <strong>{recentBuy.amount}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
