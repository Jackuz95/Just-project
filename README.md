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

## Deliberate scope cuts (v1 → what's next)

These were flagged up front as decisions, not oversights:

1. **Live location is a manual/mock field today** (`Truck.locationLabel/Lat/Lng/UpdatedAt`), not a real GPS feed. The schema is shaped so a telematics webhook (Samsara, Motive, Geotab) can write to those same columns later without a migration — next step is an `/api/webhooks/telematics` endpoint plus a background refresh job.
2. **No driver-facing mobile app yet.** Photos, tire checks, and activity updates are seeded/demo data; a real deployment needs a way for drivers or dispatchers to submit these from the road (a lightweight PWA is the natural fit given the stack).
3. **No compliance layer.** HOS, IFTA mileage, and DOT inspection alerting aren't modeled — worth adding once a telematics/ELD integration exists, since that's usually where the compliance data originates.
4. **No push/SMS/email alerting.** The dashboard surfaces overdue maintenance and low tire tread as KPI counts, but nothing proactively notifies anyone yet.
5. **Sign-up / org provisioning isn't built.** Users and organizations are seeded directly; there's no "create your company" flow yet since this was scoped as an internal MVP first.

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
