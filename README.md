# Marquee Management System

A booking & availability tracking system for **marquee / banquet venues** — the
kind of business that runs multiple named event halls (Jasmine, Rose, Lily,
Orchid, Tulip, Lotus…) and hosts weddings, mehndi, walima, corporate dinners and
other functions.

The core job: **never double-book a hall**, and give the owner a clear, visual
view of what's booked, what's free, and what's coming in.

## Status

Early stage. What exists today:

- **`demo/index.html`** — a self-contained, interactive **sales demo** (no build
  step, no dependencies). Open it in any browser. Includes a dashboard, hall
  cards, a colour-coded booking calendar, a bookings ledger, and a live
  "New Booking" availability check. Built to show prospective venue owners.
- **`docs/research.md`** — domain research on the marquee hire business and a
  feature benchmark of existing tools.
- **`docs/deployment.md`** — Railway deploy notes. **Not committed** (contains a
  secret token; see `.gitignore`).

## Run the demo

```bash
# just open it — it's a single static file
start demo/index.html        # Windows
open demo/index.html         # macOS
```

## Planned

A real multi-user web app (halls, bookings, customers, calendar, invoicing,
reporting) deployed on Railway. See `docs/research.md` for the proposed modules
and MVP scope.

## Tech

- Demo: vanilla HTML/CSS/JS, single file.
- Deployment target: [Railway](https://railway.app) (`production` environment).
