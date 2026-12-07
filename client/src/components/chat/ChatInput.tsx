// components/chat/ChatInput.tsx
"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { Paperclip, SendHorizontal, Smile } from "lucide-react";
import dynamic from "next/dynamic";
import { Theme } from "emoji-picker-react";
import { useTheme } from "next-themes";
import { debounce, cn } from "@/lib/utils";
import { SendMessage } from "@/types";

// The picker is heavy and only opens on demand: keep it out of the chat chunk.
const EmojiPicker = dynamic(() => import("emoji-picker-react"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[450px] w-[350px] place-items-center rounded-xl border border-border bg-card text-sm text-muted-foreground">
      Loading emoji…
    </div>
  ),
});

interface ChatInputProps {
  conversationName: string;
  onSendMessage: (message: Partial<SendMessage>) => void;
  onStartTyping: () => void;
  onStopTyping: () => void;
  onOpenFileUpload: () => void;
}

const MAX_LENGTH = 2000;
const SHOW_COUNT_FROM = 1800;

const toolButton =
  "grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function ChatInput({
  conversationName,
  onSendMessage,
  onStartTyping,
  onStopTyping,
  onOpenFileUpload,
}: ChatInputProps) {
  const [draft, setDraft] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const emojiBox = useRef<HTMLDivElement>(null);
  const typing = useRef(false);
  // Guards against a fast double Enter sending the same draft twice.
  const lastSent = useRef<{ text: string; at: number } | null>(null);
  const { resolvedTheme } = useTheme();
  // A textarea can't ellipsise its placeholder, so the room name only joins
  // it where there's room to show it whole.
  const [roomy, setRoomy] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setRoomy(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const stopTypingLater = useMemo(
    () =>
      debounce(() => {
        if (typing.current) {
          onStopTyping();
          typing.current = false;
        }
      }, 1500),
    [onStopTyping]
  );

  const fit = () => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  // Close the emoji picker on outside click or Escape.
  useEffect(() => {
    if (!showEmoji) return;
    const onDown = (e: MouseEvent) => {
      if (!emojiBox.current?.contains(e.target as Node)) setShowEmoji(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowEmoji(false);
        field.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [showEmoji]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.trim() && !typing.current) {
      onStartTyping();
      typing.current = true;
    }
    setDraft(value);
    fit();
    stopTypingLater();
  };

  const send = useCallback(() => {
    const text = draft.trim();
    if (!text) return;
    const now = Date.now();
    if (lastSent.current?.text === text && now - lastSent.current.at < 500) return;
    lastSent.current = { text, at: now };
    if (typing.current) {
      onStopTyping();
      typing.current = false;
    }
    onSendMessage({ content: text, type: "TEXT" });
    setDraft("");
    requestAnimationFrame(() => {
      if (field.current) field.current.style.height = "auto";
    });
  }, [draft, onSendMessage, onStopTyping]);

  const remaining = MAX_LENGTH - draft.length;

  return (
    <div className="border-t border-border bg-background px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 md:px-6 md:pb-[max(1.25rem,env(safe-area-inset-bottom))] short:md:pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        aria-label="Send a message"
        className="relative flex items-end gap-2 rounded-2xl border border-input bg-card p-1.5 pl-2 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring"
      >
        <button type="button" onClick={onOpenFileUpload} aria-label="Attach a file" title="Attach a file" className={toolButton}>
          <Paperclip className="size-[18px]" />
        </button>

        <textarea
          ref={field}
          value={draft}
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
          dir="auto"
          maxLength={MAX_LENGTH}
          placeholder={roomy ? `Say something to ${conversationName}…` : "Say something…"}
          enterKeyHint="send"
          aria-label={`Message ${conversationName}`}
          className="max-h-40 min-h-9 min-w-0 flex-1 resize-none bg-transparent px-1 py-[7px] text-base leading-[22px] text-foreground placeholder:text-muted-foreground placeholder-shown:overflow-hidden placeholder-shown:whitespace-nowrap [&::placeholder]:overflow-hidden [&::placeholder]:text-ellipsis [&::placeholder]:whitespace-nowrap focus:outline-none"
        />

        {/* Touch keyboards carry their own emoji; the picker is for mouse and keyboard. */}
        <div ref={emojiBox} className="relative [@media(pointer:coarse)]:hidden">
          <button
            type="button"
            onClick={() => setShowEmoji((v) => !v)}
            aria-label="Insert emoji"
            aria-expanded={showEmoji}
            title="Emoji"
            className={cn(toolButton, showEmoji && "bg-accent text-foreground")}
          >
            <Smile className="size-[18px]" />
          </button>
          {showEmoji && (
            <div className="absolute bottom-full right-0 z-40 mb-2">
              <EmojiPicker
                onEmojiClick={({ emoji }) => {
                  setDraft((prev) => prev + emoji);
                  setShowEmoji(false);
                  field.current?.focus();
                }}
                theme={resolvedTheme === "dark" ? Theme.DARK : Theme.LIGHT}
                lazyLoadEmojis
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label="Send"
          className="callsign grid h-9 min-w-9 shrink-0 place-items-center rounded-xl bg-primary px-2.5 text-sm sm:px-4 font-extrabold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SendHorizontal className="size-[18px] sm:hidden" aria-hidden="true" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
      {draft.length >= SHOW_COUNT_FROM && (
        <p
          className={cn(
            "mt-1 text-right text-xs tabular-nums",
            remaining <= 50 ? "font-bold text-on-air" : "text-muted-foreground"
          )}
          aria-live="polite"
        >
          {remaining} characters left
        </p>
      )}
    </div>
  );
}
