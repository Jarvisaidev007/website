"use client";

import { useEffect, useRef, useState } from "react";

export interface Allocation {
  name: string;
  pct: number;
  color: string;
  desc?: string;
}

const SIZE = 300;
const STROKE = 30;

function Donut({
  segs,
  hovered,
  setHovered,
  drawn,
}: {
  segs: Allocation[];
  hovered: number | null;
  setHovered: (i: number | null) => void;
  drawn: boolean;
}) {
  const c = SIZE / 2;
  const r = c - STROKE / 2 - 14;
  const C = 2 * Math.PI * r;
  const gap = 6;

  let offset = 0;
  const arcs = segs.map((s, i) => {
    const len = (s.pct / 100) * C;
    const dash = Math.max(1, len - gap);
    const isDim = hovered != null && hovered !== i;
    const node = (
      <circle
        key={i}
        cx={c}
        cy={c}
        r={r}
        fill="none"
        stroke={s.color}
        strokeWidth={hovered === i ? STROKE + 7 : STROKE}
        strokeLinecap="round"
        strokeDasharray={drawn ? `${dash} ${C - dash}` : `0.5 ${C}`}
        strokeDashoffset={-offset}
        opacity={isDim ? 0.18 : 1}
        onMouseEnter={() => setHovered(i)}
        onMouseLeave={() => setHovered(null)}
        style={{
          transition: `stroke-dasharray 1.1s cubic-bezier(0.16,1,0.3,1) ${i * 110}ms, stroke-width .25s ease, opacity .25s ease`,
          filter: hovered === i ? `drop-shadow(0 0 14px ${s.color})` : `drop-shadow(0 0 7px ${s.color}66)`,
          cursor: "pointer",
        }}
      />
    );
    offset += len;
    return node;
  });

  const active = hovered != null ? segs[hovered] : null;

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      preserveAspectRatio="xMidYMid meet"
      className="tok-donut aspect-square w-full max-w-[460px]"
    >
      <defs>
        <radialGradient id="tok-center-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(74,222,128,0.14)" />
          <stop offset="70%" stopColor="rgba(74,222,128,0.03)" />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>

      {/* outer decorative tick ring */}
      <g className="tok-tick-ring">
        {Array.from({ length: 60 }, (_, i) => {
          const angle = (i / 60) * Math.PI * 2;
          const r1 = c - 3;
          const r2 = i % 5 === 0 ? c - 10 : c - 7;
          const round = (v: number) => Number(v.toFixed(2));
          return (
            <line
              key={i}
              x1={round(c + Math.cos(angle) * r1)}
              y1={round(c + Math.sin(angle) * r1)}
              x2={round(c + Math.cos(angle) * r2)}
              y2={round(c + Math.sin(angle) * r2)}
              stroke={i % 5 === 0 ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.09)"}
              strokeWidth={1}
            />
          );
        })}
      </g>

      <circle cx={c} cy={c} r={r - STROKE / 2 - 4} fill="url(#tok-center-glow)" />
      <circle cx={c} cy={c} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={STROKE} />
      <g transform={`rotate(-90 ${c} ${c})`}>{arcs}</g>

      <text
        x={c}
        y={c - 16}
        textAnchor="middle"
        fill={active ? active.color : "#8B94A5"}
        style={{
          fontSize: 11,
          letterSpacing: 2,
          textTransform: "uppercase",
          fontWeight: 700,
          fontFamily: "var(--font-heading)",
          transition: "fill .25s ease",
        }}
      >
        {active ? active.name : "Total supply"}
      </text>
      <text
        x={c}
        y={c + 22}
        textAnchor="middle"
        fill="#fff"
        style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.02em", fontFamily: "var(--font-heading)" }}
      >
        {active ? `${active.pct}%` : "10B"}
      </text>
      <text
        x={c}
        y={c + 44}
        textAnchor="middle"
        fill="#6C7686"
        style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: 1 }}
      >
        {active ? `${(active.pct / 10).toFixed(1)}B $PEPER` : "FIXED · NO MINT"}
      </text>
    </svg>
  );
}

export function TokenomicsDonut({ allocations }: { allocations: Allocation[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [drawn, setDrawn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12">
      <div className="flex items-center justify-center">
        <Donut segs={allocations} hovered={hovered} setHovered={setHovered} drawn={drawn} />
      </div>

      <div className="flex flex-col gap-2">
        {allocations.map((s, i) => (
          <div
            key={s.name}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            className={`tok-legend-row ${hovered === i ? "is-hovered" : ""} ${
              hovered != null && hovered !== i ? "is-dim" : ""
            }`}
            style={{ "--seg": s.color } as React.CSSProperties}
          >
            <div className="tok-legend-top">
              <span className="tok-legend-dot" />
              <strong>{s.name}</strong>
              <em>{s.pct}%</em>
            </div>
            <span className="tok-legend-track">
              <span style={{ width: drawn ? `${s.pct * 2.5}%` : "0%", transitionDelay: `${i * 110}ms` }} />
            </span>
            {s.desc ? <p>{s.desc}</p> : null}
          </div>
        ))}
      </div>
    </div>
  );
}
