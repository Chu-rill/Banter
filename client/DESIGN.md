---
name: Banter
description: Group and direct chat run like a phone-in show; who is on the line, who is on air, and whether your message went out.
colors:
  broadcast-blue: "#1B1F6E"
  studio-ground: "#EEF0F6"
  studio-white: "#FFFFFF"
  ink: "#14163A"
  ink-muted: "#5A5E80"
  ink-line: "#DADDEB"
  wash-blue: "#E6E8F7"
  wash-grey: "#E3E6F2"
  on-air-red: "#CC2B1F"
  signal-yellow: "#F2B705"
  line-green: "#1F9D57"
  rail-muted: "#B9BCE0"
  rail-raised: "#272B7C"
  rail-line: "#383C8A"
  night-ground: "#0E1030"
  night-card: "#171A45"
  night-wash: "#1F2352"
  night-line: "#262A5C"
  night-ink: "#ECEEF8"
  night-ink-muted: "#A3A8CC"
  night-primary: "#242989"
  night-rail: "#13165A"
  night-ring: "#A5AEE9"
  night-on-air: "#FF6B5E"
  night-line-green: "#34C77B"
  tile-sky: "#BFE3F5"
  tile-periwinkle: "#C9D4FF"
  tile-fog: "#D9DCEB"
  tile-lilac: "#E3D2FF"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.04em"
    fontVariation: "'wdth' 62"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 900
    lineHeight: 1.25
    letterSpacing: "0.02em"
    fontVariation: "'wdth' 68"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "0.02em"
    fontVariation: "'wdth' 68"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.45
  meta:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.375
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.02em"
    fontVariation: "'wdth' 68"
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  rail-width: "336px"
components:
  button-primary:
    backgroundColor: "{colors.broadcast-blue}"
    textColor: "{colors.studio-white}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "36px"
    padding: "0 16px"
  button-create:
    backgroundColor: "{colors.signal-yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  button-destructive:
    backgroundColor: "transparent"
    textColor: "{colors.on-air-red}"
    rounded: "{rounded.sm}"
    height: "40px"
    padding: "8px 16px"
  button-header-action:
    backgroundColor: "{colors.studio-white}"
    textColor: "{colors.broadcast-blue}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 12px"
  bubble-own:
    backgroundColor: "{colors.broadcast-blue}"
    textColor: "{colors.studio-white}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "8px 14px"
  bubble-other:
    backgroundColor: "{colors.studio-white}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "8px 14px"
  unread-badge:
    backgroundColor: "{colors.on-air-red}"
    textColor: "{colors.studio-white}"
    rounded: "{rounded.full}"
    height: "20px"
    padding: "0 6px"
  on-air-lamp:
    backgroundColor: "{colors.on-air-red}"
    textColor: "{colors.studio-white}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  room-row:
    backgroundColor: "{colors.broadcast-blue}"
    textColor: "{colors.studio-white}"
    typography: "{typography.title}"
    padding: "12px 20px"
  composer:
    backgroundColor: "{colors.studio-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "6px 6px 6px 8px"
  modal:
    backgroundColor: "{colors.studio-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
---

# Design System: Banter

## Overview

**Creative North Star: "The Phone-in Show"**

Every conversation is a live radio call-in. The broadcast-blue rail is the studio desk: station ident, the ON AIR connection lamp, and room rows ranked by last activity. The conversation pane is the cool, lit studio floor where the talk happens. The system exists to make three facts readable at a glance: who is on the line, who is on air (typing), and whether your message went out.

Density is that of a working chat client, not a showcase: 13 to 17px names and previews, 15px messages, flat white surfaces on a cool ground, a single saturated blue for structure and ownership. Colour is rationed by meaning. Red is the broadcast lamp and lights only for live states; yellow is the signal flag for creating something; green says someone is on the line. Everything else is ink blue on white or white on ink blue.

The world refuses a Discord-style dark gamer server (dark mode is ink-blue night, never black, never neon violet) and corporate SaaS neutrality (the rail is saturated blue, not grey). The purple-to-blue gradient, gradient text and green own bubbles are retired.

**Key Characteristics:**
- Broadcast-blue rail (336px desktop) against a cool light studio ground with white cards.
- Names and labels set as call-signs: Archivo condensed to wdth 68, in their own case (never all-caps).
- On-air red for live states only; signal yellow for creation only.
- Delivery mark in a fixed slot under the last own message.
- Flat surfaces; depth only for floating layers (menus, modal, the new-messages pill).

## Colors

A two-voice palette: broadcast blue and white carry the structure, with three rationed signal colours that each mean exactly one thing.

### Primary
- **Broadcast Blue** (#1B1F6E): the rail background, own message bubbles, the primary button (Send), selected tabs, header action icons and labels, focus rings in light mode. It is the brand's body colour, used in large fields rather than as a sprinkle.

### Secondary
- **On-Air Red** (#CC2B1F; night #FF6B5E): the live-state lamp. Typing ("On air · typing" chips and sublines), unread badges, the ON AIR connection lamp, the failed-send mark and ring, the "new messages" pill, and the character-limit warning. The light value is darkened from the comp's #E5382B to hold white text above 4.5:1.
- **Signal Yellow** (#F2B705) on ink text: creation actions (New room, Create a room) and the marker behind find-in-conversation matches.

### Tertiary
- **Line Green** (#1F9D57; night #34C77B): presence only, the dot for someone on the line.

### Neutral
- **Studio Ground** (#EEF0F6): the conversation pane and app background in light mode.
- **Studio White** (#FFFFFF): header, lines board, composer, other people's bubbles, cards, popovers, modal.
- **Ink** (#14163A): body text, and the text on every light tile and on yellow.
- **Ink Muted** (#5A5E80): timestamps, previews, sublines, placeholders.
- **Ink Line** (#DADDEB): hairline borders and dividers, the VU-tick day rule.
- **Wash Blue** (#E6E8F7) and **Wash Grey** (#E3E6F2): hover, selected and pressed fills.
- **Rail Muted** (#B9BCE0), **Rail Raised** (#272B7C), **Rail Line** (#383C8A): secondary text, raised fills and borders inside the rail, where surface tokens re-map so any component placed there reads on blue.
- **Night palette**: ground #0E1030, cards #171A45, washes #1F2352, lines #262A5C, ink #ECEEF8, muted ink #A3A8CC, rail #13165A, ring #A5AEE9.
- **Avatar tiles** (#BFE3F5, #C9D4FF, #D9DCEB, #E3D2FF, white with a 10% black inset ring): fallback initials, hashed by id, always ink text.

### Named Rules
**The Live Lamp Rule.** On-air red is reserved for live states: typing, unread, connection, failed send, new messages. It never fills a button, never decorates, never colours an avatar. Destructive actions are outlined red (50% red border, red text, 10% red hover wash), never filled.

**The Signal Flag Rule.** Signal yellow marks creation actions. Its one other use is the marker behind find matches. Avatar tiles, chips and status never use yellow or presence green.

**The Ink-Blue Night Rule.** Dark mode is ink-blue night (#0E1030 ground), never black and never a bright violet-blue. The dark primary and own bubble stay deep ink (#242989); the dark focus ring is light (#A5AEE9) so it reads on that ink. Because the dark primary nearly vanishes on the night ground (1.5:1), it is a fill only: anything drawn as a line or glyph (text cursor, selected or pressed outlines, drop-zone borders, spinners) uses the ring colour, which reads in both themes.

## Typography

**Display Font:** Archivo variable, width axis loaded (with system-ui)
**Body Font:** Archivo at normal width
**Label Font:** Archivo condensed (the call-sign voice)

**Character:** One family, two voices. Condensed lettering for names and short labels reads like station call-signs on a desk; normal-width Archivo carries reading text plainly.

### Hierarchy
- **Display** (900, 30px, line-height 1, wdth 62, tracking 0.04em): the Banter wordmark in the rail only.
- **Headline** (900, 28px desktop / 22px phone, 1.25, call-sign): the conversation name in the header. Empty and error states use the same voice at 20 to 24px; the modal title at 20px.
- **Title** (800, 17px, 1.25, call-sign): room names in rail rows.
- **Body** (400, 15px, 1.45): message text, max bubble width min(560px, 82%). The composer field is 16px / 22px so phones do not zoom.
- **Meta** (400 to 700, 13px): sender names above a run (bold, normal width), previews, sublines, system lines, lines-board names.
- **Label** (800, 11 to 13px, call-sign): ON AIR lamp, "On the line", day separators, tabs, Send, New room, the new-messages pill.

### Named Rules
**The Call-Sign Rule.** Room names, the header title, the wordmark and short live labels are set in the call-sign voice (wdth 68, in their own case, no extra tracking). Nothing in the app is set in all-caps: it read as shouting. At label sizes (14px and under) the width opens to 90 so mixed-case labels stay legible. Running text and people's names inside messages stay normal width.

**The No Eyebrow Rule.** No small label sits above a heading. Status text lives beside or below the name it describes (the "Lines open" ident under the wordmark, the subline under the header title).

## Layout

Desktop is a two-column split: a fixed 336px rail on the left, the conversation on the right as a vertical stack of header, lines board, scrolling messages and composer. Below the md breakpoint (768px) the room list is the home screen at full width and an open conversation takes the whole screen, with a back arrow in the header.

Spacing runs on a 4px grid. The rail uses a 20px gutter; the pane uses 16px on phones and 24px from md up. Messages from one sender group into runs: 12px before a new run, 4px between bubbles inside it; only the first bubble of a run carries avatar, name and time, and only the last own bubble carries the delivery mark. Header actions show icon plus label from lg (1024px), icon only from sm, and fold into a menu (keeping Call) on phones.

## Elevation & Depth

Flat by default. Surfaces separate by tone (white on the cool ground, raised blue inside the blue rail) and 1px hairlines, not shadows. Shadow appears only on layers that float over content, always tinted with ink blue rather than black.

### Shadow Vocabulary
- **Menu** (`box-shadow: 0 12px 32px -12px rgb(20 22 58 / 0.35)`): dropdown menus in the header and rail.
- **Modal** (`box-shadow: 0 24px 64px -24px rgb(11 13 38 / 0.55)`): the dialog, over a #0B0D26 scrim at 55%.
- **Live pill** (`box-shadow: 0 8px 20px -8px hsl(var(--on-air) / 0.7)`): the floating new-messages pill.
- **Lamp halo** (`box-shadow: 0 0 0 3px hsl(var(--on-air) / 0.22)`): the dot of a person on air; the ON AIR lamp's dot carries a 30% white halo.

### Named Rules
**The Flat Studio Rule.** Anything that sits in the layout is flat. Only menus, the modal and the live pill lift.

## Shapes

Soft rectangles throughout. Controls and chips use 8px corners, the Send button, room avatars and menus 12px, bubbles, the composer and the modal 16px. Rooms are rounded squares and people are circles, everywhere an avatar appears. Badges and the new-messages pill are full pills. Day separators are VU-tick rules: 1px ticks every 6px in the line colour, flanking a call-sign date.

## Components

### Buttons
- **Shape:** gently rounded (6 to 12px by size).
- **Primary:** broadcast blue with white text; Send is a call-sign label, 36px tall, 16px side padding. Hover drops to 90% opacity; disabled sits at 40%.
- **Create:** signal yellow with ink text, call-sign, plus icon; hover darkens 5%. Only for making something new.
- **Destructive:** outlined red, transparent fill, red text; hover adds a 10% red wash. Never filled.
- **Header action:** white card, hairline border, blue icon and bold label (light ink in dark mode); pressed (Find open) gains a blue border and wash.
- **Focus:** 2px ring in the ring colour, offset 2px on primary actions, inset on full-width rows.
- **Legacy:** the `gradient` variant is an alias of primary; gradients are retired.

### Chips
- **Lines chip:** 8px corners, hairline border, green presence dot, name, then a muted call-sign "On the line". On air it turns to a red border, red text, a haloed red dot and "On air · typing". Live people sort first; five show, then "+N more on the line".
- **Count badges:** red pills with white tabular numbers, 20px tall, for unread only (99+ cap).

### Cards / Containers
- **Corner Style:** 16px for modal and composer, 12px for menus and file cards.
- **Background:** white on the cool ground; raised blue inside the rail.
- **Shadow Strategy:** flat; see Elevation.
- **Border:** 1px ink line.
- **Internal Padding:** 20px modal sides, 16px title bar, 6px menu inset.

### Inputs / Fields
- **Composer:** a 16px-rounded white tray holding attach and emoji tool buttons (36px, 8px corners), the auto-growing textarea (to 160px) and Send. Focus moves the tray border to the ring colour. A remaining-characters count appears from 1,800 characters and turns red at 50 left.
- **Rail search:** 40px, 8px corners, raised blue fill with no border until focus.

### Navigation
- **Rail:** wordmark and "Lines open" ident, ON AIR lamp, Rooms/Friends tabs (call-sign, selected fill is the rail's white primary), New room, search, room rows, and the user bar at the foot.
- **Room row:** 44px room avatar, call-sign name at 17px, one-line preview "Who: text", time top right. Unread rows bold the preview and show the red badge; selected rows take the accent fill.

### Messages
- **Own bubble:** broadcast blue (deep ink at night), white text, right-aligned.
- **Other bubble:** white with a hairline border, ink text, 36px avatar beside the first of a run.
- **Delivery mark:** a 10px ring in a fixed slot under the last own bubble. Hollow muted ring: sending. Filled blue (light ink at night): sent, with the time. Red ring struck through: failed, the bubble gains a red ring, and the line reads "Not sent · Retry".
- **System notice:** joins, leaves and removals are notices from the room, not people. A centred muted pill (12px, border, icon for what happened, the event in semibold, then the time) between hairline rules across the thread, so it never reads as a bubble. Own messages always sit on the right and everyone else's on the left, in rooms and DMs alike.

### On-Air Lamp (signature)
The connection lamp beside the wordmark. Connected: a red block with a haloed white dot and "ON AIR". Disconnected: an outlined, dimmed block reading "OFF AIR · RECONNECTING". It is announced politely to screen readers.

### Modal
One dialog surface: white, 16px corners, hairline title bar with a call-sign title and a close button, optional tab row (call-sign tabs, blue selected fill, red counts), scrolling body, optional footer. Opens with a 160ms scrim fade and a 200ms 8px rise on cubic-bezier(0.16, 1, 0.3, 1).
The body pads 20px to match the title bar; `flush` drops it for edge-to-edge lists. A permanent action (delete a room, remove a member) confirms inline inside the dialog, naming the thing and the consequence, never with a second dialog.

- **Notifications:** react-hot-toast wears the card: card surface and text, hairline border, the menu shadow, 12px corners. Success uses the online green; errors use destructive red.

- **Loading:** one loader everywhere, the level meter (`components/ui/Loader.tsx`): four rounded bars in the ring colour bouncing from the centre line like a live mic input, 0.9s per bounce, staggered so it never opens flat. Under reduced motion it rests as a still meter. When a visible line says what is loading, the meter is silent to screen readers and the line carries the status.

### Moments
- **First room:** with no rooms yet, the rail lists up to five public rooms, busiest first, each with a one-tap Join; "Start your own" and "Add a friend" follow as quiet buttons, because the yellow New room already sits above.
- **Back on air:** after a reconnect, the off-air bar gives way for 3.5s to a card-toned bar with a green dot: "Back on air. Anything you sent while you were away is going out now."
- **Caller on the line:** an incoming call is the one card that lights fully red at the top: a red "Caller on the line" badge, the caller's avatar in a slow red ring, their name as a call-sign, "is calling in". Accept and Decline stay plain.
- **Dead air:** the 404. Rail header, "Dead air." as a display call-sign, a flat meter of resting ticks, and two ways back.
- Conversations anchor to the composer: a short history sits at the bottom, not the top.

## Do's and Don'ts

### Do:
- **Do** keep on-air red (#CC2B1F) for typing, unread, the connection lamp, failed sends and the new-messages pill.
- **Do** outline destructive actions in red (50% border, red text) and keep them unfilled.
- **Do** reserve signal yellow (#F2B705) for creation actions, with ink text on it.
- **Do** set room names, titles and short labels as call-signs (Archivo wdth 68, own case; wdth 90 at 14px and under).
- **Do** show delivery as a mark in a fixed slot: hollow sending, filled sent, struck red failed with "Not sent · Retry".
- **Do** draw avatar fallbacks from the five light tiles with ink initials; rooms square, people round.
- **Do** keep dark mode on the ink-blue night ground (#0E1030) with the deep-ink primary (#242989) and light ring (#A5AEE9).

### Don't:
- **Don't** fill a button, avatar or decoration with on-air red.
- **Don't** use yellow or presence green for avatar tiles, chips or anything that isn't creation or presence.
- **Don't** use gradient fills or gradient text; the purple-to-blue gradient is retired. (The VU-tick pattern and the lines board's edge fade-out mask are drawn with gradient functions and stay.)
- **Don't** make dark mode black, or brighten the primary into a violet-blue; that is the Discord look the product rejects.
- **Don't** put a small label above a heading.
- **Don't** colour own bubbles green or purple.
- **Don't** add shadows to anything that sits in the layout.
