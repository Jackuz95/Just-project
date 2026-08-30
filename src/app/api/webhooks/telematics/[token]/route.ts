import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

// Generic telematics ingestion endpoint. A provider (Samsara, Motive,
// Geotab, ...) or the bundled scripts/simulate-telematics.mjs script POSTs
// here to update a truck's live location. The org's webhookToken in the URL
// authenticates the request; externalId in the body resolves which truck.

const pingSchema = z.object({
  externalId: z.string().min(1),
  lat: z.number(),
  lng: z.number(),
  label: z.string().optional(),
  speedMph: z.number().optional(),
  timestamp: z.string().datetime().optional(),
  source: z.string().optional(),
});

export async function POST(request: NextRequest, { params }: { params: { token: string } }) {
  const org = await prisma.organization.findUnique({ where: { webhookToken: params.token } });
  if (!org) {
    return NextResponse.json({ error: "Invalid webhook token" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = pingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: parsed.error.issues }, { status: 400 });
  }

  const { externalId, lat, lng, label, speedMph, timestamp, source } = parsed.data;

  const truck = await prisma.truck.findUnique({ where: { externalId } });
  if (!truck || truck.organizationId !== org.id) {
    return NextResponse.json({ error: `No truck found for externalId "${externalId}"` }, { status: 404 });
  }

  const receivedAt = timestamp ? new Date(timestamp) : new Date();

  await prisma.$transaction([
    prisma.truck.update({
      where: { id: truck.id },
      data: {
        locationLat: lat,
        locationLng: lng,
        locationLabel: label ?? truck.locationLabel,
        locationUpdatedAt: receivedAt,
      },
    }),
    prisma.locationPing.create({
      data: {
        truckId: truck.id,
        lat,
        lng,
        label,
        speedMph,
        source: source ?? "webhook",
        receivedAt,
      },
    }),
  ]);

  return NextResponse.json({ ok: true, truckId: truck.id, unitNumber: truck.unitNumber, receivedAt });
}
