import { AlertCircle, X } from "lucide-react";

interface ErrorBannerProps {
  message: string;
  onClose: () => void;
}

export default function ErrorBanner({ message, onClose }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-lg border border-on-air/60 bg-card px-3 py-2 text-sm text-foreground"
    >
      <AlertCircle className="size-4 shrink-0 text-on-air" aria-hidden="true" />
      <span className="flex-1">{message}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="text-muted-foreground hover:text-foreground">
        <X className="size-4" />
      </button>
    </div>
  );
}
