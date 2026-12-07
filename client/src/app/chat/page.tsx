"use client";

import { useState, useEffect, useRef } from "react";
import { withAuth, useAuth } from "@/contexts/AuthContext";
import ChatSidebar, { SidebarTab } from "../../components/chat/ChatSidebar";
import type { FriendsTab } from "@/components/user/Friends/FriendsPanel";
import CreateRoomModal from "@/components/room/RoomModal";
import { useRooms } from "@/contexts/RoomsContext";
import { Plus, UserPlus } from "lucide-react";
import ChatWindow from "../../components/chat/ChatWindow";
import UserProfile from "../../components/user/UserProfile";
import ThemeCustomizer from "../../components/ui/ThemeCustomizer";
import { Room, User } from "@/types";
import { cn } from "@/lib/utils";
import { socketService } from "@/lib/socket";
import { roomApi } from "@/lib/api/roomApi";

function ChatPage() {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedFriend, setSelectedFriend] = useState<User | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showThemeCustomizer, setShowThemeCustomizer] = useState(false);
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>("rooms");
  const [friendsStartTab, setFriendsStartTab] = useState<FriendsTab>("all");
  // "Add a friend" lands on the Add tab, not an empty friends list.
  const findFriends = () => {
    setFriendsStartTab("add");
    setSidebarTab("friends");
  };
  const changeSidebarTab = (tab: SidebarTab) => {
    setFriendsStartTab("all");
    setSidebarTab(tab);
  };
  const { loadRooms, rooms } = useRooms();
  const { user } = useAuth();
  const hasRooms = rooms.some((r) => r.participants?.some((p) => p.id === user?.id));


  // Listen for room member changes via WebSocket and refetch room data
  useEffect(() => {
    if (!selectedRoom) return;

    const socket = socketService.getRoomMessageSocket();
    if (!socket) return;

    const refreshRoomData = async () => {
      try {
        const response = await roomApi.getRoom(selectedRoom.id);
        if (response.data) {
          setSelectedRoom(response.data as Room);
        }
      } catch (error) {
        console.error("Failed to refresh room data:", error);
      }
    };

    // Listen for member changes and room updates
    socket.on("user-removed-from-room", refreshRoomData);
    socket.on("user-joined-room", refreshRoomData);
    socket.on("room-updated", refreshRoomData);

    return () => {
      socket.off("user-removed-from-room", refreshRoomData);
      socket.off("user-joined-room", refreshRoomData);
      socket.off("room-updated", refreshRoomData);
    };
  }, [selectedRoom?.id]);

  // On a phone a conversation is its own screen, so it gets its own history
  // entry: the system back gesture returns to the room list instead of
  // leaving Banter. Switching conversations replaces nothing; only the first
  // open from the list pushes.
  const pushedEntry = useRef(false);
  const isPhone = () => window.matchMedia("(max-width: 767px)").matches;

  const openConversation = () => {
    if (!pushedEntry.current && !selectedRoom && !selectedFriend && isPhone()) {
      window.history.pushState({ banterConversation: true }, "");
      pushedEntry.current = true;
    }
  };

  useEffect(() => {
    const onPop = () => {
      if (!pushedEntry.current) return;
      pushedEntry.current = false;
      setSelectedRoom(null);
      setSelectedFriend(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const handleSelectRoom = (room: Room) => {
    openConversation();
    setSelectedRoom(room);
    setSelectedFriend(null);
  };

  const handleSelectFriend = (friend: User) => {
    openConversation();
    setSelectedFriend(friend);
    setSelectedRoom(null);
  };

  const closeConversation = () => {
    if (pushedEntry.current) {
      // Unwind our own entry; the popstate handler clears the selection.
      window.history.back();
      return;
    }
    setSelectedRoom(null);
    setSelectedFriend(null);
  };

  const hasConversation = !!(selectedRoom || selectedFriend);

  return (
    <div className="flex h-dvh overflow-hidden bg-background pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      {/* Phone: the room list is home and a conversation takes the whole
          screen. Desktop: both, side by side. */}
      <ChatSidebar
        selectedRoom={selectedRoom}
        selectedFriend={selectedFriend}
        onSelectRoom={handleSelectRoom}
        onSelectFriend={handleSelectFriend}
        onShowProfile={() => setShowProfile(true)}
        onShowAppearance={() => setShowThemeCustomizer(true)}
        onCreateRoom={() => setShowCreateRoom(true)}
        activeTab={sidebarTab}
        onTabChange={changeSidebarTab}
        onFindFriends={findFriends}
        friendsStartTab={friendsStartTab}
        className={cn(
          "w-full md:w-[336px] md:shrink-0",
          hasConversation && "hidden md:flex"
        )}
      />

      <main
        className={cn(
          "min-w-0 flex-1 flex-col",
          hasConversation ? "flex" : "hidden md:flex"
        )}
      >
        {hasConversation ? (
          <ChatWindow
            key={selectedRoom?.id ?? selectedFriend?.id}
            room={selectedRoom || undefined}
            friend={selectedFriend || undefined}
            onBack={closeConversation}
            onLeaveRoom={closeConversation}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center p-8">
            <div className="max-w-sm text-center">
              <h1 className="callsign text-4xl font-black leading-none">
                Pick a room, or start the banter
              </h1>
              <p className="mt-3 text-[15px] text-muted-foreground">
                {hasRooms
                  ? "Choose a conversation on the left, make a new room for your crew, or add a friend to message."
                  : "Join a public room on the left to say hello, start one for your crew, or add a friend to message."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateRoom(true)}
                  className="callsign inline-flex items-center gap-1.5 rounded-lg bg-signal px-4 py-2.5 text-sm font-extrabold text-signal-foreground transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  New room
                </button>
                <button
                  type="button"
                  onClick={findFriends}
                  className="callsign inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-extrabold transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <UserPlus className="size-4" aria-hidden="true" />
                  Add a friend
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Profile opens over the live layout, so drafts and scroll survive. */}
      {showProfile && (
        <UserProfile
          onClose={() => setShowProfile(false)}
          onOpenThemeCustomizer={() => {
            setShowProfile(false);
            setShowThemeCustomizer(true);
          }}
        />
      )}

      <CreateRoomModal
        isOpen={showCreateRoom}
        onClose={() => setShowCreateRoom(false)}
        onRoomCreated={(room: Room) => {
          handleSelectRoom(room);
          loadRooms();
        }}
      />

      <ThemeCustomizer
        isOpen={showThemeCustomizer}
        onClose={() => setShowThemeCustomizer(false)}
      />

    </div>
  );
}

export default withAuth(ChatPage);
