"use client";

import { useState } from "react";
import { Room } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

import { roomApi } from "@/lib/api/roomApi";
import toast from "react-hot-toast";

interface RoomMembersTabProps {
  room: Room;
}

export default function MembersTab({ room }: RoomMembersTabProps) {
  const { user } = useAuth();
  const isCreator = user?.id === room.creatorId;
  // Removing someone takes a second, named click; rows leave once the server agrees.
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [removed, setRemoved] = useState<string[]>([]);
  const members = (room.participants ?? []).filter((p) => !removed.includes(p.id));

  const remove = async (id: string, name: string) => {
    setBusyId(id);
    try {
      await roomApi.removeMember(room.id, id);
      setRemoved((r) => [...r, id]);
      toast.success(`Removed ${name} from ${room.name}`);
    } catch (error) {
      console.error("Failed to remove member:", error);
      toast.error(`Couldn't remove ${name}. Try again.`);
    } finally {
      setBusyId(null);
      setConfirmId(null);
    }
  };

  return (
    <ul className="space-y-1">
      {members.map((participant) => {
        const confirming = confirmId === participant.id;
        return (
          <li
            key={participant.id}
            className={cn(
              "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-lg p-3 transition-colors",
              confirming ? "bg-accent" : "hover:bg-muted/50"
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={participant.username} src={participant.avatar} seed={participant.id} size="md" />
              <div className="min-w-0">
                <p className="callsign truncate text-[15px] font-extrabold">{participant.username}</p>
                <span className="text-xs text-muted-foreground">
                  {participant.id === room.creatorId ? "Host" : participant.isOnline ? "On the line" : "Member"}
                </span>
              </div>
            </div>
            {isCreator && participant.id !== user?.id &&
              (confirming ? (
                <div role="group" aria-label={`Remove ${participant.username}?`} className="flex items-center gap-2">
                  <span className="text-sm">Remove from the room?</span>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmId(null)} disabled={busyId === participant.id}>
                    Keep
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => remove(participant.id, participant.username)}
                    disabled={busyId === participant.id}
                  >
                    {busyId === participant.id ? "Removing…" : "Remove"}
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmId(participant.id)}
                  aria-label={`Remove ${participant.username} from the room`}
                >
                  Remove
                </Button>
              ))}
          </li>
        );
      })}
    </ul>
  );
}
