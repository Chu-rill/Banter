import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/auth/AuthKit";

/* A broken link is dead air: the meter flatlines, and there's one obvious
   way back to where the talking is. */

export const metadata: Metadata = { title: "Dead air · Banter" };

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="rail-scope bg-rail">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-5 sm:px-8">
          <Wordmark onRail className="text-[26px]" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-16 sm:px-8">
        <h1 className="callsign text-[clamp(3.25rem,10vw,6rem)] font-black leading-[0.88] [font-variation-settings:'wdth'_62]">
          Dead air.
        </h1>
        <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
          Nothing is broadcasting at this address. The link may be old or mistyped.
        </p>

        {/* The flat meter: every tick at rest. */}
        <div aria-hidden="true" className="mt-10 flex h-8 max-w-md items-end gap-[3px]">
          {Array.from({ length: 48 }, (_, i) => (
            <span key={i} className="h-1 flex-1 rounded-full bg-border" />
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            href="/chat"
            className="callsign inline-flex h-12 items-center justify-center rounded-lg bg-primary px-6 text-[15px] font-extrabold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Back to your rooms
          </Link>
          <Link
            href="/"
            className="callsign inline-flex h-12 items-center justify-center rounded-lg border border-input bg-card px-6 text-[15px] font-extrabold text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Banter home
          </Link>
        </div>
      </main>
    </div>
  );
}
