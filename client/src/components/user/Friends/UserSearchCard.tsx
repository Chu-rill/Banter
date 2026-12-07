import { UserPlus } from "lucide-react";
import { User } from "@/types";
import { Avatar } from "@/components/ui/Avatar";

interface UserSearchCardProps {
  searchUser: User;
  onSendRequest: (userId: string) => void;
}

export default function UserSearchCard({ searchUser, onSendRequest }: UserSearchCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-secondary">
      <Avatar name={searchUser.username} src={searchUser.avatar} seed={searchUser.id} size="md" />
      <span className="callsign min-w-0 flex-1 truncate text-[16px] font-extrabold">
        {searchUser.username}
      </span>
      <button
        type="button"
        onClick={() => onSendRequest(searchUser.id)}
        className="callsign inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[12px] font-extrabold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <UserPlus className="size-3.5" aria-hidden="true" />
        Add
      </button>
    </div>
  );
}
