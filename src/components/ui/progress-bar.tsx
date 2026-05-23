import { cn } from "@/lib/utils";

interface PresaleProgressProps {
  raised: number;
  target: number;
  className?: string;
}

function fmt(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

export function PresaleProgress({ raised, target, className }: PresaleProgressProps) {
  const pct = Math.min(100, target > 0 ? (raised / target) * 100 : 0);

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-mono text-sm text-white">
          {fmt(raised)} <span className="text-muted">/ {fmt(target)}</span>
        </span>
        <span className="font-mono text-sm font-bold text-pepe">
          {pct.toFixed(1)}%
        </span>
      </div>
      <div
        className="h-3 w-full overflow-hidden rounded-full"
        style={{ background: "rgba(255,255,255,0.06)" }}
      >
        <div
          className="progress-bar h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
