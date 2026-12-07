"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { onTabListKeyDown } from "@/lib/tabs";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  /** Read by screen readers; shown under the title when `showDescription`. */
  description?: string;
  showDescription?: boolean;
  size?: "sm" | "md" | "lg";
  /** Sits between the title bar and the scrolling body (tabs, for example). */
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Drop the body's padding for edge-to-edge content such as long lists. */
  flush?: boolean;
}

const WIDTHS = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-2xl" };

/**
 * The one dialog surface for /chat: Esc and outside-click close it, focus is
 * trapped, and it is announced as a dialog. Built on @radix-ui/react-dialog.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  showDescription,
  size = "md",
  header,
  footer,
  children,
  className,
  flush,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#0B0D26]/55 data-[state=open]:animate-[modal-fade_160ms_ease-out]" />
        <Dialog.Content
          {...(!description && { "aria-describedby": undefined })}
          className={cn(
            "fixed z-50 flex max-h-[min(90dvh,760px)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground",
            "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
            "shadow-[0_24px_64px_-24px_rgb(11_13_38/0.55)] focus:outline-none",
            "data-[state=open]:animate-[modal-rise_200ms_cubic-bezier(0.16,1,0.3,1)]",
            WIDTHS[size],
            className
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="min-w-0">
              <Dialog.Title className="callsign truncate text-xl font-black leading-tight">
                {title}
              </Dialog.Title>
              {description && (
                <Dialog.Description
                  className={cn("mt-0.5 text-sm text-muted-foreground", !showDescription && "sr-only")}
                >
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label="Close"
              className="-mr-1.5 grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-5" />
            </Dialog.Close>
          </div>
          {header}
          <div className={cn("min-h-0 flex-1 overflow-y-auto scrollbar-thin", !flush && "px-5 py-5")}>{children}</div>
          {footer && <div className="border-t border-border px-5 py-3">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Tabs row for use in Modal's `header` slot. */
export function ModalTabs<T extends string>({
  tabs,
  active,
  onChange,
  label,
  idBase,
}: {
  tabs: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
  label: string;
  /** Shared with the panel: wrap the content in <ModalTabPanel idBase=…>. */
  idBase: string;
}) {
  const tabId = (id: T) => `${idBase}-tab-${id}`;
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex gap-1 border-b border-border px-5 py-2"
      onKeyDown={(e) => onTabListKeyDown(e, tabs.map((t) => t.id), active, onChange, tabId)}
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          id={tabId(t.id)}
          type="button"
          role="tab"
          aria-selected={active === t.id}
          aria-controls={`${idBase}-panel`}
          tabIndex={active === t.id ? 0 : -1}
          onClick={() => onChange(t.id)}
          className={cn(
            "callsign inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            active === t.id
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          )}
        >
          {t.label}
          {!!t.count && (
            <span className="min-w-5 rounded-full bg-on-air px-1.5 text-center text-[11px] leading-[18px] text-on-air-foreground tabular-nums">
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/** The panel for a ModalTabs row; pass the same idBase and active tab. */
export function ModalTabPanel({
  idBase,
  active,
  children,
}: {
  idBase: string;
  active: string;
  children: React.ReactNode;
}) {
  return (
    <div role="tabpanel" id={`${idBase}-panel`} aria-labelledby={`${idBase}-tab-${active}`}>
      {children}
    </div>
  );
}
