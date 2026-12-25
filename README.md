# Alfaaz Platform — My Words Matter

Official web application for **Alfaaz Platform** (*A delegation · A voice · A movement*) — an independent youth media, satire, public speaking, workshop, and live cultural collective.

## Features

- **Obsidian & Crimson Editorial Design**: Matches the official Alfaaz flaming-microphone emblem with full dark/light mode support, `Cinzel` serif display typography, and frosted glass surfaces.
- **Interactive Stage Experience**: Opening logo curtain that smoothly docks into the sticky glass header on scroll, plus a pointer-reactive 3D stage microphone.
- **Events & Culture Showcase**: Interactive photography showcase for Stand-ups, Qawwali, Cyphers, Slam Poetry, Intellectual Debates, and Delegate Forums.
- **Enquiry & Collaboration Portal**: Dedicated tabs for **Workshops & MUN**, **Event & Culture**, and **General Enquiry**, each with a **Your Message** box, live validation, UTM attribution, confirmation modal, and email delivery to `Harshit.sa99@gmail.com`.
- **Site Search & Accessibility**: `Ctrl+K` / `Cmd+K` search modal, skip-to-content link, scroll progress bar, expandable FAQ, cookie banner, floating quick contacts, and print stylesheet.
- **Security & Performance**:
  - Bot/scraper user-agent blocking, exploit-path probe blocking, and automatic IP cooldown for repeated abuse.
  - Signed one-time form tokens, dwell-time checks, honeypot field, math human verification, spam-link throttling, and sliding-window rate limits.
  - Network-aware, GPU-composited loading screen optimized for slow and offline connections.
  - Localized India-only 404 screen (English, हिन्दी, Español, Français, العربية with RTL, Deutsch) with auto-language detection and retry check.

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

## Production Build

```bash
npm run build
npm run start
```

## Environment Variables

Configure these in your hosting secrets (never commit real secrets):

- `CONTACT_RECIPIENT_EMAIL` — Destination inbox for enquiry notifications (default: `Harshit.sa99@gmail.com`).
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` — Optional SMTP configuration for automatic email dispatch.
- `SESSION_SECRET` — Secret key for signing form and human-check tokens across restarts.
