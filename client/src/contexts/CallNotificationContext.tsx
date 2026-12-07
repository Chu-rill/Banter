"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { socketService } from "@/lib/socket";
import toast from "react-hot-toast";

interface IncomingCall {
  callerId: string;
  callerName: string;
  callerAvatar?: string;
  roomId: string;
  isVideoCall: boolean;
}

interface CallNotificationContextType {
  incomingCall: IncomingCall | null;
  initiateCall: (roomId: string, isVideoCall: boolean) => void;
  acceptCall: () => void;
  declineCall: () => void;
}

const CallNotificationContext = createContext<
  CallNotificationContextType | undefined
>(undefined);

export function CallNotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated } = useAuth();
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [socketReady, setSocketReady] = useState(false);

  // Monitor socket connection state
  useEffect(() => {
    if (!isAuthenticated || !user) {
      return;
    }

    const socket = socketService.getCallSocket();
    if (!socket) {
      // Retry after a short delay
      const timer = setTimeout(() => setSocketReady((prev) => !prev), 500);
      return () => clearTimeout(timer);
    }

    const handleConnect = () => {
      setSocketReady(true);
    };

    const handleDisconnect = () => {
      setSocketReady(false);
    };

    // Set initial state
    if (socket.connected) {
      setSocketReady(true);
    }

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
    };
  }, [isAuthenticated, user, socketReady]);

  // Listen for incoming calls - only when socket is ready
  useEffect(() => {
    if (!isAuthenticated || !user || !socketReady) {
      return;
    }

    const socket = socketService.getCallSocket();
    if (!socket || !socket.connected) {
      return;
    }


    const handleIncomingCall = (data: IncomingCall) => {
      setIncomingCall(data);
    };

    socket.on("incoming-call", handleIncomingCall);

    return () => {
      socket.off("incoming-call", handleIncomingCall);
    };
  }, [isAuthenticated, user, socketReady]);

  const initiateCall = useCallback(
    (roomId: string, isVideoCall: boolean) => {
      const socket = socketService.getCallSocket();
      if (!socket) {
        console.error("❌ Call socket not available");
        toast.error("Calls are still connecting. Try again in a moment.");
        return;
      }

      if (!socket.connected) {
        console.error("❌ Call socket not connected");
        toast.error("Calls are still connecting. Try again in a moment.");
        return;
      }


      // Emit initiate-call event
      socket.emit("initiate-call", {
        roomId,
        isVideoCall,
        callerName: user.username,
        callerAvatar: user.avatar,
      });

      // Listen for confirmation
      socket.once(
        "call-initiated",
        () => {

          // Dispatch custom event to trigger VideoCall component
          window.dispatchEvent(
            new CustomEvent("join-call", {
              detail: { roomId, isVideoCall },
            })
          );
        }
      );

      // Listen for errors
      socket.once("error", (error: { code: string; message: string }) => {
        console.error("❌ Call initiation error:", error);
        toast.error(error.message ? `Couldn't start the call: ${error.message}` : "Couldn't start the call. Try again.");
      });
    },
    [user]
  );

  const acceptCall = useCallback(() => {
    if (!incomingCall) return;


    // Dispatch custom event to open VideoCall component
    window.dispatchEvent(
      new CustomEvent("join-call", {
        detail: {
          roomId: incomingCall.roomId,
          isVideoCall: incomingCall.isVideoCall,
        },
      })
    );

    setIncomingCall(null);
  }, [incomingCall]);

  const declineCall = useCallback(() => {
    if (!incomingCall) return;

    setIncomingCall(null);
  }, [incomingCall]);

  return (
    <CallNotificationContext.Provider
      value={{
        incomingCall,
        initiateCall,
        acceptCall,
        declineCall,
      }}
    >
      {children}
    </CallNotificationContext.Provider>
  );
}

export function useCallNotification() {
  const context = useContext(CallNotificationContext);
  if (!context) {
    throw new Error(
      "useCallNotification must be used within CallNotificationProvider"
    );
  }
  return context;
}
