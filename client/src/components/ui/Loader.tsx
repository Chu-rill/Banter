"use client";

import React from "react";
import { cn } from "@/lib/utils";

type LoaderProps = {
  /** Box size in px; the meter scales to fit. Default 80. */
  size?: number;
  /** Bar colour. Default: the ring token (ink by day, periwinkle at night). */
  color?: string;
  /** Seconds per bounce. Default 0.9. */
  speed?: number;
  /** Announced to screen readers. Pass "" when a visible label says it already. */
  label?: string;
  className?: string;
};

/**
 * The level meter: four bars bouncing like a live mic input, the studio's
 * own way of saying "hold the line". Under reduced motion the bars rest at
 * a fixed meter shape instead of moving.
 */
export default function Loader({
  size = 80,
  color = "hsl(var(--ring))",
  speed = 0.9,
  label = "Loading",
  className,
}: LoaderProps) {
  const bar = Math.max(2, Math.round(size * 0.13));
  const gap = Math.max(1.5, size * 0.09);
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn("level-meter inline-flex shrink-0 items-center justify-center", className)}
      style={
        {
          width: size,
          height: size,
          gap,
          "--meter-color": color,
          "--meter-speed": `${speed}s`,
        } as React.CSSProperties
      }
    >
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="level-meter-bar" style={{ width: bar }} />
      ))}
    </span>
  );
}
