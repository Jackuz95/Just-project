import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const Role = { MANAGER: "MANAGER", FLEET_ASSOCIATE: "FLEET_ASSOCIATE", DSP_ASSOCIATE: "DSP_ASSOCIATE" } as const;
const TruckStatus = { ACTIVE: "ACTIVE", IN_SHOP: "IN_SHOP", OUT_OF_SERVICE: "OUT_OF_SERVICE", IDLE: "IDLE" } as const;
const LoadStatus = { BOOKED: "BOOKED", IN_TRANSIT: "IN_TRANSIT", DELIVERED: "DELIVERED", CANCELLED: "CANCELLED" } as const;
const MaintenanceStatus = {
  SCHEDULED: "SCHEDULED",
  DUE_SOON: "DUE_SOON",
  OVERDUE: "OVERDUE",
  COMPLETED: "COMPLETED",
} as const;
const TireCondition = {
  GOOD: "GOOD",
  WORN: "WORN",
  REPLACE_SOON: "REPLACE_SOON",
  REPLACE_NOW: "REPLACE_NOW",
} as const;

const prisma = new PrismaClient();

const DEMO_PASSWORD = "demo1234";

const TRUCK_PHOTO =
  "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800&q=60&auto=format&fit=crop";

async function main() {
  console.log("Seeding FleetView demo data...");

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const org = await prisma.organization.create({
    data: { name: "Northstar Freight LLC" },
  });

  const [manager, fleetAssociate, dspAssociate] = await Promise.all([
    prisma.user.create({
      data: {
        organizationId: org.id,
        name: "Alex Rivera",
        email: "manager@northstarfreight.com",
        passwordHash,
        role: Role.MANAGER,
      },
    }),
    prisma.user.create({
      data: {
        organizationId: org.id,
        name: "Jordan Lee",
        email: "fleet@northstarfreight.com",
        passwordHash,
        role: Role.FLEET_ASSOCIATE,
      },
    }),
    prisma.user.create({
      data: {
        organizationId: org.id,
        name: "Sam Patel",
        email: "dsp@northstarfreight.com",
        passwordHash,
        role: Role.DSP_ASSOCIATE,
      },
    }),
  ]);

  const driverNames = [
    "Mike Thompson",
    "Carlos Mendez",
    "Angela Wright",
    "Derek Simmons",
    "Priya Nair",
    "Tom Baxter",
  ];
  const drivers = await Promise.all(
    driverNames.map((name, i) =>
      prisma.driver.create({
        data: {
          organizationId: org.id,
          name,
          phone: `(555) 010-0${i + 1}0${i + 1}`,
          email: `${name.split(" ")[0].toLowerCase()}@northstarfreight.com`,
          licenseNumber: `CDL-${100000 + i * 37}`,
        },
      })
    )
  );

  const cities: [string, number, number][] = [
    ["Dallas, TX", 32.7767, -96.797],
    ["Atlanta, GA", 33.749, -84.388],
    ["Chicago, IL", 41.8781, -87.6298],
    ["Phoenix, AZ", 33.4484, -112.074],
    ["Columbus, OH", 39.9612, -82.9988],
    ["Sacramento, CA", 38.5816, -121.4944],
  ];

  const truckSpecs = [
    { unit: "NS-101", make: "Freightliner", model: "Cascadia", year: 2022, status: TruckStatus.ACTIVE },
    { unit: "NS-102", make: "Peterbilt", model: "579", year: 2021, status: TruckStatus.ACTIVE },
    { unit: "NS-103", make: "Kenworth", model: "T680", year: 2023, status: TruckStatus.IN_SHOP },
    { unit: "NS-104", make: "Volvo", model: "VNL", year: 2020, status: TruckStatus.ACTIVE },
    { unit: "NS-105", make: "Freightliner", model: "Cascadia", year: 2019, status: TruckStatus.OUT_OF_SERVICE },
    { unit: "NS-106", make: "International", model: "LT", year: 2022, status: TruckStatus.IDLE },
  ];

  const loadTypes = ["Dry Van", "Reefer", "Flatbed", "Tanker"];

  for (let i = 0; i < truckSpecs.length; i++) {
    const spec = truckSpecs[i];
    const [cityName, lat, lng] = cities[i];

    const truck = await prisma.truck.create({
      data: {
        organizationId: org.id,
        unitNumber: spec.unit,
        make: spec.make,
        model: spec.model,
        year: spec.year,
        vin: `1FUJA6CV${10000 + i}XLAA${100 + i}`,
        status: spec.status,
        mileage: 80000 + i * 23000,
        externalId: `DEVICE-${spec.unit}`,
        locationLabel: cityName,
        locationLat: lat,
        locationLng: lng,
        locationUpdatedAt: new Date(Date.now() - i * 1000 * 60 * 17),
        driverId: drivers[i].id,
        managerId: manager.id,
        fleetAssociateId: fleetAssociate.id,
        dspAssociateId: dspAssociate.id,
        photoUrl: TRUCK_PHOTO,
      },
    });

    // Loads: one delivered, one in transit
    const miles = 400 + i * 55;
    const rate = 900 + i * 130;
    await prisma.load.create({
      data: {
        truckId: truck.id,
        loadType: loadTypes[i % loadTypes.length],
        origin: cities[i][0],
        destination: cities[(i + 2) % cities.length][0],
        miles,
        rate,
        status: LoadStatus.IN_TRANSIT,
        pickupDate: new Date(Date.now() - 1000 * 60 * 60 * 12),
        deliveryDate: null,
      },
    });
    await prisma.load.create({
      data: {
        truckId: truck.id,
        loadType: loadTypes[(i + 1) % loadTypes.length],
        origin: cities[(i + 3) % cities.length][0],
        destination: cities[i][0],
        miles: miles - 60,
        rate: rate - 150,
        status: LoadStatus.DELIVERED,
        pickupDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4),
        deliveryDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      },
    });

    // Maintenance
    await prisma.maintenanceRecord.createMany({
      data: [
        {
          truckId: truck.id,
          type: "Oil & Filter Change",
          status: i % 3 === 0 ? MaintenanceStatus.OVERDUE : MaintenanceStatus.SCHEDULED,
          dueMileage: truck.mileage + (i % 3 === 0 ? -1200 : 4000),
          notes: "Every 15,000 mi or 6 months.",
        },
        {
          truckId: truck.id,
          type: "DOT Annual Inspection",
          status: i === 2 ? MaintenanceStatus.DUE_SOON : MaintenanceStatus.SCHEDULED,
          dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * (i === 2 ? 5 : 90)),
        },
        {
          truckId: truck.id,
          type: "Brake Inspection",
          status: MaintenanceStatus.COMPLETED,
          completedDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
        },
      ],
    });

    // Tires — 6 positions (steer x2, drive axle x4)
    const positions = [
      "Steer Left",
      "Steer Right",
      "Drive Axle 1 Left Outer",
      "Drive Axle 1 Right Outer",
      "Drive Axle 2 Left Outer",
      "Drive Axle 2 Right Outer",
    ];
    await prisma.tireRecord.createMany({
      data: positions.map((position, p) => {
        const rough = (i + p) % 5;
        const condition =
          rough === 0
            ? TireCondition.REPLACE_NOW
            : rough === 1
            ? TireCondition.REPLACE_SOON
            : rough <= 3
            ? TireCondition.GOOD
            : TireCondition.WORN;
        return {
          truckId: truck.id,
          position,
          condition,
          treadDepth: condition === TireCondition.REPLACE_NOW ? 2.5 : condition === TireCondition.GOOD ? 11 : 6,
          lastChecked: new Date(Date.now() - 1000 * 60 * 60 * 24 * (p + 1)),
        };
      }),
    });

    // Photos
    await prisma.truckPhoto.create({
      data: {
        truckId: truck.id,
        url: TRUCK_PHOTO,
        caption: "Pre-trip inspection photo",
      },
    });

    // Fleet updates / activity log
    await prisma.fleetUpdate.createMany({
      data: [
        {
          truckId: truck.id,
          authorId: fleetAssociate.id,
          message: "Dispatched to next load, ETA confirmed with receiver.",
        },
        {
          truckId: truck.id,
          authorId: dspAssociate.id,
          message: "Driver checked in — on schedule, no delays reported.",
        },
      ],
    });
  }

  console.log("Seed complete.");
  console.log("Demo logins (password: demo1234):");
  console.log("  manager@northstarfreight.com");
  console.log("  fleet@northstarfreight.com");
  console.log("  dsp@northstarfreight.com");
  console.log("");
  console.log("Telematics webhook token for this org:", org.webhookToken);
  console.log("Example ping:");
  console.log(
    `  curl -X POST http://localhost:3000/api/webhooks/telematics/${org.webhookToken} \\`
  );
  console.log(`    -H "Content-Type: application/json" \\`);
  console.log(
    `    -d '{"externalId":"DEVICE-NS-101","lat":32.78,"lng":-96.80,"label":"Dallas, TX"}'`
  );
  console.log("");
  console.log("Or run the simulator to keep all seeded trucks moving:");
  console.log("  node scripts/simulate-telematics.mjs");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
