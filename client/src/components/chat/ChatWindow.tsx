// components/chat/ChatWindow.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { Room, User } from "@/types";
import ChatHeader from "./ChatHeader";
import ChatMessages, { filterMessages } from "./ChatMessages";
import LinesBoard from "./LinesBoard";
import ChatInput from "./ChatInput";
import FileUpload from "./FileUpload";
import GroupInfo from "../room/GroupInfo/GroupInfo";
import { useChat } from "@/hooks/useRoomChat";
import { useDirectChat } from "@/hooks/useDirectChat";
import ChatSearch from "./ChatSearch";
import UserDetails from "../user/UserDetails";
import { useCallNotification } from "@/contexts/CallNotificationContext";
import { useAuth } from "@/contexts/AuthContext";

interface ChatWindowProps {
  room?: Room;
  friend?: User;
  onBack: () => void;
  onLeaveRoom?: () => void;
}

export default function ChatWindow({
  room,
  friend,
  onBack,
  onLeaveRoom,
}: ChatWindowProps) {
  const { user } = useAuth();
  const { initiateCall } = useCallNotification();

  // Use room chat or direct chat based on what's provided
  const roomChat = useChat(room?.id || "");
  const directChat = useDirectChat(friend?.id || "");

  const isRoomChat = !!room;
  const chat = isRoomChat ? roomChat : directChat;
  const { messages, isLoading, loadError, connected, sendMessage, retryMessage, reload, startTyping, stopTyping } = chat;

  // Who is on air (typing) right now.
  const typingIds = isRoomChat
    ? roomChat.typingUsers.map((u) => u.userId)
    : directChat.isTyping && friend
      ? [friend.id]
      : [];
  const linePeople = isRoomChat ? room?.participants ?? [] : friend ? [friend] : [];
  const onlineCount = linePeople.filter((p) => p.id !== user?.id && p.isOnline).length;
  const conversationName = (isRoomChat ? room?.name : friend?.username) ?? "this chat";

  // Coming back from a dropout is worth a beat of reassurance: whatever was
  // queued while off air has just gone out.
  const [backOnAir, setBackOnAir] = useState(false);
  const wasConnected = useRef(connected);
  useEffect(() => {
    if (connected && !wasConnected.current) {
      setBackOnAir(true);
      const t = window.setTimeout(() => setBackOnAir(false), 3500);
      wasConnected.current = connected;
      return () => window.clearTimeout(t);
    }
    if (!connected) setBackOnAir(false);
    wasConnected.current = connected;
  }, [connected]);

  const [showFileUpload, setShowFileUpload] = useState(false);
  const [showRoomDetails, setShowRoomDetails] = useState(false);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Get room ID for calls
  const getRoomId = () => {
    if (room?.id) return room.id;
    if (friend?.id && user?.id) {
      // Create combined ID for friend calls (sorted to ensure consistency)
      return [user.id, friend.id].sort().join("-");
    }
    return "";
  };

  const handleStartVideoCall = () => {
    const roomId = getRoomId();
    if (roomId) {
      initiateCall(roomId, true);
    }
  };

  const handleStartVoiceCall = () => {
    const roomId = getRoomId();
    if (roomId) {
      initiateCall(roomId, false);
    }
  };

  const closeSearch = () => {
    setShowSearch(false);
    setSearchQuery("");
  };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <ChatHeader
        room={room}
        friend={friend}
        onlineCount={onlineCount}
        friendTyping={!isRoomChat && directChat.isTyping}
        searchOpen={showSearch}
        onBack={onBack}
        onStartVideoCall={handleStartVideoCall}
        onStartVoiceCall={handleStartVoiceCall}
        onToggleSearch={() => (showSearch ? closeSearch() : setShowSearch(true))}
        onShowDetails={() => {
          if (isRoomChat) {
            setShowRoomDetails(true);
          } else {
            setShowUserDetails(true);
          }
        }}
      />

      {showSearch ? (
        <ChatSearch
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClose={closeSearch}
          scopeLabel={isRoomChat ? conversationName : `chat with ${conversationName}`}
          matchCount={searchQuery.trim() ? filterMessages(messages, searchQuery).length : 0}
        />
      ) : (
        <LinesBoard
          people={linePeople}
          typingIds={typingIds}
          meId={user?.id}
          variant={isRoomChat ? "room" : "dm"}
        />
      )}

      <ChatMessages
        messages={messages}
        isLoading={isLoading}
        loadError={loadError}
        onReload={reload}
        onRetry={retryMessage}
        searchQuery={searchQuery}
        meId={user?.id}
        conversationName={conversationName}
        isDM={!isRoomChat}
      />

      {backOnAir && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 border-t border-border bg-card px-4 py-1.5 text-[13px] text-foreground motion-safe:animate-[modal-fade_200ms_ease-out]"
        >
          <span aria-hidden="true" className="size-2 rounded-full bg-online" />
          <span>
            <span className="font-bold">Back on air.</span> Anything you sent while you were away is going out now.
          </span>
        </p>
      )}

      {!connected && !isLoading && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 border-t border-border bg-card px-4 py-1.5 text-[13px] text-on-air"
        >
          <span aria-hidden="true" className="size-2 rounded-full border-2 border-on-air" />
          <span>
            <span className="font-bold">Off air, reconnecting.</span> Anything you send goes out when you&apos;re back.
          </span>
        </p>
      )}

      <ChatInput
        conversationName={conversationName}
        onSendMessage={(message) => {
          if (message.type === "TEXT" || message.type === "MEDIA") {
            sendMessage({ ...message, type: message.type });
          }
        }}
        onStartTyping={startTyping}
        onStopTyping={stopTyping}
        onOpenFileUpload={() => setShowFileUpload(true)}
      />

      {showFileUpload && (
        <FileUpload
          onFileUploaded={(file) => {
            // Map file.type (MIME type) to allowed mediaType values
            let mediaType: "VIDEO" | "IMAGE" | "AUDIO" | "FILE" = "FILE";
            if (file.type.startsWith("image/")) {
              mediaType = "IMAGE";
            } else if (file.type.startsWith("video/")) {
              mediaType = "VIDEO";
            } else if (file.type.startsWith("audio/")) {
              mediaType = "AUDIO";
            }

            sendMessage({
              type: "MEDIA",
              mediaUrl: file.url,
              mediaType,
            });
            setShowFileUpload(false);
          }}
          onClose={() => setShowFileUpload(false)}
        />
      )}

      {showRoomDetails && room && (
        <GroupInfo
          room={room}
          onClose={() => setShowRoomDetails(false)}
          onLeaveRoom={onLeaveRoom}
        />
      )}

      {showUserDetails && friend && (
        <UserDetails
          friend={friend}
          onClose={() => setShowUserDetails(false)}
          onStartVideoCall={handleStartVideoCall}
          onStartVoiceCall={handleStartVoiceCall}
        />
      )}
    </div>
  );
}
