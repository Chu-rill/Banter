"use client";

import { useEffect, useState } from "react";
import type { Socket } from "socket.io-client";

/**
 * Track a socket that may not exist yet (AuthContext connects it after
 * sign-in) and whether it is connected. Drives the ON AIR lamp and lets
 * chat hooks re-run once the socket appears.
 */
export function useSocketStatus(getSocket: () => Socket | null) {
  const [socket, setSocket] = useState<Socket | null>(() => getSocket());
  const [connected, setConnected] = useState<boolean>(
    () => getSocket()?.connected ?? false
  );

  // Wait for the socket instance to be created.
  useEffect(() => {
    if (socket) return;
    const timer = window.setInterval(() => {
      const s = getSocket();
      if (s) {
        setSocket(s);
        window.clearInterval(timer);
      }
    }, 500);
    return () => window.clearInterval(timer);
  }, [socket, getSocket]);

  useEffect(() => {
    if (!socket) return;
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    setConnected(socket.connected);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.io.on("reconnect_attempt", onDisconnect);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.io.off("reconnect_attempt", onDisconnect);
    };
  }, [socket]);

  return { socket, connected };
}
