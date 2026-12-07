import { Check, X, UserMinus } from "lucide-react";
import { FriendEntry, User } from "@/types";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

interface FriendCardProps {
  friendship: FriendEntry;
  currentUser: User | null;
  selected?: boolean;
  onRespond: (friendshipId: string, action: "accept" | "decline") => void;
  onRemove: (friendshipId: string) => void;
  onMessage: (friend: User) => void;
}

const smallButton =
  "grid size-8 place-items-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function FriendCard({
  friendship,
  currentUser,
  selected,
  onRespond,
  onRemove,
  onMessage,
}: FriendCardProps) {
  const friend = friendship.friend;
  const isPending = friendship.status === "PENDING";
  const isIncoming = isPending && friendship.receiverId === currentUser?.id;
  const isOutgoing = isPending && friendship.senderId === currentUser?.id;
  const isFriend = friendship.status === "ACCEPTED";

  const status = isIncoming
    ? "Wants to be friends"
    : isOutgoing
      ? "Request sent"
      : friend?.isOnline
        ? "On the line"
        : "Offline";

  const identity = (
    <>
      <span className="relative">
        <Avatar name={friend?.username} src={friend?.avatar} seed={friend?.id} size="md" />
        {isFriend && friend?.isOnline && (
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-[hsl(var(--rail))] bg-online"
          />
        )}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="callsign block truncate text-[16px] font-extrabold leading-tight">
          {friend?.username}
        </span>
        <span
          className={cn(
            "block truncate text-[13px]",
            isIncoming ? "font-semibold text-foreground" : "text-muted-foreground"
          )}
        >
          {status}
        </span>
      </span>
    </>
  );

  return (
    <div
      className={cn(
        "group flex items-center gap-2 pr-3 transition-colors",
        selected ? "bg-accent" : "hover:bg-secondary"
      )}
    >
      {isFriend ? (
        <button
          type="button"
          onClick={() => onMessage(friend)}
          aria-current={selected ? "true" : undefined}
          aria-label={`Message ${friend?.username}`}
          className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        >
          {identity}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-5">{identity}</div>
      )}

      {isIncoming && (
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => onRespond(friendship.friendshipId, "accept")}
            aria-label={`Accept ${friend?.username}`}
            title="Accept"
            className={cn(smallButton, "bg-primary text-primary-foreground hover:opacity-90")}
          >
            <Check className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => onRespond(friendship.friendshipId, "decline")}
            aria-label={`Decline ${friend?.username}`}
            title="Decline"
            className={cn(smallButton, "text-muted-foreground hover:bg-accent hover:text-foreground")}
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {isFriend && (
        <button
          type="button"
          onClick={() => onRemove(friendship.friendshipId)}
          aria-label={`Remove ${friend?.username} as a friend`}
          title="Remove friend"
          className={cn(
            smallButton,
            "text-muted-foreground opacity-0 hover:bg-accent hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
          )}
        >
          <UserMinus className="size-4" />
        </button>
      )}
    </div>
  );
}
