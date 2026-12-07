# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two overlapping groups, both confirmed:

- **Friend groups** hanging out casually: chatting, sharing images and media, and jumping on voice or video calls. Mostly in DMs and small private rooms.
- **Communities and clubs** (interest groups, classes, clubs) organising in public and private rooms, with members who join, request access and come and go.

Both use it in the browser, on desktop and on phones.

## Product Purpose

Banter is one place for a group to talk in real time: rooms and direct messages, typing indicators, file and media sharing, and voice and video calls. It succeeds when a group chooses to hang out here, and when talking in it feels as quick and easy as the conversation itself.

## Positioning

**Playful and witty.** The name is the brief: light-hearted, quick, a little cheeky. Reactions and replies matter more than threads, admin and enterprise structure. Banter should not feel like a work tool (Slack), a sprawling server (Discord) or a phone-number messenger (WhatsApp).

## Operating Context

- Conversations happen in **rooms** (public or private, with join requests, members, an owner and room details) and in **direct messages** between friends.
- There is a **friend system**: requests, accepting them and removing friends.
- **Calls** run over WebRTC, as voice or video, with incoming-call notifications app-wide.
- **Files**: images, video, audio and documents can be shared in a conversation.
- **Sign-in**: email and password with email verification, or Google OAuth.

## Capabilities and Constraints

- Stack: Next.js (App Router) with Tailwind CSS v4, Radix primitives, Socket.IO for real-time, and a NestJS backend (`../server`).
- The message character limit is 2000.
- Message reactions exist as a component (`src/components/chat/ChatReactions.tsx`) but are not yet wired in. Replies do not exist yet.
- The theme customizer offers light, dark and system modes, font size, high contrast and reduce motion.
- The colour-scheme picker is retired. The brand owns the palette. Light/dark, font size, high contrast and reduce motion remain.

## Brand Commitments

- The name **Banter** is fixed.
- **Light and dark themes** both stay supported.
- No other visual element is binding. The purple-to-blue gradient, the chat-bubble logo mark and Manrope may all be replaced.

## Evidence on Hand

- No real user counts, testimonials or press exist. The landing and login pages currently claim "Join millions" and "+12k". These are unsupported, and future work must not repeat or invent such numbers.
- Assets: `public/` (favicon; the OG image is referenced as `/og-image.png`).

## Product Principles

1. **Conversation first.** Every screen exists to get people talking or to keep them talking. Management and settings stay out of the way.
2. **Wit over noise.** Personality lives in the voice, the reactions and the small moments, not in decoration or visual effects.
3. **Trust the send.** People must always know whether their message went out, and who is there.
4. **One app, two crowds.** A small friend group and a busy club room both feel at home. Neither is an afterthought.
