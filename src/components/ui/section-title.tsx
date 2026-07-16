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
        <span className="block font-grotesk text-xs font-bold uppercase tracking-[0.22em] text-pepe">
          {badge}
        </span>
      )}
      <h2 className="font-grotesk text-3xl font-bold leading-[1.1] tracking-[-0.02em] text-white sm:text-[2.75rem]">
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
