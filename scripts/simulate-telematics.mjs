// Simulates a telematics provider by POSTing periodic location pings for
// every seeded truck to the app's webhook endpoint, so you can see "live"
// movement on the dashboard without a real GPS/ELD integration.
//
// Usage: node scripts/simulate-telematics.mjs [--host http://localhost:3000] [--interval 5000]

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function argValue(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i !== -1 ? process.argv[i + 1] : fallback;
}

const host = argValue("--host", "http://localhost:3000");
const intervalMs = Number(argValue("--interval", "5000"));

async function main() {
  const org = await prisma.organization.findFirst();
  if (!org) {
    console.error("No organization found. Run `npm run db:seed` first.");
    process.exit(1);
  }

  const trucks = await prisma.truck.findMany({
    where: { organizationId: org.id, externalId: { not: null } },
  });
  if (trucks.length === 0) {
    console.error("No trucks with an externalId found. Run `npm run db:seed` first.");
    process.exit(1);
  }

  console.log(`Simulating live GPS for ${trucks.length} trucks against ${host}`);
  console.log("Press Ctrl+C to stop.\n");

  const positions = new Map(
    trucks.map((t) => [t.externalId, { lat: t.locationLat ?? 0, lng: t.locationLng ?? 0, label: t.locationLabel }])
  );

  setInterval(async () => {
    for (const truck of trucks) {
      const pos = positions.get(truck.externalId);
      // Small random jitter (~0-500m) so the marker visibly drifts each tick.
      pos.lat += (Math.random() - 0.5) * 0.005;
      pos.lng += (Math.random() - 0.5) * 0.005;

      try {
        const res = await fetch(`${host}/api/webhooks/telematics/${org.webhookToken}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            externalId: truck.externalId,
            lat: pos.lat,
            lng: pos.lng,
            label: pos.label,
            speedMph: Math.round(40 + Math.random() * 30),
            source: "simulator",
          }),
        });
        const body = await res.json();
        if (!res.ok) {
          console.error(`[${truck.unitNumber}] ${res.status}:`, body);
        } else {
          console.log(`[${truck.unitNumber}] ping ok @ ${pos.lat.toFixed(4)}, ${pos.lng.toFixed(4)}`);
        }
      } catch (err) {
        console.error(`[${truck.unitNumber}] request failed:`, err.message);
      }
    }
  }, intervalMs);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
