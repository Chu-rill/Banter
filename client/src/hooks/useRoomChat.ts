"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { socketService } from "@/lib/socket";
import { MessageWithUser, TypingUser } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { useSocketStatus } from "./useSocketStatus";
import {
  OutgoingDraft,
  SEND_TIMEOUT_MS,
  confirmOwnMessage,
  failPending,
  makePendingMessage,
  markSending,
  mergeFetched,
} from "@/lib/pendingMessages";

const getRoomSocket = () => socketService.getRoomMessageSocket();
const LOAD_TIMEOUT_MS = 10_000;
const TYPING_EXPIRY_MS = 6_000;

function playNotification() {
  try {
    new Audio("/sounds/notification.mp3").play().catch(() => {});
  } catch {
    /* audio unavailable */
  }
}

export function useChat(roomId: string) {
  const { user } = useAuth();
  const { socket, connected } = useSocketStatus(getRoomSocket);
  const [messages, setMessages] = useState<MessageWithUser[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const timers = useRef(new Map<string, number>());
  const typingTimers = useRef(new Map<string, number>());
  const meRef = useRef(user);
  meRef.current = user;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  // Sends made while off air wait here and go out on reconnect.
  const queued = useRef<MessageWithUser[]>([]);
  const flushRef = useRef<() => void>(() => {});

  const clearTimer = useCallback((id: string) => {
    const t = timers.current.get(id);
    if (t) window.clearTimeout(t);
    timers.current.delete(id);
  }, []);

  const markRead = useCallback(
    (lastMessageId?: string) => {
      if (!roomId || !lastMessageId || lastMessageId.startsWith("temp-")) return;
      getRoomSocket()?.emit("mark-messages-read", { roomId, lastMessageId });
    },
    [roomId]
  );

  const requestMessages = useCallback(() => {
    const s = getRoomSocket();
    if (!s || !roomId) return;
    setLoadError(false);
    setIsLoading(true);
    s.emit("get-messages", { roomId });
    window.setTimeout(() => {
      setIsLoading((loading) => {
        if (loading) setLoadError(true);
        return false;
      });
    }, LOAD_TIMEOUT_MS);
  }, [roomId]);

  useEffect(() => {
    if (!socket || !roomId) return;
    setMessages([]);
    setTypingUsers([]);
    setIsLoading(true);
    setLoadError(false);

    socket.emit("join-room", { roomId });
    socket.emit("get-messages", { roomId });

    const loadTimer = window.setTimeout(() => {
      setIsLoading((loading) => {
        if (loading) setLoadError(true);
        return false;
      });
    }, LOAD_TIMEOUT_MS);

    const inRoom = (id?: string) => !id || id === roomId;
    const append = (m?: MessageWithUser) => {
      if (m && inRoom(m.roomId)) setMessages((prev) => [...prev, m]);
    };

    const onMessages = (data: { roomId: string; messages: MessageWithUser[] }) => {
      if (data.roomId && data.roomId !== roomId) return;
      window.clearTimeout(loadTimer);
      setMessages((prev) => {
        // Keep in-flight and failed messages, minus any the server saved.
        const { list, resolved } = mergeFetched(data.messages, prev, meRef.current?.id);
        resolved.forEach(clearTimer);
        return list;
      });
      setIsLoading(false);
      setLoadError(false);
      // The server sends history newest-first, so the last item is the
      // oldest. Mark up to the newest, whatever order it arrives in.
      const newest = data.messages.reduce<MessageWithUser | undefined>(
        (best, m) =>
          !best || new Date(m.createdAt).getTime() > new Date(best.createdAt).getTime() ? m : best,
        undefined
      );
      markRead(newest?.id);
    };

    // The server reports fetch failures on its generic "error" event.
    const onServerError = (err: { message?: string }) => {
      const text = err?.message ?? "";
      if (!/fetch messages|room not found/i.test(text)) return;
      window.clearTimeout(loadTimer);
      setIsLoading((loading) => {
        if (loading) setLoadError(true);
        return false;
      });
    };

    const onOwnConfirmed = (saved: MessageWithUser) => {
      if (!inRoom(saved.roomId)) return;
      setMessages((prev) => {
        const pending = prev.find(
          (m) =>
            m.delivery &&
            (m.content ?? "") === (saved.content ?? "") &&
            (m.mediaUrl ?? "") === (saved.mediaUrl ?? "")
        );
        if (pending) clearTimer(pending.id);
        return confirmOwnMessage(prev, saved);
      });
    };

    const onNewMessage = (msg: MessageWithUser) => {
      if (!inRoom(msg.roomId)) return;
      const me = meRef.current;
      if (me && (msg.userId === me.id || msg.user?.id === me.id)) {
        onOwnConfirmed(msg);
        return;
      }
      setMessages((prev) =>
        prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
      );
      setTypingUsers((prev) => prev.filter((u) => u.userId !== msg.userId));
      markRead(msg.id);
      playNotification();
    };

    const onSendError = (err: { receiverId?: string; error?: string; message?: string }) => {
      if (err?.receiverId && err.receiverId !== roomId) return;
      if (err?.error === "not_connected") {
        // The server stored the message but this socket wasn't in the room.
        // Rejoin and refetch: the fetch confirms the message instead of
        // leaving it to a Retry that would post it twice.
        socket.emit("join-room", { roomId });
        socket.emit("get-messages", { roomId });
        return;
      }
      const reason = /cannot send/i.test(err?.message ?? "")
        ? "You can't post in this room"
        : undefined;
      setMessages((prev) => failPending(prev, undefined, reason));
    };

    const stopTypingFor = (userId: string) => {
      const t = typingTimers.current.get(userId);
      if (t) window.clearTimeout(t);
      typingTimers.current.delete(userId);
      setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
    };

    const onTyping = (t: TypingUser) => {
      if (!inRoom(t.roomId) || t.userId === meRef.current?.id) return;
      setTypingUsers((prev) =>
        prev.some((u) => u.userId === t.userId) ? prev : [...prev, t]
      );
      const old = typingTimers.current.get(t.userId);
      if (old) window.clearTimeout(old);
      // The server has no typing timeout, so expire stale indicators here.
      typingTimers.current.set(
        t.userId,
        window.setTimeout(() => stopTypingFor(t.userId), TYPING_EXPIRY_MS)
      );
    };

    const onStoppedTyping = (data: { userId: string; roomId?: string } | string) => {
      const userId = typeof data === "string" ? data : data.userId;
      if (typeof data !== "string" && !inRoom(data.roomId)) return;
      stopTypingFor(userId);
    };

    const onSystem = (payload: { message?: MessageWithUser }) => append(payload?.message);
    const onApproved = ({ roomId: approved }: { roomId: string }) =>
      socket.emit("join-room", { roomId: approved });
    // A reconnect is a new socket the server has never seen in this room:
    // rejoin, fetch what was missed, then send anything held while off air.
    const onReconnect = () => {
      socket.emit("join-room", { roomId });
      socket.emit("get-messages", { roomId });
      flushRef.current();
    };

    socket.on("messages", onMessages);
    socket.on("new-message", onNewMessage);
    socket.on("message-sent", onOwnConfirmed);
    socket.on("message-error", onSendError);
    socket.on("dm:error", onSendError);
    socket.on("user-typing", onTyping);
    socket.on("user-stopped-typing", onStoppedTyping);
    socket.on("user-joined-room", onSystem);
    socket.on("user-removed-from-room", onSystem);
    socket.on("user-left-room", onSystem);
    socket.on("room-join-approved", onApproved);
    socket.on("connect", onReconnect);
    socket.on("error", onServerError);
    if (socket.connected) flushRef.current();

    const typing = typingTimers.current;
    return () => {
      window.clearTimeout(loadTimer);
      typing.forEach((t) => window.clearTimeout(t));
      typing.clear();
      socket.off("messages", onMessages);
      socket.off("new-message", onNewMessage);
      socket.off("message-sent", onOwnConfirmed);
      socket.off("message-error", onSendError);
      socket.off("dm:error", onSendError);
      socket.off("user-typing", onTyping);
      socket.off("user-stopped-typing", onStoppedTyping);
      socket.off("user-joined-room", onSystem);
      socket.off("user-removed-from-room", onSystem);
      socket.off("user-left-room", onSystem);
      socket.off("room-join-approved", onApproved);
      socket.off("connect", onReconnect);
      socket.off("error", onServerError);
    };
  }, [socket, roomId, markRead, clearTimer]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  const emitSend = useCallback(
    (pending: MessageWithUser) => {
      const s = getRoomSocket();
      if (!s || !s.connected) {
        // Off air: hold it ("Sending…") until the line comes back.
        if (!queued.current.some((m) => m.id === pending.id)) queued.current.push(pending);
        return;
      }
      s.emit("send-message", {
        roomId,
        type: pending.type,
        content: pending.content,
        mediaUrl: pending.mediaUrl,
        mediaType: pending.mediaType,
      });
      timers.current.set(
        pending.id,
        window.setTimeout(() => {
          timers.current.delete(pending.id);
          setMessages((prev) => failPending(prev, pending.id));
          // It may have been saved slowly: a fetch clears it if so.
          getRoomSocket()?.emit("get-messages", { roomId });
        }, SEND_TIMEOUT_MS)
      );
    },
    [roomId]
  );

  flushRef.current = () => {
    const held = queued.current;
    queued.current = [];
    held.forEach(emitSend);
  };

  const sendMessage = useCallback(
    (data: Partial<OutgoingDraft>) => {
      const me = meRef.current;
      if (!me || !roomId || !data.type) return;
      const pending = makePendingMessage(data as OutgoingDraft, me, roomId);
      setMessages((prev) => [...prev, pending]);
      emitSend(pending);
    },
    [roomId, emitSend]
  );

  const retryMessage = useCallback(
    (id: string) => {
      const target = messagesRef.current.find((m) => m.id === id);
      if (!target) return;
      setMessages((prev) => markSending(prev, id));
      emitSend({ ...target, delivery: "sending" });
    },
    [emitSend]
  );

  const joinRoomWs = (id: string) => getRoomSocket()?.emit("join-room", { roomId: id });
  const leaveRoomWs = (id: string) => getRoomSocket()?.emit("leave-room", { roomId: id });
  const startTyping = useCallback(
    () => getRoomSocket()?.emit("typing-start", { roomId }),
    [roomId]
  );
  const stopTyping = useCallback(
    () => getRoomSocket()?.emit("typing-stop", { roomId }),
    [roomId]
  );

  return {
    messages,
    typingUsers,
    isLoading,
    loadError,
    connected,
    sendMessage,
    retryMessage,
    reload: requestMessages,
    joinRoomWs,
    startTyping,
    stopTyping,
    leaveRoomWs,
  };
}
