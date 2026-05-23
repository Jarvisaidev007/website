import { cn } from "@/lib/utils";

interface SectionTitleProps {
  badge?: string;
  title: string;
  subtitle?: string;
  className?: string;
}

export function SectionTitle({
  badge,
  title,
  subtitle,
  className,
}: SectionTitleProps) {
  return (
    <div className={cn("mx-auto flex max-w-3xl flex-col items-center gap-5 text-center", className)}>
      {badge && (
        <span className="inline-flex rounded-full border border-pepe/30 bg-pepe/10 px-4 py-2 font-grotesk text-xs font-black uppercase tracking-[0.22em] text-pepe">
          {badge}
        </span>
      )}
      <h2 className="font-grotesk text-4xl font-black leading-[1.05] tracking-[-0.04em] text-white sm:text-5xl lg:text-6xl">
        {title}
      </h2>
      {subtitle && (
        <p className="max-w-2xl text-base leading-8 text-slate-400 sm:text-lg">
          {subtitle}
        </p>
      )}
    </div>
  );
}
