# Connect Well Nepal — Landing Page

The public website for **Connect Well Nepal**, deployed on GitHub Pages at [https://www.connectwellnepal.org/](https://www.connectwellnepal.org/).

## What’s included

- **Honest pre-launch care overview**: Explains online chat/video/voice visits and direct in-person clinic visit requests without requiring an online visit first, plus clear invite-only account status.
- **Interactive self-care tools (no account required)**:
  - **Guided Breathing Timer** — Box Breathing (`4-4-4-4`) and Calming (`4-7-8`) with animated pacing, cycle counter, pause/resume, and reset.
  - **5-4-3-2-1 Grounding Check-In** — Step-by-step interactive grounding exercise with progress tracking.
- **Searchable Health Guides Library**:
  - 6 practical student & family guides across Mental Wellness, Everyday Care, Heart Health, and Nutrition.
  - Live search, category filter chips, local browser bookmarking (`localStorage`), and an accessible reader modal (`<dialog>`) with one-click text copy.
- **ConnectWell Sathi Preview**: Interactive, rule-based local navigation guide (non-diagnostic, privacy-first, never saves messages) with instant emergency routing to Nepal helplines.
- **Functional Inquiry Form (`#connect`)**:
  - Client-side validation, optional organization and message fields, and clear warnings not to send health or student records.
  - Automatically POSTs JSON if `<meta name="cwn-contact-endpoint">` is configured; on static GitHub Pages without a backend endpoint, it builds a ready-to-send `mailto:connectwellnepal@gmail.com` draft with a live preview and one-click copy button.
- **English / नेपाली (`EN` / `नेपाली`) language switcher** and **Light / Dark theme toggle**, both persisted in `localStorage`.
- **Walkthrough video with custom controls** below the frame (`care-walkthrough-v2.mp4`), preventing browser controls from overlapping the video UI.
- **Sourced Nepal data & emergency numbers**: 2024–25 Nepal MICS mental-health figures with visual comparison bars, plus verified Nepal emergency numbers (`102`, `100`, `101`, `1166`).
- **Accessibility & SEO**: Semantic HTML5, skip link, sticky scroll-spy header, keyboard-accessible mobile menu (`aria-expanded` + Escape), `prefers-reduced-motion` support, Open Graph tags, canonical URL, and JSON-LD `Organization` schema.

## Project Structure

```text
CWN-Landing-Page/
├── index.html               # Main semantic HTML page
├── home.css                 # Design system (light & dark themes, responsive layout)
├── home.js                  # Interactive features (tools, guides, Sathi, form, i18n, theme)
├── care-walkthrough-v2.mp4  # Hero care-pathway walkthrough video
├── care-walkthrough-v2.webp # Video poster image
├── connectwell-mark.webp    # Header/footer brand mark
├── connectwell-logo.webp    # Full brand logo (used in social metadata)
├── google-sans.woff2        # Bundled Google Sans font
├── favicon.png              # Site favicon
├── CNAME                    # Custom domain (www.connectwellnepal.org)
├── demo/                    # Early-access Flutter web build (noindex)
└── README.md                # This file
```

## Local Development

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser.

## Enabling Server-Side Contact Form Submissions

Set the `content` attribute on the meta tag in `index.html` to a CORS-enabled HTTPS endpoint that accepts JSON (`first`, `last`, `email`, `role`, `organization`, `message`):

```html
<meta name="cwn-contact-endpoint" content="https://your-endpoint.example/inquiries">
```

When left blank, the form gracefully builds a pre-filled `mailto:connectwellnepal@gmail.com` email draft and copyable summary so visitors can still reach the team immediately.

## License

© 2026 Connect Well Nepal. All rights reserved.
