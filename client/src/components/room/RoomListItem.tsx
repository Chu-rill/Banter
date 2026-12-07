import { Lock } from "lucide-react";
import { cn, formatListTime } from "@/lib/utils";
import { Room, RoomSummary } from "@/types";
import { Avatar } from "@/components/ui/Avatar";

interface RoomListItemProps {
  room: Room;
  summary?: RoomSummary;
  currentUserId?: string;
  selected: boolean;
  onClick: () => void;
}

function previewOf(room: Room, summary?: RoomSummary, me?: string) {
  const last = summary?.lastMessage;
  if (!last) {
    const n = room.participants?.length ?? 0;
    return room.description || `${n} ${n === 1 ? "member" : "members"} · no messages yet`;
  }
  const who = last.user.id === me ? "You" : last.user.username;
  let body = last.content || "";
  if (last.type === "MEDIA") {
    body =
      { IMAGE: "Photo", VIDEO: "Video", AUDIO: "Voice note", FILE: "File" }[
        last.mediaType || "FILE"
      ] ?? "Attachment";
  }
  if (last.type === "SYSTEM") return body;
  return `${who}: ${body}`;
}

export default function RoomListItem({
  room,
  summary,
  currentUserId,
  selected,
  onClick,
}: RoomListItemProps) {
  const unread = summary?.unreadCount ?? 0;
  const lit = unread > 0;
  const time = summary?.lastMessage?.createdAt;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "group flex w-full items-center gap-3 px-5 py-3 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        selected ? "bg-accent" : "hover:bg-secondary"
      )}
    >
      <Avatar name={room.name} src={room.profilePicture} seed={room.id} shape="room" size="lg" />

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span
            className={cn(
              "callsign truncate text-[17px] font-extrabold leading-tight",
              lit || selected ? "text-foreground" : "text-foreground/90"
            )}
          >
            {room.name}
          </span>
          {room.type === "PRIVATE" && (
            <Lock className="size-3.5 shrink-0 text-muted-foreground" aria-label="Private room" />
          )}
        </span>
        <span
          className={cn(
            "block truncate text-[13px] leading-snug [unicode-bidi:plaintext]",
            lit ? "font-semibold text-foreground" : "text-muted-foreground"
          )}
        >
          {previewOf(room, summary, currentUserId)}
        </span>
      </span>

      <span className="flex shrink-0 flex-col items-end gap-1 self-start pt-0.5">
        {time && (
          <time dateTime={time} className="text-xs tabular-nums text-muted-foreground">
            {formatListTime(time)}
          </time>
        )}
        {lit && (
          <span className="min-w-5 rounded-full bg-on-air px-1.5 text-center text-xs font-extrabold leading-5 text-on-air-foreground tabular-nums">
            {unread > 99 ? "99+" : unread}
            <span className="sr-only"> unread</span>
          </span>
        )}
      </span>
    </button>
  );
}
