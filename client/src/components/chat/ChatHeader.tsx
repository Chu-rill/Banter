"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ArrowLeft, Phone, Video, Search, Info, MoreVertical } from "lucide-react";
import { Room, User } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

interface ChatHeaderProps {
  room?: Room;
  friend?: User;
  onlineCount: number;
  friendTyping?: boolean;
  searchOpen: boolean;
  onBack: () => void;
  onStartVideoCall: () => void;
  onStartVoiceCall: () => void;
  onToggleSearch: () => void;
  onShowDetails: () => void;
}

const action =
  "inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-2.5 text-sm font-bold text-primary transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground lg:px-3";

const menuItem =
  "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm outline-none data-[highlighted]:bg-accent";

export default function ChatHeader({
  room,
  friend,
  onlineCount,
  friendTyping,
  searchOpen,
  onBack,
  onStartVideoCall,
  onStartVoiceCall,
  onToggleSearch,
  onShowDetails,
}: ChatHeaderProps) {
  const isDM = !!friend;
  const name = isDM ? friend.username : room?.name;
  const members = room?.participants.length ?? 0;
  const detailsLabel = isDM ? "Profile" : "Room info";

  const subline = isDM
    ? friendTyping
      ? "On air · typing"
      : friend.isOnline
        ? "On the line"
        : "Offline"
    : `${members} ${members === 1 ? "member" : "members"}${
        onlineCount > 0 ? ` · ${onlineCount} on the line` : ""
      }`;

  return (
    <header className="flex items-center gap-3 border-b border-border bg-card px-3 py-3 short:py-1.5 md:px-6">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to conversations"
        className="grid size-10 shrink-0 place-items-center rounded-lg text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
      >
        <ArrowLeft className="size-5" />
      </button>

      <Avatar
        name={name}
        src={isDM ? friend.avatar : room?.profilePicture}
        seed={isDM ? friend.id : room?.id}
        shape={isDM ? "person" : "room"}
        size="md"
        className="hidden sm:grid short:hidden"
      />

      <div className="min-w-0 flex-1">
        <h1 className="callsign truncate text-[22px] font-black leading-tight md:text-[28px] short:md:text-[22px]">
          {name}
        </h1>
        <p
          className={cn(
            "truncate text-[13px]",
            isDM && friendTyping ? "font-semibold text-on-air" : "text-muted-foreground"
          )}
        >
          {subline}
        </p>
      </div>

      {/* Desktop: labelled actions */}
      <div className="hidden items-center gap-2 sm:flex">
        <button type="button" onClick={onStartVoiceCall} className={action} aria-label="Voice call" title="Voice call">
          <Phone className="size-4" aria-hidden="true" />
          <span className="hidden lg:inline">Call</span>
        </button>
        <button type="button" onClick={onStartVideoCall} className={action} aria-label="Video call" title="Video call">
          <Video className="size-4" aria-hidden="true" />
          <span className="hidden lg:inline">Video</span>
        </button>
        <button
          type="button"
          onClick={onToggleSearch}
          className={cn(action, searchOpen && "border-ring bg-accent")}
          aria-label="Find in conversation"
          aria-pressed={searchOpen}
          title="Find"
        >
          <Search className="size-4" aria-hidden="true" />
          <span className="hidden lg:inline">Find</span>
        </button>
        <button type="button" onClick={onShowDetails} className={action} aria-label={detailsLabel} title={detailsLabel}>
          <Info className="size-4" aria-hidden="true" />
          <span className="hidden lg:inline">Info</span>
        </button>
      </div>

      {/* Phone: calls stay one tap away, the rest folds into a menu */}
      <div className="flex items-center gap-1 sm:hidden">
        <button type="button" onClick={onStartVoiceCall} aria-label="Voice call" className="grid size-10 place-items-center rounded-lg text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground">
          <Phone className="size-5" />
        </button>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger aria-label="More actions" className="grid size-10 place-items-center rounded-lg text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground">
            <MoreVertical className="size-5" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={6}
              className="z-50 min-w-44 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-[0_12px_32px_-12px_rgb(20_22_58/0.35)]"
            >
              <DropdownMenu.Item className={menuItem} onSelect={onStartVideoCall}>
                <Video className="size-4" aria-hidden="true" /> Video call
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onToggleSearch}>
                <Search className="size-4" aria-hidden="true" /> Find in conversation
              </DropdownMenu.Item>
              <DropdownMenu.Item className={menuItem} onSelect={onShowDetails}>
                <Info className="size-4" aria-hidden="true" /> {detailsLabel}
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}
