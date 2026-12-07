// components/chat/ChatMessages.tsx
"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import ChatMessageItem, { senderOf } from "./ChatMessageItem";
import { MessageWithUser } from "@/types";
import { dayLabel, isSameDay } from "@/lib/utils";

interface ChatMessagesProps {
  messages: MessageWithUser[];
  isLoading: boolean;
  loadError: boolean;
  onReload: () => void;
  onRetry: (id: string) => void;
  searchQuery: string;
  meId?: string;
  conversationName: string;
  isDM: boolean;
}

const GROUP_WINDOW_MS = 5 * 60 * 1000;
const NEAR_BOTTOM_PX = 120;

const senderIdOf = (m: MessageWithUser) => senderOf(m)?.id ?? m.userId;

/** Every id a message might carry for its sender: room messages use
 *  `user`/`userId`, DMs use `senderId` as an object or a bare id. */
const senderIdsOf = (m: MessageWithUser) => {
  const raw = m.senderId as unknown;
  return [
    typeof raw === "string" ? raw : (raw as { id?: string } | undefined)?.id,
    m.user?.id,
    m.userId,
  ].filter(Boolean);
};

export function filterMessages(messages: MessageWithUser[], query: string) {
  const q = query.trim().toLowerCase();
  return messages
    .filter((m) => !q || (m.type !== "SYSTEM" && (m.content || "").toLowerCase().includes(q)))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

/** Day separator on the VU-tick rule. */
function DayRule({ date }: { date: string }) {
  return (
    <div role="separator" className="my-4 flex items-center gap-3" aria-label={dayLabel(date)}>
      <span aria-hidden="true" className="h-2 flex-1 bg-[repeating-linear-gradient(90deg,hsl(var(--border))_0_1px,transparent_1px_6px)]" />
      <span className="callsign text-[12px] font-extrabold text-muted-foreground">{dayLabel(date)}</span>
      <span aria-hidden="true" className="h-2 flex-1 bg-[repeating-linear-gradient(90deg,hsl(var(--border))_0_1px,transparent_1px_6px)]" />
    </div>
  );
}

export default function ChatMessages({
  messages,
  isLoading,
  loadError,
  onReload,
  onRetry,
  searchQuery,
  meId,
  conversationName,
  isDM,
}: ChatMessagesProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const settled = useRef(false);
  const seenCount = useRef(0);
  const [unseen, setUnseen] = useState(0);

  const list = filterMessages(messages, searchQuery);
  const isOwn = (m: MessageWithUser) =>
    !!m.delivery || !!m.isOwn || (!!meId && senderIdsOf(m).includes(meId));

  const nearBottom = () => {
    const el = scroller.current;
    return !el || el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX;
  };
  const toBottom = (smooth: boolean) => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  };

  // Photos and videos have no size until they load, so they grow the list
  // after we've scrolled. If you were at the bottom, stay there.
  const pinned = useRef(true);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onScroll = () => {
      pinned.current = nearBottom();
    };
    const onMediaSized = () => {
      if (pinned.current) toBottom(false);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    // load/loadedmetadata don't bubble; listen in the capture phase.
    el.addEventListener("load", onMediaSized, true);
    el.addEventListener("loadedmetadata", onMediaSized, true);
    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("load", onMediaSized, true);
      el.removeEventListener("loadedmetadata", onMediaSized, true);
    };
  }, [isLoading]);

  // First paint after loading: jump straight to the newest message.
  useLayoutEffect(() => {
    if (isLoading) {
      settled.current = false;
      return;
    }
    if (!settled.current) {
      toBottom(false);
      settled.current = true;
      seenCount.current = messages.length;
    }
  }, [isLoading, messages.length]);

  // New messages: follow along if you're at the bottom or you sent it;
  // otherwise keep your place and count what's waiting below.
  useEffect(() => {
    if (!settled.current || searchQuery) return;
    const added = messages.length - seenCount.current;
    if (added <= 0) {
      seenCount.current = messages.length;
      return;
    }
    const last = messages[messages.length - 1];
    if (nearBottom() || (last && isOwn(last))) {
      toBottom(true);
      setUnseen(0);
    } else {
      setUnseen((n) => n + added);
    }
    seenCount.current = messages.length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length, searchQuery]);

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col justify-end gap-3 px-4 py-6 md:px-6" aria-busy="true" aria-label="Loading messages">
        {[56, 72, 40].map((w, i) => (
          <div key={i} className={i === 1 ? "flex justify-end" : "flex gap-2.5"}>
            {i !== 1 && <div className="size-9 rounded-full bg-muted" />}
            <div className="h-10 rounded-2xl bg-muted" style={{ width: `${w * 4}px` }} />
          </div>
        ))}
      </div>
    );
  }

  if (loadError && messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="max-w-xs text-center" role="alert">
          <p className="callsign text-xl font-black">Can&apos;t reach the studio</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Messages didn&apos;t load. Check your connection, then try again.
          </p>
          <button
            type="button"
            onClick={onReload}
            className="callsign mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-extrabold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scroller}
        onScroll={() => nearBottom() && unseen && setUnseen(0)}
        className="flex h-full flex-col overflow-y-auto px-4 pb-4 pt-2 scrollbar-thin touch-pan-y md:px-6"
      >
        {messages.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <div className="max-w-xs text-center">
              <p className="callsign text-2xl font-black leading-tight">
                {isDM ? `Say hi to ${conversationName}` : `Be first on air in ${conversationName}`}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {isDM ? "Your first message starts the conversation." : "Nobody's said anything yet. Get it going."}
              </p>
            </div>
          </div>
        ) : list.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No messages match “{searchQuery.trim()}”.
          </p>
        ) : (
          <div className="mt-auto" role="log" aria-live="polite" aria-relevant="additions" aria-label={`Messages in ${conversationName}`}>
            {list.map((m, i) => {
              const prev = list[i - 1];
              const next = list[i + 1];
              const newDay = !prev || !isSameDay(prev.createdAt, m.createdAt);
              const continues = (a?: MessageWithUser, b?: MessageWithUser) =>
                !!a && !!b && a.type !== "SYSTEM" && b.type !== "SYSTEM" &&
                senderIdOf(a) === senderIdOf(b) && isSameDay(a.createdAt, b.createdAt) &&
                Math.abs(new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) < GROUP_WINDOW_MS;
              const own = isOwn(m);
              return (
                <Fragment key={m.id}>
                  {newDay && <DayRule date={m.createdAt} />}
                  <ChatMessageItem
                    message={m}
                    isOwn={own}
                    showHeader={newDay || !continues(prev, m)}
                    showStatus={own && !continues(m, next)}
                    highlight={searchQuery}
                    onRetry={onRetry}
                  />
                </Fragment>
              );
            })}
          </div>
        )}
      </div>

      {unseen > 0 && (
        <button
          type="button"
          onClick={() => {
            toBottom(true);
            setUnseen(0);
          }}
          className="callsign absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-on-air px-3.5 py-1.5 text-[12px] font-extrabold text-on-air-foreground shadow-[0_8px_20px_-8px_hsl(var(--on-air)/0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ArrowDown className="size-3.5" aria-hidden="true" />
          {unseen} new {unseen === 1 ? "message" : "messages"}
        </button>
      )}
    </div>
  );
}
