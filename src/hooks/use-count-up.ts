"use client";

import { useEffect, useRef, useState } from "react";

interface Options {
  durationMs?: number;
  // Start immediately instead of waiting for the element to enter the viewport.
  immediate?: boolean;
}

// Animates a number from 0 to `target` once, triggered when the returned ref
// scrolls into view (or immediately when `immediate` is set). Respects
// prefers-reduced-motion by snapping straight to the target.
export function useCountUp<T extends HTMLElement = HTMLDivElement>(
  target: number,
  { durationMs = 1500, immediate = false }: Options = {},
) {
  const ref = useRef<T>(null);
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const run = () => {
      if (started.current) return;
      started.current = true;
      if (reduced) {
        setValue(target);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
        else setValue(target);
      };
      requestAnimationFrame(tick);
    };

    if (immediate || !ref.current) {
      run();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, durationMs, immediate]);

  return { ref, value };
}
