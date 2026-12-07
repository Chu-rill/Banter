// components/chat/ChatSearch.tsx
"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

interface ChatSearchProps {
  searchQuery: string;
  matchCount: number;
  scopeLabel: string;
  onSearchChange: (query: string) => void;
  onClose: () => void;
}

export default function ChatSearch({
  searchQuery,
  matchCount,
  scopeLabel,
  onSearchChange,
  onClose,
}: ChatSearchProps) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  return (
    <div role="search" className="flex items-center gap-2 border-b border-border bg-card px-4 py-2 md:px-6">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          ref={input}
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onClose()}
          placeholder={`Find in ${scopeLabel}`}
          aria-label={`Find in ${scopeLabel}`}
          className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-[15px] placeholder:text-muted-foreground focus:border-ring focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
      </div>
      {searchQuery.trim() && (
        <span className="shrink-0 text-[13px] tabular-nums text-muted-foreground" aria-live="polite">
          {matchCount} {matchCount === 1 ? "match" : "matches"}
        </span>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close search"
        className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
