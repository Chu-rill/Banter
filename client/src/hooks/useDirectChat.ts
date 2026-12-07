"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { socketService } from "@/lib/socket";
import { MessageWithUser } from "@/types";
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

const getDmSocket = () => socketService.getDirectMessageSocket();
const LOAD_TIMEOUT_MS = 10_000;

const idOf = (u: MessageWithUser["senderId"] | string) =>
  typeof u === "string" ? u : u?.id;

export function useDirectChat(friendId: string) {
  const { user } = useAuth();
  const { socket, connected } = useSocketStatus(getDmSocket);
  const [messages, setMessages] = useState<MessageWithUser[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const timers = useRef(new Map<string, number>());
  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const meRef = useRef(user);
  meRef.current = user;
  // Sends made while off air wait here and go out on reconnect.
  const queued = useRef<MessageWithUser[]>([]);
  const flushRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!socket || !friendId) return;
    setMessages([]);
    setIsTyping(false);
    setIsLoading(true);
    setLoadError(false);
    socket.emit("dm:get_messages", { friendId });

    const loadTimer = window.setTimeout(() => {
      setIsLoading((loading) => {
        if (loading) setLoadError(true);
        return false;
      });
    }, LOAD_TIMEOUT_MS);

    const onMessages = (data: { friendId: string; messages: MessageWithUser[] }) => {
      if (data.friendId !== friendId) return;
      window.clearTimeout(loadTimer);
      setMessages((prev) => {
        // Keep in-flight and failed messages, minus any the server saved.
        const { list, resolved } = mergeFetched(data.messages, prev, meRef.current?.id);
        resolved.forEach((id) => {
          window.clearTimeout(timers.current.get(id));
          timers.current.delete(id);
        });
        return list;
      });
      setIsLoading(false);
      setLoadError(false);
    };

    const onNew = (msg: MessageWithUser) => {
      const sender = idOf(msg.senderId);
      const receiver = idOf(msg.receiverId);
      if (sender !== friendId && receiver !== friendId) return;
      if (sender === meRef.current?.id) {
        setMessages((prev) => {
          const pending = prev.find(
            (m) => m.delivery && (m.content ?? "") === (msg.content ?? "") &&
              (m.mediaUrl ?? "") === (msg.mediaUrl ?? "")
          );
          if (pending) {
            window.clearTimeout(timers.current.get(pending.id));
            timers.current.delete(pending.id);
          }
          return confirmOwnMessage(prev, msg);
        });
        return;
      }
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
      setIsTyping(false);
      try {
        new Audio("/sounds/notification.mp3").play().catch(() => {});
      } catch {
        /* audio unavailable */
      }
    };

    const onError = (err: { receiverId?: string; message?: string }) => {
      if (err?.receiverId && err.receiverId !== friendId) return;
      if (/fetch message/i.test(err?.message ?? "")) {
        // History failed to load: not a send failure.
        window.clearTimeout(loadTimer);
        setIsLoading((loading) => {
          if (loading) setLoadError(true);
          return false;
        });
        return;
      }
      const reason = /cannot send|not friends|blocked/i.test(err?.message ?? "")
        ? "You can't message this person"
        : undefined;
      setMessages((prev) => failPending(prev, undefined, reason));
    };

    const onTyping = (data: { senderId: string; typing: boolean }) => {
      if (data.senderId === friendId) setIsTyping(data.typing);
    };

    // Fetch what was missed while off air, then send anything held.
    const onReconnect = () => {
      socket.emit("dm:get_messages", { friendId });
      flushRef.current();
    };

    socket.on("dm:messages", onMessages);
    socket.on("dm:new", onNew);
    socket.on("dm:error", onError);
    socket.on("dm:typing", onTyping);
    socket.on("connect", onReconnect);
    if (socket.connected) flushRef.current();

    return () => {
      window.clearTimeout(loadTimer);
      socket.off("dm:messages", onMessages);
      socket.off("dm:new", onNew);
      socket.off("dm:error", onError);
      socket.off("dm:typing", onTyping);
      socket.off("connect", onReconnect);
    };
  }, [socket, friendId]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  const emitSend = useCallback(
    (pending: MessageWithUser) => {
      const s = getDmSocket();
      if (!s || !s.connected) {
        // Off air: hold it ("Sending…") until the line comes back.
        if (!queued.current.some((m) => m.id === pending.id)) queued.current.push(pending);
        return;
      }
      s.emit("dm:send", {
        receiverId: friendId,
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
          getDmSocket()?.emit("dm:get_messages", { friendId });
        }, SEND_TIMEOUT_MS)
      );
    },
    [friendId]
  );

  flushRef.current = () => {
    const held = queued.current;
    queued.current = [];
    held.forEach(emitSend);
  };

  const sendMessage = useCallback(
    (data: Partial<OutgoingDraft>) => {
      const me = meRef.current;
      if (!me || !friendId || !data.type) return;
      const pending = makePendingMessage(data as OutgoingDraft, me, friendId);
      setMessages((prev) => [...prev, pending]);
      emitSend(pending);
    },
    [friendId, emitSend]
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

  const reload = useCallback(() => {
    setLoadError(false);
    setIsLoading(true);
    getDmSocket()?.emit("dm:get_messages", { friendId });
    window.setTimeout(() => {
      setIsLoading((loading) => {
        if (loading) setLoadError(true);
        return false;
      });
    }, LOAD_TIMEOUT_MS);
  }, [friendId]);

  const startTyping = useCallback(
    () => getDmSocket()?.emit("dm:typing", { receiverId: friendId, typing: true }),
    [friendId]
  );
  const stopTyping = useCallback(
    () => getDmSocket()?.emit("dm:typing", { receiverId: friendId, typing: false }),
    [friendId]
  );

  return {
    messages,
    isTyping,
    isLoading,
    loadError,
    connected,
    sendMessage,
    retryMessage,
    reload,
    startTyping,
    stopTyping,
  };
}
