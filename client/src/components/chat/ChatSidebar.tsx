"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  Search,
  Plus,
  Moon,
  Sun,
  LogOut,
  MoreHorizontal,
  UserRound,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import FriendsPanel from "../user/Friends/FriendsPanel";
import type { FriendsTab } from "../user/Friends/FriendsPanel";
import { Room, RoomSummary, User } from "@/types";
import RoomList from "../room/RoomList";
import { roomApi } from "@/lib/api/roomApi";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { onTabListKeyDown } from "@/lib/tabs";
import { useRooms } from "@/contexts/RoomsContext";
import { useRoomSummaries } from "@/hooks/useRoomSummaries";
import { Avatar } from "@/components/ui/Avatar";
import OnAirLamp from "./OnAirLamp";

export type SidebarTab = "rooms" | "friends";
const RAIL_TABS = ["rooms", "friends"] as const;

interface ChatSidebarProps {
  selectedRoom: Room | null;
  selectedFriend: User | null;
  onSelectRoom: (room: Room) => void;
  onSelectFriend: (friend: User) => void;
  onShowProfile: () => void;
  onShowAppearance: () => void;
  onCreateRoom: () => void;
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  className?: string;
  /** Joins a room from the first-use list, then opens it. */
  onJoinRoom?: (room: Room) => Promise<void>;
  /** Opens Friends on its Add tab. */
  onFindFriends?: () => void;
  friendsStartTab?: FriendsTab;
}

const iconButton =
  "grid size-9 place-items-center rounded-lg text-rail-muted transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const menuItem =
  "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground";

/** Connected rail: pulls rooms, unread summaries and the signed-in user. */
export default function ChatSidebar(props: ChatSidebarProps) {
  const { user, logout } = useAuth();
  const { rooms, loadRooms, loading } = useRooms();
  const { summaries, connected } = useRoomSummaries(props.selectedRoom?.id);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const joinRoom = async (room: Room) => {
    try {
      await roomApi.joinRoom(room.id);
      await loadRooms();
      props.onSelectRoom(user ? { ...room, participants: [...(room.participants ?? []), user] } : room);
    } catch {
      toast.error(`Couldn't join ${room.name}. Try again.`);
    }
  };

  return (
    <ChatSidebarView
      {...props}
      onJoinRoom={joinRoom}
      user={user}
      rooms={rooms}
      roomsLoading={loading}
      summaries={summaries}
      connected={connected}
      onSignOut={logout}
      friendsPanel={
        <FriendsPanel
          key={props.friendsStartTab}
          onSelectFriend={props.onSelectFriend}
          selectedFriendId={props.selectedFriend?.id}
          initialTab={props.friendsStartTab}
        />
      }
    />
  );
}

interface ChatSidebarViewProps extends ChatSidebarProps {
  user: User | null;
  rooms: Room[];
  roomsLoading: boolean;
  summaries: Record<string, RoomSummary>;
  connected: boolean;
  onSignOut: () => void;
  friendsPanel: React.ReactNode;
}

/** The rail itself, free of data fetching. */
export function ChatSidebarView({
  selectedRoom,
  onSelectRoom,
  onShowProfile,
  onShowAppearance,
  onCreateRoom,
  activeTab,
  onTabChange,
  className,
  onJoinRoom,
  onFindFriends,
  user,
  rooms,
  roomsLoading,
  summaries,
  connected,
  onSignOut,
  friendsPanel,
}: ChatSidebarViewProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [searchTerm, setSearchTerm] = useState("");

  // resolvedTheme is unknown on the server; wait for mount so the theme
  // toggle renders the same markup on both sides.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <aside
      aria-label="Conversations"
      className={cn("rail-scope flex h-full flex-col", className)}
    >
      {/* Station ident */}
      <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5 short:pb-2 short:pt-3">
        <div>
          <p className="callsign text-[30px] font-black leading-none tracking-[0.04em] short:text-[24px] [font-variation-settings:'wdth'_62]">
            Banter
          </p>
          <p className="callsign mt-1 text-[11px] font-bold text-rail-muted">
            {connected ? "Lines open" : "Lines down"}
          </p>
        </div>
        <OnAirLamp connected={connected} />
      </div>

      {/* Tabs + New room */}
      <div className="flex items-center gap-1.5 px-5 pb-3">
        <div
          role="tablist"
          aria-label="Conversation type"
          className="flex gap-1"
          onKeyDown={(e) =>
            onTabListKeyDown(e, RAIL_TABS, activeTab, onTabChange, (t) => `rail-tab-${t}`)
          }
        >
          {RAIL_TABS.map((tab) => (
            <button
              key={tab}
              id={`rail-tab-${tab}`}
              role="tab"
              type="button"
              aria-selected={activeTab === tab}
              aria-controls="rail-panel"
              tabIndex={activeTab === tab ? 0 : -1}
              onClick={() => onTabChange(tab)}
              className={cn(
                "callsign rounded-lg px-3 py-1.5 text-[13px] font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                activeTab === tab
                  ? "bg-primary text-primary-foreground"
                  : "text-rail-muted hover:bg-secondary hover:text-foreground"
              )}
            >
              {tab === "rooms" ? "Rooms" : "Friends"}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onCreateRoom}
          className="callsign ml-auto inline-flex items-center gap-1 rounded-lg bg-signal px-3 py-1.5 text-[13px] font-extrabold text-signal-foreground transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus className="size-4" aria-hidden="true" />
          New room
        </button>
      </div>

      {/* Nothing to search until you're in a room. */}
      {activeTab === "rooms" && rooms.some((r) => r.participants?.some((p) => p.id === user?.id)) && (
        <div className="px-5 pb-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-rail-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setSearchTerm("")}
              placeholder="Search your rooms"
              aria-label="Search your rooms"
              className="h-10 w-full rounded-lg border border-transparent bg-secondary pl-9 pr-9 text-[15px] text-foreground placeholder:text-rail-muted focus:border-input focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-rail-muted hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      <div
        role="tabpanel"
        id="rail-panel"
        aria-labelledby={`rail-tab-${activeTab}`}
        className="min-h-0 flex-1 overflow-y-auto scrollbar-thin"
      >
        {activeTab === "rooms" ? (
          <RoomList
            rooms={rooms}
            user={user}
            summaries={summaries}
            selectedRoom={selectedRoom}
            loading={roomsLoading}
            searchTerm={searchTerm}
            onSelectRoom={onSelectRoom}
            onCreateRoom={onCreateRoom}
            onJoinRoom={onJoinRoom}
            onFindFriends={onFindFriends ?? (() => onTabChange("friends"))}
          />
        ) : (
          friendsPanel
        )}
      </div>

      {/* You */}
      <div className="flex items-center gap-3 border-t border-border px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Avatar name={user?.username} src={user?.avatar} seed={user?.id} size="sm" />
        <p className="min-w-0 flex-1 truncate text-sm font-bold">
          {user?.username ?? "Signing in…"}
        </p>
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Light mode" : "Dark mode"}
          className={iconButton}
        >
          {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger
            aria-label="Account menu"
            title="Account"
            className={iconButton}
          >
            <MoreHorizontal className="size-4" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              side="top"
              align="end"
              sideOffset={8}
              className="z-50 min-w-48 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-[0_12px_32px_-12px_rgb(20_22_58/0.35)]"
            >
              <DropdownMenu.Item className={menuItem} onSelect={onShowProfile}>
                <UserRound className="size-4" aria-hidden="true" />
                Profile
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onShowAppearance}>
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Appearance & accessibility
              </DropdownMenu.Item>
              <DropdownMenu.Separator className="my-1 h-px bg-border" />
              <DropdownMenu.Item
                className={cn(menuItem, "text-destructive data-[highlighted]:text-destructive")}
                onSelect={onSignOut}
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </aside>
  );
}
