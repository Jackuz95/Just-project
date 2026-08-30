# FleetView

An all-in-one logistics tracker: log in and see the big picture of your fleet
at a glance, then click any truck for everything tied to it — driver, mileage,
location, load & rate history, PM schedule, tire conditions, photos, and
activity updates.

## Stack

- **Next.js 14** (App Router, TypeScript) — one full-stack app, server-rendered dashboard
- **Prisma + SQLite** for local dev (swap the `datasource` in `prisma/schema.prisma` to `postgresql` for production — the schema is portable)
- **NextAuth (Credentials)** — session carries `organizationId` + `role`, so every data fetch is scoped to the logged-in company
- **Tailwind CSS** — no component library dependency, kept light on purpose

## Getting started

```bash
npm install
cp .env.example .env      # already done for local dev; edit NEXTAUTH_SECRET for anything beyond a demo
npm run db:push           # create the SQLite schema
npm run db:seed           # seed one demo organization, 3 users, 6 trucks with full data
npm run dev
```

Visit `http://localhost:3000` and sign in with any of the seeded demo accounts
(password `demo1234` for all three):

| Role | Email |
|---|---|
| Manager | `manager@northstarfreight.com` |
| Fleet Associate | `fleet@northstarfreight.com` |
| DSP Associate | `dsp@northstarfreight.com` |

## What's built

- **Multi-tenant data model** — every table hangs off `Organization`; a login only ever sees its own company's trucks.
- **Role-based visibility** — Manager and Fleet Associate see rate/RPM figures; DSP Associate sees the same trucks and loads but rate/RPM come back `null` from the server (masked before the response is built, not just hidden in the UI).
- **Dashboard** — KPI tiles (active/in-shop/out-of-service trucks, loads in transit, maintenance due/overdue, fleet avg RPM or tires-needing-attention depending on role) plus a fleet grid.
- **Truck detail modal** — click any truck card to see:
  - **Overview** — mileage, live location + last-updated timestamp, status, driver, fleet associate, DSP associate, manager
  - **Maintenance & Tires** — PM schedule (scheduled/due soon/overdue/completed) and per-position tire condition + tread depth
  - **Loads & Rates** — load history with type, route, miles, rate, and computed RPM (rate ÷ miles)
  - **Photos** — truck photo gallery
  - **Activity** — a fleet-update log (dispatcher/DSP notes)

## Live location (telematics webhook)

Trucks now have real, externally-updatable live location instead of a static seeded value:

- **`POST /api/webhooks/telematics/[token]`** — `[token]` is the org's `webhookToken` (shown by `npm run db:seed`, unique per organization). Body:
  ```json
  { "externalId": "DEVICE-NS-101", "lat": 32.9, "lng": -96.6, "label": "Plano, TX", "speedMph": 62 }
  ```
  `externalId` is whatever ID your telematics provider uses for the vehicle (set per-truck via `Truck.externalId`, seeded as `DEVICE-<unitNumber>`). A valid ping updates the truck's live location snapshot and appends to `LocationPing` (an audit trail, ready to back a future live-trail map view). Returns 401 for an unknown token, 404 for an unknown `externalId`.
- **Point a real provider at it**: Samsara, Motive, and Geotab all support outbound webhooks — configure one to POST to this URL, transforming their payload into the shape above (a small adapter function per provider, not a schema change).
- **No real provider yet? Run the bundled simulator**: `npm run simulate` (or `node scripts/simulate-telematics.mjs`) posts jittered pings for every seeded truck every 5s, so you can see the dashboard update live.
- **On the dashboard**: a truck card shows a green "live" dot when its last ping is under 2 minutes old, otherwise a relative "Xm/Xh ago". The dashboard itself polls every 10s (`AutoRefresh` component) so pings show up without a manual reload.

## Deliberate scope cuts (v1 → what's next)

These were flagged up front as decisions, not oversights:

1. **No driver-facing mobile app yet.** Photos, tire checks, and activity updates are seeded/demo data; a real deployment needs a way for drivers or dispatchers to submit these from the road (a lightweight PWA is the natural fit given the stack).
2. **No compliance layer.** HOS, IFTA mileage, and DOT inspection alerting aren't modeled — worth adding once a telematics/ELD integration exists, since that's usually where the compliance data originates.
3. **No push/SMS/email alerting.** The dashboard surfaces overdue maintenance and low tire tread as KPI counts, but nothing proactively notifies anyone yet.
4. **Sign-up / org provisioning isn't built.** Users and organizations are seeded directly; there's no "create your company" flow yet since this was scoped as an internal MVP first.
5. **No live map view yet.** `LocationPing` already stores the full trail per truck; only a single "current location" point renders today — a map (e.g. Mapbox/Leaflet) plotting all trucks and playing back a truck's trail is the natural next step.

## Project layout

```
prisma/schema.prisma   Data model (org-scoped: trucks, drivers, loads, maintenance, tires, photos, updates)
prisma/seed.ts          Demo data generator
src/lib/auth.ts         NextAuth config (credentials + JWT session with org/role)
src/lib/fleet.ts         Org-scoped, role-masked data fetch for the dashboard
src/lib/permissions.ts  Role → visibility rules (single source of truth)
src/app/dashboard        Server-rendered dashboard page
src/components           FleetGrid, TruckDetailModal, KpiTiles, etc.
```
