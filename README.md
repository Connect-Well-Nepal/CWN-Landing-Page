# Connect Well Nepal — Landing Page

The public marketing and educational website for **Connect Well Nepal**, deployed on GitHub Pages at [https://www.connectwellnepal.org/](https://www.connectwellnepal.org/).

> **Separate applications:** Patient/clinician accounts, appointments, messaging, and admin verification live in the dedicated **Connect Well Nepal** web & Android repository (`Connect-Well-Nepal/connect-well-nepal`), not on this public landing page.

## Pages included

- **`index.html`** — Overview, care pathway video walkthrough (`care-walkthrough-v2.mp4`), sourced 2024–25 Nepal MICS mental-health data bars, and quick links.
- **`care.html`** — How online chat/call care and direct in-person clinic visit requests work (clearly noting invite-only testing status).
- **`resources.html`** — 6 bilingual health guides with live search, category filters, `localStorage` bookmarking, and an accessible `<dialog>` reader, plus 4 no-account practice tools:
  - Guided Breathing Timer (`4-4-4-4`, `4-7-8`, `4-2-4`)
  - 5-4-3-2-1 Grounding Check-In
  - Private Mood Log (stored only in your browser)
  - 25/5 Focus & Study Timer
- **`partnerships.html`** — School, college, hospital, and clinic readiness checklists and partnership workflow.
- **`sathi.html`** — Interactive, local, privacy-first ConnectWell Sathi guide preview (bilingual, never stores messages, instant emergency routing to Nepal helplines).
- **`contact.html`** — Validated inquiry form that prepares a ready-to-send `mailto:connectwellnepal@gmail.com` email draft and copyable preview (no medical or student records). If a CORS-enabled `<meta name="cwn-api-base">` endpoint is configured in the future, it can POST inquiries directly.
- **`emergency.html`** — Verified Nepal emergency contacts (`102`, `100`, `101`, `1166`).

## Features

- Full **English / नेपाली (`EN` / `नेपाली`)** language switcher persisted in `localStorage`.
- **Light / Dark theme toggle** persisted in `localStorage`.
- Custom illustrations in `assets/` (`partnerships.jpg`, `telehealth.jpg`, `wellbeing.jpg`).
- Keyboard-accessible mobile menu, scroll progress indicator, reveal animations respecting `prefers-reduced-motion`, Open Graph metadata, and canonical URLs.

## Local Development

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## License

© 2026 Connect Well Nepal. All rights reserved.

## Private integrated landing preview (pilot/flutter-entry)

This branch is for Firebase staging only, mounted at `/welcome/` beside the real Flutter app at `/`. All desktop/mobile account links navigate directly to the same-origin Flutter entry; there is no separate browser Firebase project, login script or fake member dashboard. The invitation system in the app decides eligibility and roles. Do not publish this branch to the public custom domain until the production app route, provider approval and data safeguards are ready.
