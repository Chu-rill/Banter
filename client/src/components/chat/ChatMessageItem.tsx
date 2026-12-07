// components/chat/ChatMessageItem.tsx
"use client";

import { FileText, Download, LogIn, LogOut, UserMinus, Info } from "lucide-react";
import { MessageWithUser } from "@/types";
import { cn, formatClock, formatFullTime } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";

interface ChatMessageItemProps {
  message: MessageWithUser;
  isOwn: boolean;
  /** First message of a run from one sender: shows avatar, name and time. */
  showHeader: boolean;
  /** Last own message of a run: shows the sent mark. */
  showStatus: boolean;
  highlight?: string;
  onRetry?: (id: string) => void;
}

export const senderOf = (m: MessageWithUser) =>
  m.senderId && typeof m.senderId === "object" ? m.senderId : m.user;

function Highlighted({ text, query }: { text: string; query?: string }) {
  const q = query?.trim();
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="rounded-sm bg-signal px-0.5 text-signal-foreground">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function fileNameOf(url?: string) {
  if (!url) return "File";
  try {
    const last = decodeURIComponent(new URL(url).pathname.split("/").pop() || "");
    return last || "File";
  } catch {
    return url.split("/").pop() || "File";
  }
}

/** The delivery mark: hollow sending, filled sent, struck failed. */
function DeliveryMark({ state }: { state: "sending" | "sent" | "failed" }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-block size-2.5 shrink-0 rounded-full border-2",
        state === "sending" && "border-muted-foreground",
        state === "sent" && "border-primary bg-primary dark:border-foreground dark:bg-foreground",
        state === "failed" &&
          "border-on-air after:absolute after:left-1/2 after:top-1/2 after:h-[2px] after:w-3 after:-translate-x-1/2 after:-translate-y-1/2 after:-rotate-45 after:bg-on-air"
      )}
    />
  );
}

export default function ChatMessageItem({
  message,
  isOwn,
  showHeader,
  showStatus,
  highlight,
  onRetry,
}: ChatMessageItemProps) {
  const sender = senderOf(message);

  if (message.type === "SYSTEM") {
    if (!message.content) return null;
    let text = message.content;
    if (isOwn && text.includes("joined the room")) text = "You joined the room";
    else if (isOwn && text.includes("left the room")) text = "You left the room";
    // A notice from the room itself, not a person: centred between hairlines,
    // with an icon for what happened, so it never reads as someone's message.
    const Icon = text.includes("joined")
      ? LogIn
      : text.includes("removed")
        ? UserMinus
        : text.includes("left")
          ? LogOut
          : Info;
    return (
      <div role="note" className="my-3 flex items-center gap-3">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        <p className="flex min-w-0 max-w-[85%] items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs text-muted-foreground">
          <Icon className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="min-w-0 truncate">
            <span className="font-semibold text-foreground">{text}</span>
            <span aria-hidden="true"> · </span>
            <time dateTime={message.createdAt} className="tabular-nums">{formatClock(message.createdAt)}</time>
          </span>
        </p>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>
    );
  }

  const isMedia = message.type === "MEDIA";
  const time = (
    <time
      dateTime={message.createdAt}
      title={formatFullTime(message.createdAt)}
      className="tabular-nums"
    >
      {formatClock(message.createdAt)}
    </time>
  );

  const body = (
    <>
      {message.type === "TEXT" && (
        <p dir="auto" className="whitespace-pre-wrap [overflow-wrap:anywhere]">
          <Highlighted text={message.content || ""} query={highlight} />
        </p>
      )}
      {isMedia && message.mediaType === "IMAGE" && (
        <a
          href={message.mediaUrl}
          target="_blank"
          rel="noreferrer"
          className="block overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <img
            src={message.mediaUrl}
            alt={`Photo from ${isOwn ? "you" : sender?.username ?? "someone"}`}
            className="max-h-72 min-h-24 w-auto min-w-24 max-w-[min(280px,70vw)] bg-muted object-cover"
            loading="lazy"
            decoding="async"
          />
        </a>
      )}
      {isMedia && message.mediaType === "VIDEO" && (
        <video src={message.mediaUrl} controls preload="metadata" className="max-w-[min(320px,70vw)] rounded-xl" />
      )}
      {isMedia && message.mediaType === "AUDIO" && (
        <audio src={message.mediaUrl} controls preload="metadata" className="max-w-[min(280px,70vw)]" />
      )}
      {isMedia && (message.mediaType === "FILE" || !message.mediaType) && (
        <a
          href={message.mediaUrl}
          target="_blank"
          rel="noreferrer"
          download
          className="flex min-w-56 max-w-[min(320px,70vw)] items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5 text-card-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FileText className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">
            {fileNameOf(message.mediaUrl)}
          </span>
          <Download className="size-4 shrink-0 text-muted-foreground" aria-label="Download" />
        </a>
      )}
      {isMedia && message.content && (
        <p dir="auto" className="mt-1.5 whitespace-pre-wrap [overflow-wrap:anywhere]">{message.content}</p>
      )}
    </>
  );

  if (isOwn) {
    const state = message.delivery ?? "sent";
    return (
      <div className={cn("flex flex-col items-end", showHeader ? "mt-3" : "mt-1")}>
        <div
          title={formatFullTime(message.createdAt)}
          className={cn(
            "max-w-[min(560px,82%)] text-[15px] leading-[1.45]",
            !isMedia && "rounded-2xl bg-message-bubble-own px-3.5 py-2 text-message-bubble-own-foreground",
            message.delivery === "sending" && "opacity-80",
            message.delivery === "failed" && "ring-2 ring-on-air ring-offset-2 ring-offset-background"
          )}
        >
          {body}
        </div>
        {(showStatus || message.delivery) && (
          <div
            className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"
            aria-live={message.delivery ? "polite" : undefined}
          >
            <DeliveryMark state={state} />
            {state === "sending" && <span>Sending…</span>}
            {state === "sent" && <span>Sent {time}</span>}
            {state === "failed" && (
              <>
                <span className="font-bold text-on-air">
                  Not sent{message.failReason ? ` · ${message.failReason}` : ""}
                </span>
                {/* A refusal (failReason) won't change on retry. */}
                {!message.failReason && <span aria-hidden="true">·</span>}
                {!message.failReason && <button
                  type="button"
                  onClick={() => onRetry?.(message.id)}
                  className="font-bold text-foreground underline underline-offset-2 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  Retry
                </button>}
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn("flex gap-2.5", showHeader ? "mt-3" : "mt-1")}>
      <div className="w-9 shrink-0">
        {showHeader && (
          <Avatar name={sender?.username} src={sender?.avatar} seed={sender?.id} size="sm" className="size-9" />
        )}
      </div>
      <div className="min-w-0 max-w-[min(560px,82%)]">
        {showHeader && (
          <p className="mb-1 flex min-w-0 items-baseline gap-1.5 text-[13px]">
            <bdi className="min-w-0 truncate font-bold text-foreground">{sender?.username}</bdi>
            <span className="shrink-0 text-muted-foreground">{time}</span>
          </p>
        )}
        <div
          title={showHeader ? undefined : formatFullTime(message.createdAt)}
          className={cn(
            "text-[15px] leading-[1.45]",
            !isMedia &&
              "w-fit rounded-2xl border border-border bg-message-bubble px-3.5 py-2 text-foreground"
          )}
        >
          {body}
        </div>
      </div>
    </div>
  );
}
