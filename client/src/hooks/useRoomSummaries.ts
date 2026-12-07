"use client";

import { useEffect, useRef, useState } from "react";
import { socketService } from "@/lib/socket";
import { MessageWithUser, RoomSummary } from "@/types";
import { useAuth } from "@/contexts/AuthContext";
import { useSocketStatus } from "./useSocketStatus";

const getRoomSocket = () => socketService.getRoomMessageSocket();

/**
 * Last message and unread count per room, kept live from socket events.
 * The room you are viewing never accumulates unread.
 */
export function useRoomSummaries(activeRoomId?: string) {
  const { user } = useAuth();
  const { socket, connected } = useSocketStatus(getRoomSocket);
  const [summaries, setSummaries] = useState<Record<string, RoomSummary>>({});
  const activeRef = useRef(activeRoomId);
  activeRef.current = activeRoomId;
  const meRef = useRef(user?.id);
  meRef.current = user?.id;

  useEffect(() => {
    if (!socket) return;

    const fetchAll = () =>
      socket.emit("get-room-summaries", {}, (list: RoomSummary[]) => {
        if (!Array.isArray(list)) return;
        setSummaries(
          Object.fromEntries(
            list.map((s) => [
              s.roomId,
              s.roomId === activeRef.current ? { ...s, unreadCount: 0 } : s,
            ])
          )
        );
      });

    const onNew = (msg: MessageWithUser) => {
      if (!msg?.roomId) return;
      const mine = msg.userId === meRef.current || msg.user?.id === meRef.current;
      const active = msg.roomId === activeRef.current;
      setSummaries((prev) => {
        const cur = prev[msg.roomId] ?? {
          roomId: msg.roomId,
          unreadCount: 0,
          lastMessage: null,
        };
        return {
          ...prev,
          [msg.roomId]: {
            ...cur,
            unreadCount: active ? 0 : mine ? cur.unreadCount : cur.unreadCount + 1,
            lastMessage: {
              id: msg.id,
              type: msg.type,
              content: msg.content,
              mediaType: msg.mediaType,
              createdAt: msg.createdAt,
              user: { id: msg.user?.id ?? msg.userId, username: msg.user?.username ?? "" },
            },
          },
        };
      });
    };

    const onMarked = ({ roomId }: { roomId: string }) =>
      setSummaries((prev) =>
        prev[roomId] ? { ...prev, [roomId]: { ...prev[roomId], unreadCount: 0 } } : prev
      );

    if (socket.connected) fetchAll();
    socket.on("connect", fetchAll);
    socket.on("new-message", onNew);
    socket.on("messages-marked-read", onMarked);
    return () => {
      socket.off("connect", fetchAll);
      socket.off("new-message", onNew);
      socket.off("messages-marked-read", onMarked);
    };
  }, [socket]);

  // Opening a room clears its unread locally straight away.
  useEffect(() => {
    if (!activeRoomId) return;
    setSummaries((prev) =>
      prev[activeRoomId]?.unreadCount
        ? { ...prev, [activeRoomId]: { ...prev[activeRoomId], unreadCount: 0 } }
        : prev
    );
  }, [activeRoomId]);

  return { summaries, connected };
}
