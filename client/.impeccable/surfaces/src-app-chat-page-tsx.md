---
version: 1
slug: "src-app-chat-page-tsx"
primary_target: "src/app/chat/page.tsx"
related_targets: []
---

# Surface: /chat (the chat screen)

Mode: Operate. Audience: friend groups and clubs, desktop and phone. Job: pick up a conversation, see who's around, send something quick, and trust it went out. Scope: the whole /chat screen and the modals it opens. Login, register and landing adopt the world later.

Decisions: the colour-scheme picker is retired (light/dark, font size, high contrast and reduce motion stay). Reactions are deferred to a later pass (no backend yet). Rows rank by last activity using a new room-summaries socket event (last message plus unread count). Anti-goals: a Discord-style dark gamer server; corporate SaaS neutrality. Retired: the purple-to-blue gradient, gradient text, green own bubbles, unsupported user-count claims.

## Direction contract

THESIS: Every room is a live show: who is on the line, who is on air, and whether your message went out are visible at a glance. It refuses the category default of a neutral sidebar plus a pane of purple bubbles.

OWN-WORLD: Broadcast-blue sidebar (#1B1F6E), a cool light conversation pane (#EEF0F6) and white surfaces. Own bubbles are white on ink blue. On-air red (#E5382B) owns every live state and nothing else; warm yellow (#F2B705) marks creation. Names are set as call-signs in condensed Archivo caps, with body text in Archivo at normal width. Day separators are VU-tick rules, and reactions are chips. Dark mode is ink-blue night, not black.

STORY: A visitor sees which rooms are live and unread, opens one, sees who is on the line and who is typing, sends, and watches the mark go from hollow to filled. A failed send says so, with a Retry button.

FIRST VIEWPORT: On the left, a 336px blue sidebar: the BANTER call-sign plus the ON AIR lamp, search, Rooms/Friends tabs and New room, room rows ranked by last activity, and the user at the bottom. On the right, a white header with the room name as a call-sign, a member count and the Call/Video/Find/Info buttons; under it, the lines strip; then the messages; then the composer with Send as the primary action. On a phone, the room list is the home screen and a conversation is full-screen.

FORM: Phone-in Show, candidate 5 of 7 on the ordered list; seed:7d02f35e0fde31f4. Signature move: the lines board plus the ON AIR connection lamp. Raises: live rows update in place (split-flap); unread stays lit until seen (gate board); state is a mark in a fixed cell (timetable); one accent owns live states (metro); the conversation owns the phone screen (vertical feed).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
