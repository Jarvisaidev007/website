"use client";

import NumberFlow, { type Format } from "@number-flow/react";
import { useEffect, useRef, useState } from "react";

const TIMING = { duration: 1400, easing: "cubic-bezier(0.16, 1, 0.3, 1)" } as const;

/** Animates from 0 to `value` with a rolling-digits effect once scrolled into view. */
export function CountUpFlow({
  value,
  prefix,
  suffix,
  format,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  format?: Format;
  className?: string;
}) {
  const [current, setCurrent] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setCurrent(value);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref} className={className}>
      <NumberFlow
        value={current}
        prefix={prefix}
        suffix={suffix}
        format={format}
        locales="en-US"
        transformTiming={TIMING}
        spinTiming={TIMING}
        opacityTiming={{ duration: 400, easing: "ease-out" }}
      />
    </span>
  );
}
