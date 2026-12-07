interface EmptyStateProps {
  icon: React.ElementType;
  message: string;
  /** One clear next step, e.g. "Find people". */
  action?: { label: string; onClick: () => void };
}

export default function EmptyState({ icon: Icon, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-5 py-10 text-center text-muted-foreground">
      <Icon className="size-6" aria-hidden="true" />
      <p className="max-w-[30ch] text-sm">{message}</p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="callsign mt-2 rounded-lg bg-primary px-3 py-2 text-[13px] font-extrabold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
