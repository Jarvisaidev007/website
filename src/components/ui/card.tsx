import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  className?: string;
  children: ReactNode;
  hover?: boolean;
  gradientBorder?: boolean;
}

export function GlassCard({
  className,
  children,
  hover = false,
  gradientBorder = false,
}: GlassCardProps) {
  if (gradientBorder) {
    return (
      <div
        className={cn(
          "gradient-border",
          hover && "card-hover",
          className,
        )}
      >
        <div className="relative z-10 h-full rounded-[inherit] bg-panel p-px">
          <div className="h-full rounded-[inherit] bg-panel">
            {children}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "glass rounded-2xl border border-line",
        hover && "card-hover",
        className,
      )}
    >
      {children}
    </div>
  );
}
