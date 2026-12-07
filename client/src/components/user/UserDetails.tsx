"use client";

import { User } from "@/types";
import { Button } from "@/components/ui/Button";
import { Mail, MessageCircle, Phone, Video } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

interface UserDetailsProps {
  friend: User;
  onClose: () => void;
  onStartVideoCall?: () => void;
  onStartVoiceCall?: () => void;
}

export default function UserDetails({
  friend,
  onClose,
  onStartVideoCall,
  onStartVoiceCall,
}: UserDetailsProps) {
  return (
    <Modal open onClose={onClose} title="Profile" description={`About ${friend.username}`} size="sm">
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar name={friend.username} src={friend.avatar} seed={friend.id} size="xl" />
          <div className="min-w-0">
            <p className="callsign truncate text-2xl font-black leading-tight">{friend.username}</p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <span
                aria-hidden="true"
                className={cn("size-2 rounded-full", friend.isOnline ? "bg-online" : "bg-muted-foreground/50")}
              />
              {friend.isOnline ? "On the line" : "Offline"}
            </p>
          </div>
        </div>

        <dl className="space-y-3 rounded-xl border border-border p-4 text-sm">
          <div className="flex items-center gap-3">
            <Mail className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <dt className="sr-only">Email</dt>
            <dd className="min-w-0 truncate font-medium">{friend.email}</dd>
          </div>
          {friend.bio && (
            <div className="border-t border-border pt-3">
              <dt className="mb-1 text-xs text-muted-foreground">Bio</dt>
              <dd>{friend.bio}</dd>
            </div>
          )}
        </dl>

        <div className="space-y-2">
          <Button className="w-full gap-2" onClick={onClose}>
            <MessageCircle className="size-4" aria-hidden="true" />
            Message
          </Button>
          <div className="grid grid-cols-2 gap-2">
            {onStartVoiceCall && (
              <Button variant="outline" className="gap-2" onClick={() => { onStartVoiceCall(); onClose(); }}>
                <Phone className="size-4" aria-hidden="true" />
                Voice call
              </Button>
            )}
            {onStartVideoCall && (
              <Button variant="outline" className="gap-2" onClick={() => { onStartVideoCall(); onClose(); }}>
                <Video className="size-4" aria-hidden="true" />
                Video call
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
