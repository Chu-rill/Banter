import { FriendsTab } from "./FriendsPanel";
import { cn } from "@/lib/utils";
import { onTabListKeyDown } from "@/lib/tabs";

interface Tab {
  id: FriendsTab;
  label: string;
  icon: React.ElementType;
  count: number;
}

interface FriendsTabsProps {
  activeTab: FriendsTab;
  setActiveTab: (tab: FriendsTab) => void;
  tabs: Tab[];
}

export default function FriendsTabs({ activeTab, setActiveTab, tabs }: FriendsTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Friends"
      className="flex gap-1 px-5 pb-2"
      onKeyDown={(e) =>
        onTabListKeyDown(e, tabs.map((t) => t.id), activeTab, setActiveTab, (t) => `friends-tab-${t}`)
      }
    >
      {tabs.map(({ id, label, count }) => (
        <button
          key={id}
          id={`friends-tab-${id}`}
          type="button"
          role="tab"
          aria-selected={activeTab === id}
          aria-controls="friends-panel"
          tabIndex={activeTab === id ? 0 : -1}
          onClick={() => setActiveTab(id)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            activeTab === id
              ? "bg-secondary text-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {label}
          {count > 0 && (
            <span
              className={cn(
                "min-w-5 rounded-full px-1.5 text-center text-[11px] font-extrabold leading-[18px] tabular-nums",
                id === "pending"
                  ? "bg-on-air text-on-air-foreground"
                  : "bg-card text-foreground"
              )}
            >
              {count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
