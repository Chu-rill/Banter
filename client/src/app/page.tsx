"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Wordmark } from "@/components/auth/AuthKit";
import LinesBoard from "@/components/chat/LinesBoard";
import ChatMessageItem from "@/components/chat/ChatMessageItem";
import { MessageWithUser, User } from "@/types";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";

/* The front page of the station. Same world as the chat: ink rail, studio
   ground, call-sign lettering, red only for what's live. */

const signalButton =
  "callsign inline-flex h-12 items-center justify-center rounded-lg bg-signal px-6 text-[15px] font-extrabold text-signal-foreground transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const outlineButton =
  "callsign inline-flex h-12 items-center justify-center rounded-lg border border-input bg-card px-6 text-[15px] font-extrabold text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const RUNNING_ORDER = [
  {
    slot: "Rooms",
    line: "Public or private rooms for your club, class or crew. Private rooms take join requests, so you decide who's in.",
  },
  {
    slot: "DMs",
    line: "Add friends and message them one to one, away from the group.",
  },
  {
    slot: "Live",
    line: "See who's on the line and who's typing as it happens. Rooms with unread messages stay lit until you open them.",
  },
  {
    slot: "Calls",
    line: "Start a voice or video call from any room or DM when typing isn't enough.",
  },
  {
    slot: "Files",
    line: "Drop photos, video, audio and documents straight into the conversation.",
  },
];

/* ---------- the studio monitor: a live slice of a real room ---------- */

const person = (id: string, username: string): User => ({
  id,
  username,
  email: "",
  isOnline: true,
});
const ada = person("ada", "Ada");
const kemi = person("kemi", "Kemi");
const femi = person("femi", "Femi");
const you = person("you", "You");

function line(
  id: string,
  user: User,
  content: string,
  minsAgo: number,
): MessageWithUser {
  return {
    id,
    roomId: "demo",
    userId: user.id,
    user,
    senderId: user,
    receiverId: user,
    type: "TEXT",
    content,
    createdAt: new Date(Date.now() - minsAgo * 60_000).toISOString(),
    isRead: true,
  };
}

function StudioMonitor() {
  // One authored moment: Kemi goes on air, then her line lands.
  const [landed, setLanded] = useState(false);
  const [script] = useState(() => [
    line("1", ada, "Pitch is booked for 10. Who's in?", 14),
    line("2", femi, "In, Bringing two balls this time", 12),
    line("3", you, "Count me in", 9),
  ]);
  const [reply] = useState(() => line("4", kemi, "I'll bring the snacks", 0));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLanded(true);
      return;
    }
    // On air for a beat, then the line lands and holds; repeat.
    const t = window.setTimeout(
      () => setLanded((v) => !v),
      landed ? 4200 : 2600,
    );
    return () => window.clearTimeout(t);
  }, [landed]);

  const messages = landed ? [...script, reply] : script;

  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-border bg-background shadow-[0_24px_64px_-32px_rgb(11_13_38/0.45)]"
    >
      <div className="flex items-center gap-3 border-b border-border bg-card px-5 py-3.5">
        <Avatar
          name="Saturday 5-a-side"
          seed="demo-room"
          shape="room"
          size="md"
        />
        <div className="min-w-0">
          <p className="callsign truncate text-[22px] font-black leading-tight">
            Saturday 5-a-side
          </p>
          <p className="text-[13px] text-muted-foreground">
            6 members · 3 on the line
          </p>
        </div>
      </div>
      <LinesBoard
        people={[ada, kemi, femi, you]}
        typingIds={landed ? [] : ["kemi"]}
        meId="you"
        variant="room"
      />
      <div className="space-y-0 px-5 pb-5 pt-2">
        {messages.map((m, i) => (
          <div
            key={m.id}
            className={cn(
              i === 3 &&
                "motion-safe:animate-[monitor-land_420ms_cubic-bezier(0.16,1,0.3,1)]",
            )}
          >
            <ChatMessageItem
              message={m}
              isOwn={m.userId === "you"}
              showHeader
              showStatus={m.userId === "you"}
            />
          </div>
        ))}
      </div>
      <div className="border-t border-border bg-background px-5 pb-5 pt-3">
        <div className="flex h-11 items-center justify-between rounded-2xl border border-input bg-card gap-3 pl-4 pr-1.5 text-[15px] text-muted-foreground">
          <span className="min-w-0 truncate">
            Say something to Saturday 5-a-side…
          </span>
          <span className="callsign grid h-8 place-items-center rounded-xl bg-primary px-3.5 text-[13px] font-extrabold text-primary-foreground">
            Send
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- page ---------------------------------- */

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="rail-scope sticky top-0 z-40 bg-rail">
        <nav
          aria-label="Main"
          className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-5 sm:px-8"
        >
          <Wordmark onRail className="text-[26px]" />
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
              className="grid size-10 place-items-center rounded-lg text-rail-muted transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isDark ? (
                <Sun className="size-[18px]" />
              ) : (
                <Moon className="size-[18px]" />
              )}
            </button>
            <Link
              href="/login"
              /* Below 380px the hero's own Sign in sits right underneath. */
              className="callsign whitespace-nowrap rounded-lg px-3 py-2 max-[379px]:hidden text-[14px] font-extrabold text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="callsign whitespace-nowrap rounded-lg bg-signal px-3.5 py-2 text-[14px] font-extrabold text-signal-foreground transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Get started
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-24">
          <div>
            <h1 className="callsign text-[clamp(3.25rem,9vw,6rem)] font-black leading-[0.9] [font-variation-settings:'wdth'_62] [text-wrap:balance]">
              The lines are open.
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Banter is where your group talks in real time: rooms for the crew,
              DMs for the side chat, and voice or video when typing isn&apos;t
              enough.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/register" className={signalButton}>
                Create your account
              </Link>
              <Link href="/login" className={outlineButton}>
                Sign in
              </Link>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">Free to use.</p>
          </div>
          {/* Client-only: its clock times come from the visitor's own clock. */}
          {mounted ? (
            <StudioMonitor />
          ) : (
            <div className="aspect-[4/3.4] rounded-2xl border border-border bg-card" />
          )}
        </section>

        {/* Running order */}
        <section
          aria-labelledby="running-order"
          className="border-t border-border bg-card"
        >
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <h2
              id="running-order"
              className="callsign max-w-2xl text-[clamp(2.25rem,5vw,3.75rem)] font-black leading-[0.95] [font-variation-settings:'wdth'_62]"
            >
              What&apos;s on the line
            </h2>
            <dl className="mt-12">
              {RUNNING_ORDER.map((row) => (
                <div
                  key={row.slot}
                  className="grid gap-2 py-6 sm:grid-cols-[12rem_1fr] sm:gap-8 [background:repeating-linear-gradient(90deg,hsl(var(--border))_0_1px,transparent_1px_6px)_top/100%_1px_no-repeat]"
                >
                  <dt className="callsign text-[26px] font-black leading-none text-primary dark:text-foreground">
                    {row.slot}
                  </dt>
                  <dd className="max-w-[60ch] text-[17px] leading-relaxed text-muted-foreground">
                    {row.line}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Sign-off */}
        <section aria-labelledby="sign-off" className="rail-scope bg-rail">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-20 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:py-24">
            <h2
              id="sign-off"
              className="callsign max-w-3xl text-[clamp(2.5rem,6vw,4.75rem)] font-black leading-[0.92] text-rail-foreground [font-variation-settings:'wdth'_62] [text-wrap:balance]"
            >
              Get your crew on the line.
            </h2>
            <div className="flex flex-col items-start gap-3">
              <Link
                href="/register"
                className={cn(signalButton, "focus-visible:ring-offset-rail")}
              >
                Create your account
              </Link>
              <p className="text-sm text-rail-muted">Free to use.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Wordmark className="text-[24px]" />
          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm"
          >
            {[
              ["Privacy", "/privacy"],
              ["Terms", "/terms"],
              ["Support", "/support"],
              ["Docs", "/docs"],
            ].map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className="rounded-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
