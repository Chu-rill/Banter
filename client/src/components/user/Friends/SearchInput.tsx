import { Search } from "lucide-react";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  placeholder?: string;
}

export default function SearchInput({ value, onChange, onSearch, placeholder }: SearchInputProps) {
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch();
      }}
      className="flex gap-2"
    >
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder || "Search people"}
        className="h-10 min-w-0 flex-1 rounded-lg border border-transparent bg-secondary px-3 text-[15px] text-foreground placeholder:text-muted-foreground focus:border-input focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Search"
        className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--rail))]"
      >
        <Search className="size-4" />
      </button>
    </form>
  );
}
