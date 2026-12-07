"use client";

import { forwardRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import Loader from "@/components/ui/Loader";

/* The sign-in pages are the station's front desk: the ink rail carries the
   ident on wide screens, the form sits on the studio ground. */

export function Wordmark({ className, onRail }: { className?: string; onRail?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Banter home"
      className={cn(
        "callsign inline-block text-[30px] font-black leading-none tracking-[0.04em] [font-variation-settings:'wdth'_62]",
        "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        onRail ? "text-rail-foreground focus-visible:ring-offset-rail" : "text-foreground",
        className
      )}
    >
      Banter
    </Link>
  );
}

const CAPABILITIES = ["Rooms", "DMs", "Voice & video", "Photos & files"];

interface AuthShellProps {
  /** Big call-sign line on the rail (wide screens only). */
  railHeadline: string;
  railLine: string;
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
}

export function AuthShell({ railHeadline, railLine, title, description, children }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh bg-background">
      <aside
        aria-hidden="true"
        className="rail-scope relative hidden flex-1 flex-col justify-between overflow-hidden bg-rail p-12 text-rail-foreground lg:flex"
      >
        <Wordmark onRail />
        <div className="max-w-xl">
          <p className="callsign text-[clamp(3rem,6vw,5.5rem)] font-black leading-[0.92] [font-variation-settings:'wdth'_62]">
            {railHeadline}
          </p>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-rail-muted">{railLine}</p>
        </div>
        <ul className="flex flex-wrap gap-2">
          {CAPABILITIES.map((c) => (
            <li
              key={c}
              className="callsign flex items-center gap-2 rounded-lg border border-rail-muted/40 px-3 py-1.5 text-[12px] font-extrabold text-rail-foreground"
            >
              <span className="size-2 rounded-full bg-online" />
              {c}
            </li>
          ))}
        </ul>
        {/* VU ticks along the foot of the rail */}
        <span className="pointer-events-none absolute inset-x-12 bottom-6 h-2 bg-[repeating-linear-gradient(90deg,hsl(var(--rail-muted)/0.35)_0_1px,transparent_1px_7px)]" />
      </aside>

      <main className="flex flex-1 flex-col justify-center px-5 py-12 sm:px-8 lg:w-[520px] lg:flex-none lg:px-14">
        <div className="mx-auto w-full max-w-sm">
          <Wordmark className="mb-10 lg:hidden" />
          <h1 className="callsign text-[34px] font-black leading-none">{title}</h1>
          {description && <div className="mt-3 text-[15px] text-muted-foreground">{description}</div>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

/** Centered status page (verify, check email, OAuth return). */
export function AuthStatus({
  icon: Icon,
  tone = "neutral",
  busy,
  title,
  children,
  footer,
}: {
  icon?: LucideIcon;
  tone?: "neutral" | "good" | "bad";
  busy?: boolean;
  title: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-5 py-12">
      <Wordmark className="mb-8" />
      <main className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <div
          className={cn(
            "mx-auto mb-6 grid size-16 place-items-center rounded-full",
            tone === "good" && "bg-online/15 text-online",
            tone === "bad" && "bg-destructive/10 text-destructive",
            tone === "neutral" && "bg-accent text-primary dark:text-foreground"
          )}
        >
          {busy ? <Loader size={32} /> : Icon && <Icon className="size-8" aria-hidden="true" />}
        </div>
        <h1 className="callsign text-[28px] font-black leading-tight">{title}</h1>
        <div className="mt-3 space-y-3 text-[15px] text-muted-foreground" aria-live="polite">
          {children}
        </div>
        {footer && <div className="mt-8 space-y-3 border-t border-border pt-6">{footer}</div>}
      </main>
    </div>
  );
}

export function AuthError({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="mb-6 flex items-start gap-3 rounded-lg border border-destructive/50 bg-card p-3.5">
      <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
      <p className="text-sm text-destructive">{children}</p>
    </div>
  );
}

export function AuthNotice({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="mb-6 rounded-lg border border-border bg-card p-3.5 text-sm text-foreground">
      {children}
    </div>
  );
}

interface AuthFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: React.ReactNode;
  /** Adds a show/hide toggle for password fields. */
  revealable?: boolean;
}

export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(function AuthField(
  { id, label, icon: Icon, error, hint, revealable, type, className, ...props },
  ref
) {
  const [shown, setShown] = useState(false);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-foreground">
        {label}
      </label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          ref={ref}
          id={id}
          type={revealable ? (shown ? "text" : "password") : type}
          aria-invalid={!!error || undefined}
          aria-describedby={[error && errorId, hint && hintId].filter(Boolean).join(" ") || undefined}
          className={cn(
            "block h-12 w-full rounded-lg border bg-card pl-10 text-base text-foreground placeholder:text-muted-foreground transition-colors",
            "focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring",
            revealable ? "pr-12" : "pr-3",
            error ? "border-destructive" : "border-input",
            className
          )}
          {...props}
        />
        {revealable && (
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {shown ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        )}
      </div>
      {hint && (
        <div id={hintId} className="mt-2">
          {hint}
        </div>
      )}
      {error && (
        <p id={errorId} className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
});

export function AuthSubmit({
  busy,
  children,
  disabled,
}: {
  busy?: boolean;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className="callsign flex h-12 w-full items-center justify-center rounded-lg bg-primary px-4 text-[15px] font-extrabold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
    >
      {busy ? <Loader size={22} color="hsl(var(--primary-foreground))" /> : children}
    </button>
  );
}

export function AuthDivider({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground" role="separator">
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
      {children}
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
    </div>
  );
}

/** Inline text link: underlined, foreground ink, never a bare colour. */
export const authLink =
  "font-semibold text-foreground underline decoration-ring/60 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm";

/** Full-width secondary action (e.g. "Back to sign in"). */
export const authSecondaryButton =
  "callsign flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-input bg-card px-4 text-[15px] font-extrabold text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
