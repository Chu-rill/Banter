"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Fallback tiles in the world's light inks, all carrying dark ink text
// (contrast > 7:1). On-air red is reserved for live states, never avatars.
const TILES = [
  "bg-[#BFE3F5] text-[#14163A]",
  "bg-[#C9D4FF] text-[#14163A]",
  "bg-[#D9DCEB] text-[#14163A]",
  "bg-[#E3D2FF] text-[#14163A]",
  "bg-white text-[#14163A] ring-1 ring-inset ring-black/10",
];

function hash(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** First character of a word, by grapheme (keeps emoji and accents whole). */
const firstChar = (word: string) => {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return seg.segment(word)[Symbol.iterator]().next().value?.segment ?? "";
  }
  return Array.from(word)[0] ?? "";
};

export function initialsOf(name?: string) {
  const parts = (name || "").trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const letters =
    parts.length > 1
      ? firstChar(parts[0]) + firstChar(parts[1])
      : firstChar(parts[0]) + firstChar(parts[0].slice(firstChar(parts[0]).length));
  return letters.toLocaleUpperCase();
}

const SIZES = {
  xs: "w-6 h-6 text-[10px]",
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-11 h-11 text-sm",
  xl: "w-20 h-20 text-2xl",
} as const;

interface AvatarProps {
  name?: string;
  src?: string | null;
  /** Rooms are rounded squares, people are circles. */
  shape?: "room" | "person";
  size?: keyof typeof SIZES;
  className?: string;
  /** Stable key for the tile colour (an id); defaults to the name. */
  seed?: string;
}

export function Avatar({
  name,
  src,
  shape = "person",
  size = "md",
  className,
  seed,
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const radius = shape === "room" ? "rounded-xl" : "rounded-full";

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        className={cn(SIZES[size], radius, "object-cover shrink-0", className)}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        SIZES[size],
        radius,
        "callsign font-extrabold grid place-items-center shrink-0 select-none",
        TILES[hash(seed || name || "?") % TILES.length],
        className
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
