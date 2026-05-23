import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROADMAP_PHASES } from "@/lib/constants";
import { SectionTitle } from "@/components/ui/section-title";

const PHASE_CONFIG = {
  launch: {
    name: "LAUNCH",
    color: "#4CAF50",
    twBorder: "border-pepe",
    twText: "text-pepe",
  },
  grow: {
    name: "GROW",
    color: "#7C3AED",
    twBorder: "border-cosmic",
    twText: "text-cosmic",
  },
  build: {
    name: "BUILD",
    color: "#00E5FF",
    twBorder: "border-cyan",
    twText: "text-cyan",
  },
  moon: {
    name: "MOON",
    color: "#FFD54F",
    twBorder: "border-doge",
    twText: "text-doge",
  },
} as const;

export function RoadmapSection() {
  return (
    <section id="roadmap" className="bg-night px-5 py-28 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionTitle
          badge="ROADMAP"
          title="The Journey to the Moon"
          subtitle="From launch to the moon, every phase is a milestone"
        />

        <div className="mt-16 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {ROADMAP_PHASES.map((phase, i) => {
            const config =
              PHASE_CONFIG[phase.key as keyof typeof PHASE_CONFIG];
            const isCompleted = phase.status === "completed";
            const isActive = phase.status === "active";

            return (
              <div key={phase.key} className="relative">
                <div
                  className={cn(
                    "relative flex min-h-[320px] flex-col overflow-hidden rounded-[2rem] border bg-white/[0.04] p-6 transition hover:-translate-y-1",
                    isActive
                      ? `${config.twBorder} shadow-[0_0_35px_rgba(124,58,237,0.18)]`
                      : "border-white/10",
                  )}
                >
                  <div
                    className="absolute inset-x-0 top-0 h-1.5"
                    style={{ backgroundColor: config.color }}
                  />

                  {isActive && (
                    <span className="absolute right-5 top-5 rounded-full bg-cosmic/20 px-3 py-1 font-grotesk text-[10px] font-black uppercase tracking-[0.18em] text-cosmic-light">
                      We are here
                    </span>
                  )}

                  <div className="mb-7 mt-4 flex items-center gap-4">
                    <span
                      className="flex h-14 w-14 items-center justify-center rounded-2xl font-grotesk text-xl font-black text-night"
                      style={{ backgroundColor: config.color }}
                    >
                      {phase.phase}
                    </span>
                    <div>
                      <p className="text-sm text-slate-500">Phase {phase.phase}</p>
                      <p
                        className={cn(
                          "font-grotesk text-2xl font-black",
                          config.twText,
                        )}
                      >
                        {config.name}
                      </p>
                    </div>
                  </div>

                  <ul className="flex flex-col gap-3">
                    {phase.items.map((item) => (
                      <li key={item} className="flex items-center gap-3">
                        {isCompleted ? (
                          <Check className="h-5 w-5 shrink-0 text-pepe" />
                        ) : (
                          <Circle
                            className={cn(
                              "h-5 w-5 shrink-0",
                              isActive ? "text-cosmic" : "text-slate-600",
                            )}
                          />
                        )}
                        <span
                          className={cn(
                            "text-base",
                            isCompleted ? "text-white" : "text-slate-500",
                          )}
                        >
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: isCompleted
                            ? "100%"
                            : isActive
                              ? "35%"
                              : "0%",
                          backgroundColor: config.color,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {i < ROADMAP_PHASES.length - 1 && (
                  <div className="absolute -right-3 top-1/2 hidden h-px w-6 bg-white/20 xl:block" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
