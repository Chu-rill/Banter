"use client";

import { Globe, Lock, Users, Clock } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { RoomFilter, RoomSort, RoomWithStatus } from "./JoinRoom";
import RoomJoinButton from "./JoinButton";

interface RoomCardProps {
  filter: RoomFilter;
  sortBy: RoomSort;
  room: RoomWithStatus;
  onJoin: (room: RoomWithStatus) => void;
  isJoining: boolean;
}

export default function RoomCard({ room, onJoin, isJoining }: RoomCardProps) {
  const isRoomFull = room.participants?.length >= room.maxParticipants;

  return (
    <div className="border border-border rounded-xl p-4 transition-colors hover:border-ring/50 bg-card">
      {/* Room Header */}
      <div className="flex items-start gap-3 mb-3">
        <Avatar name={room.name} src={room.profilePicture} seed={room.id} shape="room" size="lg" />
        <div className="flex-1 min-w-0">
          <h3 className="callsign truncate text-lg font-extrabold text-foreground">
            {room.name}
          </h3>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {room.type === "PRIVATE" ? (
              <Lock className="w-3 h-3" />
            ) : (
              <Globe className="w-3 h-3" />
            )}
            <span>{room.type.toLowerCase()}</span>
          </div>
        </div>
      </div>

      {/* Room Description */}
      {room.description && (
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {room.description}
        </p>
      )}

      {/* Room Stats */}
      <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
        <span className="flex items-center gap-1">
          <Users className="w-4 h-4" />
          {room.participants?.length || 0}/{room.maxParticipants}
        </span>
        {room.createdAt && (
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {new Date(room.createdAt).toLocaleDateString()}
          </span>
        )}
      </div>

      {/* Join Button */}
      <RoomJoinButton
        room={room}
        onJoin={onJoin}
        isJoining={isJoining}
        isRoomFull={isRoomFull}
        label={room.isPending ? "Pending Approval" : "Join Room"}
      />
    </div>
  );
}
