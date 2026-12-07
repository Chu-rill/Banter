"use client";

import { useEffect } from "react";
import { Phone, Video, PhoneOff } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";

interface CallNotificationPopupProps {
  isOpen: boolean;
  callerName: string;
  callerAvatar?: string;
  isVideoCall: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export default function CallNotificationPopup({
  isOpen,
  callerName,
  callerAvatar,
  isVideoCall,
  onAccept,
  onDecline,
}: CallNotificationPopupProps) {
  // Auto-decline after 30 seconds
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      onDecline();
    }, 180000); // 3 minutes

    return () => clearTimeout(timer);
  }, [isOpen, onDecline]);

  if (!isOpen) return null;


  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-[#0B0D26]/55 z-[9999] animate-in fade-in duration-200" />

      {/* Popup */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[10000] animate-in zoom-in-95 duration-200">
        <div role="alertdialog" aria-labelledby="incoming-call-name" aria-describedby="incoming-call-kind" className="bg-card border border-border rounded-3xl shadow-[0_24px_64px_-24px_rgb(11_13_38/0.55)] p-8 w-[340px] max-w-[90vw]">
          {/* A caller on the line: the one moment the whole studio lights up. */}
          <div className="mb-6 flex justify-center">
            <span className="callsign inline-flex items-center gap-2 rounded-md bg-on-air px-2.5 py-1 text-[12px] font-extrabold text-on-air-foreground">
              <span aria-hidden="true" className="size-2 rounded-full bg-on-air-foreground motion-safe:animate-pulse" />
              Caller on the line
            </span>
          </div>

          <div className="relative mb-6 flex justify-center">
            <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
              <div className="size-28 rounded-full bg-on-air/20 motion-safe:animate-ping" />
            </div>
            <Avatar name={callerName} src={callerAvatar} seed={callerName} size="xl" className="relative ring-4 ring-card" />
          </div>

          <div className="mb-8 text-center">
            <h3 id="incoming-call-name" className="callsign truncate text-[28px] font-black leading-tight text-foreground">
              {callerName}
            </h3>
            <p id="incoming-call-kind" className="mt-1 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
              {isVideoCall ? <Video className="size-4" aria-hidden="true" /> : <Phone className="size-4" aria-hidden="true" />}
              {isVideoCall ? "is calling in on video" : "is calling in"}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex justify-center gap-6">
            {/* Decline button */}
            <button
              onClick={onDecline}
              className="flex flex-col items-center justify-center w-16 h-16 rounded-full bg-on-air hover:brightness-110 transition shadow-lg group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              aria-label="Decline call"
            >
              <PhoneOff className="w-7 h-7 text-on-air-foreground" />
            </button>

            {/* Accept button */}
            <button
              onClick={onAccept}
              className="flex flex-col items-center justify-center w-16 h-16 rounded-full bg-online hover:brightness-95 transition shadow-lg group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              aria-label="Accept call"
            >
              {isVideoCall ? (
                <Video className="w-9 h-9 text-white dark:text-background" />
              ) : (
                <Phone className="w-9 h-9 text-white dark:text-background" />
              )}
            </button>
          </div>

          {/* Button labels */}
          <div className="flex justify-center gap-6 mt-3">
            <span className="text-xs text-muted-foreground w-16 text-center">
              Decline
            </span>
            <span className="text-xs text-muted-foreground w-20 text-center">
              Accept
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
