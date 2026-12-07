"use client";

import { cn } from "@/lib/utils";

interface OnAirLampProps {
  connected: boolean;
  className?: string;
}

/** The connection lamp: lit ON AIR when the socket is up, dim when it's not. */
export default function OnAirLamp({ connected, className }: OnAirLampProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "callsign inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-extrabold leading-none",
        connected
          ? "bg-on-air text-on-air-foreground"
          : "border border-rail-muted/50 text-rail-muted",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-2 rounded-full",
          connected
            ? "bg-on-air-foreground shadow-[0_0_0_3px_rgb(255_255_255/0.3)]"
            : "bg-rail-muted/60"
        )}
      />
      {connected ? "On air" : "Off air · reconnecting"}
    </span>
  );
}
