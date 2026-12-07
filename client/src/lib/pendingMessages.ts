import { MessageWithUser, User } from "@/types";

/** How long an own message may stay "sending" before it is marked failed. */
export const SEND_TIMEOUT_MS = 10_000;

export interface OutgoingDraft {
  type: "TEXT" | "MEDIA";
  content?: string;
  mediaUrl?: string;
  mediaType?: "IMAGE" | "VIDEO" | "AUDIO" | "FILE";
}

let tempCounter = 0;

/** A placeholder shown immediately when the user sends. */
export function makePendingMessage(
  draft: OutgoingDraft,
  me: User,
  roomId: string
): MessageWithUser {
  tempCounter += 1;
  return {
    id: `temp-${Date.now()}-${tempCounter}`,
    roomId,
    userId: me.id,
    user: me,
    senderId: me,
    receiverId: me,
    isOwn: true,
    type: draft.type,
    content: draft.content,
    mediaUrl: draft.mediaUrl,
    mediaType: draft.mediaType,
    createdAt: new Date().toISOString(),
    isRead: false,
    delivery: "sending",
  };
}

const sameBody = (a: MessageWithUser, b: MessageWithUser) =>
  (a.content ?? "") === (b.content ?? "") &&
  (a.mediaUrl ?? "") === (b.mediaUrl ?? "");

/**
 * Merge a server-confirmed own message into the list: it replaces the oldest
 * matching placeholder, and is ignored if it is already present (the server
 * echoes own messages on more than one event).
 */
export function confirmOwnMessage(
  list: MessageWithUser[],
  saved: MessageWithUser
): MessageWithUser[] {
  if (list.some((m) => m.id === saved.id)) return list;
  const i = list.findIndex((m) => m.delivery && sameBody(m, saved));
  if (i === -1) return [...list, saved];
  const next = list.slice();
  next[i] = saved;
  return next;
}

/** Mark the oldest in-flight message failed (or a specific one by id). */
export function failPending(
  list: MessageWithUser[],
  id?: string,
  failReason?: string
): MessageWithUser[] {
  const i = id
    ? list.findIndex((m) => m.id === id && m.delivery === "sending")
    : list.findIndex((m) => m.delivery === "sending");
  if (i === -1) return list;
  const next = list.slice();
  next[i] = { ...next[i], delivery: "failed", failReason };
  return next;
}

/** Allowance for the server clock running behind this one. */
const CLOCK_SKEW_MS = 2 * 60_000;

const senderIdOf = (m: MessageWithUser) =>
  (m.senderId && typeof m.senderId === "object" ? m.senderId.id : undefined) ??
  m.user?.id ??
  m.userId;

/**
 * Merge a fresh history fetch with what's on screen. In-flight and failed
 * messages are kept, unless the fetch shows the server saved them after all
 * (a send can time out, or error, after the message was stored): those are
 * dropped so Retry can't post them twice. Returns the ids it resolved.
 */
export function mergeFetched(
  fetched: MessageWithUser[],
  current: MessageWithUser[],
  meId?: string
): { list: MessageWithUser[]; resolved: string[] } {
  const used = new Set<string>();
  const resolved: string[] = [];
  const keep = current.filter((p) => {
    if (!p.delivery) return false;
    const sentAt = new Date(p.createdAt).getTime();
    const match = fetched.find(
      (f) =>
        !used.has(f.id) &&
        senderIdOf(f) === meId &&
        sameBody(f, p) &&
        new Date(f.createdAt).getTime() >= sentAt - CLOCK_SKEW_MS
    );
    if (!match) return true;
    used.add(match.id);
    resolved.push(p.id);
    return false;
  });
  return { list: [...fetched, ...keep], resolved };
}

export function markSending(
  list: MessageWithUser[],
  id: string
): MessageWithUser[] {
  return list.map((m) =>
    m.id === id
      ? { ...m, delivery: "sending", failReason: undefined, createdAt: new Date().toISOString() }
      : m
  );
}
