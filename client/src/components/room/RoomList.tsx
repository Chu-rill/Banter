"use client";

import { useState } from "react";
import { Plus, UserPlus } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import RoomListItem from "./RoomListItem";
import { Room, RoomSummary, User } from "@/types";

interface RoomListProps {
  rooms: Room[];
  user: User | null;
  summaries: Record<string, RoomSummary>;
  selectedRoom?: Room | null;
  loading: boolean;
  searchTerm: string;
  onSelectRoom: (room: Room) => void;
  onCreateRoom: () => void;
  /** First use: join a public room straight from the empty list. */
  onJoinRoom?: (room: Room) => Promise<void>;
  onFindFriends?: () => void;
}

const lastActivity = (room: Room, summaries: Record<string, RoomSummary>) =>
  new Date(summaries[room.id]?.lastMessage?.createdAt ?? room.createdAt).getTime();

export default function RoomList({
  rooms,
  user,
  summaries,
  selectedRoom,
  loading,
  searchTerm,
  onSelectRoom,
  onCreateRoom,
  onJoinRoom,
  onFindFriends,
}: RoomListProps) {
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const term = searchTerm.trim().toLowerCase();
  // Rooms you belong to, live rows ranked by last activity.
  const memberRooms = rooms
    .filter((room) => room.participants?.some((p) => p.id === user?.id))
    .sort((a, b) => lastActivity(b, summaries) - lastActivity(a, summaries));
  const visible = term
    ? memberRooms.filter((r) => r.name.toLowerCase().includes(term))
    : memberRooms;

  if (loading && rooms.length === 0) {
    return (
      <div className="space-y-1 py-2" aria-busy="true" aria-label="Loading rooms">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 px-5 py-3">
            <div className="size-11 rounded-xl bg-secondary" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-2/5 rounded bg-secondary" />
              <div className="h-2.5 w-4/5 rounded bg-secondary/70" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (memberRooms.length === 0) {
    // First use. The fastest way to a real conversation is a room that's
    // already talking, so lead with public rooms you can join in one tap.
    const openRooms = onJoinRoom
      ? rooms
          .filter((r) => r.type === "PUBLIC" && r.isActive !== false && !r.participants?.some((p) => p.id === user?.id))
          .sort((a, b) => (b.participants?.length ?? 0) - (a.participants?.length ?? 0))
          .slice(0, 5)
      : [];

    const join = async (room: Room) => {
      if (!onJoinRoom) return;
      setJoiningId(room.id);
      try {
        await onJoinRoom(room);
      } finally {
        setJoiningId(null);
      }
    };

    return (
      <div className="px-5 pb-6 pt-4">
        <h2 className="callsign text-[22px] font-black leading-none">Find your first room</h2>
        <p className="mt-2 text-sm text-rail-muted">
          {openRooms.length > 0
            ? "Jump into a public room to say hello, or start one for your crew."
            : "Start a room for your crew, or add a friend and message them directly."}
        </p>

        {openRooms.length > 0 && (
          <ul className="-mx-2 mt-4" aria-label="Public rooms you can join">
            {openRooms.map((room) => {
              const count = room.participants?.length ?? 0;
              const busy = joiningId === room.id;
              return (
                <li key={room.id} className="flex items-center gap-3 rounded-lg px-2 py-2">
                  <Avatar name={room.name} src={room.profilePicture} seed={room.id} shape="room" size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="callsign block truncate text-[16px] font-extrabold leading-tight">{room.name}</span>
                    <span className="block text-[13px] text-rail-muted">
                      {count === 1 ? "1 member" : `${count} members`}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => join(room)}
                    disabled={!!joiningId}
                    aria-label={`Join ${room.name}`}
                    className="callsign inline-flex shrink-0 items-center rounded-lg bg-primary px-3 py-1.5 text-[12px] font-extrabold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  >
                    {busy ? "Joining…" : "Join"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-5 border-t border-border pt-4">
          <div className="-ml-3 flex flex-wrap gap-1">
          <button
            type="button"
            onClick={onCreateRoom}
            className="callsign inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-extrabold text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="size-4" aria-hidden="true" />
            Start your own
          </button>
          {onFindFriends && (
            <button
              type="button"
              onClick={onFindFriends}
              className="callsign inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-extrabold text-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <UserPlus className="size-4" aria-hidden="true" />
              Add a friend
            </button>
          )}
          </div>
        </div>
      </div>
    );
  }

  if (visible.length === 0) {
    return (
      <p className="px-5 py-8 text-center text-sm text-muted-foreground">
        No rooms match “{searchTerm.trim()}”.
      </p>
    );
  }

  return (
    <ul className="py-1">
      {visible.map((room) => (
        <li key={room.id}>
          <RoomListItem
            room={room}
            summary={summaries[room.id]}
            currentUserId={user?.id}
            selected={selectedRoom?.id === room.id}
            onClick={() => onSelectRoom(room)}
          />
        </li>
      ))}
    </ul>
  );
}
