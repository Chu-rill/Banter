"use client";

import { User } from "@/types";
import { cn } from "@/lib/utils";

interface LinesBoardProps {
  people: User[];
  typingIds: string[];
  meId?: string;
  /** Room rooms list everyone online; a DM shows just the one caller. */
  variant: "room" | "dm";
}

const MAX_LINES = 5;

/**
 * The screener's lines board: who is on the line right now, and who is on
 * air (typing). On-air red is the only red on this strip.
 */
export default function LinesBoard({ people, typingIds, meId, variant }: LinesBoardProps) {
  const others = people.filter((p) => p.id !== meId);
  const onAir = others.filter((p) => typingIds.includes(p.id));
  const onLine = others.filter((p) => !typingIds.includes(p.id) && p.isOnline);
  const lines = [...onAir, ...onLine];
  const shown = lines.slice(0, MAX_LINES);
  const extra = lines.length - shown.length;

  // One quiet announcement for typing; presence changes aren't read out.
  const typingNote =
    onAir.length === 0
      ? ""
      : onAir.length === 1
        ? `${onAir[0].username} is typing`
        : `${onAir.length} people are typing`;

  return (
    <div
      role="group"
      aria-label="Who's on the line"
      className="flex items-center gap-2 overflow-x-auto border-b border-border bg-card px-4 py-2 md:px-6 [scrollbar-width:none] max-sm:[mask-image:linear-gradient(to_right,black_82%,transparent)] max-sm:pr-10"
    >
      <p className="sr-only" aria-live="polite">{typingNote}</p>
      {shown.length === 0 ? (
        <p className="py-1 text-[13px] text-muted-foreground">
          {variant === "dm" ? "Offline right now. They'll see it later." : "Nobody else on the line right now."}
        </p>
      ) : (
        <ul className="flex items-center gap-2">
          {shown.map((p) => {
            const live = typingIds.includes(p.id);
            return (
              <li
                key={p.id}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1 text-[13px] font-bold transition-colors duration-300",
                  live ? "border-on-air text-on-air" : "border-border text-foreground"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2 rounded-full transition-shadow duration-300",
                    live ? "bg-on-air shadow-[0_0_0_3px_hsl(var(--on-air)/0.22)]" : "bg-online"
                  )}
                />
                <span className="max-w-[12ch] truncate">{p.username}</span>
                <span
                  className={cn(
                    "callsign text-[11px] font-extrabold",
                    live ? "text-on-air" : "text-muted-foreground"
                  )}
                >
                  {live ? "On air · typing" : "On the line"}
                </span>
              </li>
            );
          })}
          {extra > 0 && (
            <li className="shrink-0 text-[13px] font-semibold text-muted-foreground">
              +{extra} more on the line
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
