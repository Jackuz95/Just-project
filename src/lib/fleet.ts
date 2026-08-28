import { prisma } from "@/lib/prisma";
import { canViewFinancials } from "@/lib/permissions";
import type { Role } from "@/lib/enums";

export async function getFleetOverview(organizationId: string, role: Role) {
  const trucks = await prisma.truck.findMany({
    where: { organizationId },
    include: {
      driver: true,
      manager: true,
      fleetAssociate: true,
      dspAssociate: true,
      loads: { orderBy: { pickupDate: "desc" }, take: 10 },
      maintenance: { orderBy: { createdAt: "desc" } },
      tires: { orderBy: { position: "asc" } },
      photos: { orderBy: { createdAt: "desc" } },
      updates: { orderBy: { createdAt: "desc" }, take: 10 },
    },
    orderBy: { unitNumber: "asc" },
  });

  const showFinancials = canViewFinancials(role);

  return trucks.map((truck) => ({
    id: truck.id,
    unitNumber: truck.unitNumber,
    make: truck.make,
    model: truck.model,
    year: truck.year,
    vin: truck.vin,
    status: truck.status,
    mileage: truck.mileage,
    photoUrl: truck.photoUrl,
    location: {
      label: truck.locationLabel,
      lat: truck.locationLat,
      lng: truck.locationLng,
      updatedAt: truck.locationUpdatedAt?.toISOString() ?? null,
    },
    driver: truck.driver
      ? {
          name: truck.driver.name,
          phone: truck.driver.phone,
          email: truck.driver.email,
          licenseNumber: truck.driver.licenseNumber,
        }
      : null,
    manager: truck.manager?.name ?? null,
    fleetAssociate: truck.fleetAssociate?.name ?? null,
    dspAssociate: truck.dspAssociate?.name ?? null,
    loads: truck.loads.map((l) => ({
      id: l.id,
      loadType: l.loadType,
      origin: l.origin,
      destination: l.destination,
      miles: l.miles,
      rate: showFinancials ? l.rate : null,
      rpm: showFinancials ? Math.round((l.rate / l.miles) * 100) / 100 : null,
      status: l.status,
      pickupDate: l.pickupDate.toISOString(),
      deliveryDate: l.deliveryDate?.toISOString() ?? null,
    })),
    maintenance: truck.maintenance.map((m) => ({
      id: m.id,
      type: m.type,
      status: m.status,
      dueDate: m.dueDate?.toISOString() ?? null,
      dueMileage: m.dueMileage,
      completedDate: m.completedDate?.toISOString() ?? null,
      notes: m.notes,
    })),
    tires: truck.tires.map((t) => ({
      id: t.id,
      position: t.position,
      condition: t.condition,
      treadDepth: t.treadDepth,
      lastChecked: t.lastChecked?.toISOString() ?? null,
    })),
    photos: truck.photos.map((p) => ({ id: p.id, url: p.url, caption: p.caption })),
    updates: truck.updates.map((u) => ({
      id: u.id,
      message: u.message,
      createdAt: u.createdAt.toISOString(),
    })),
  }));
}

export type FleetTruck = Awaited<ReturnType<typeof getFleetOverview>>[number];
