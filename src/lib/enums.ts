// Prisma's SQLite connector has no native enum type, so these mirror the
// string values enforced at the application layer for each status/role
// column. Swapping the datasource to postgresql later can promote these to
// real Prisma enums without changing any call sites.

export const ROLES = ["MANAGER", "FLEET_ASSOCIATE", "DSP_ASSOCIATE"] as const;
export type Role = (typeof ROLES)[number];

export const TRUCK_STATUSES = ["ACTIVE", "IN_SHOP", "OUT_OF_SERVICE", "IDLE"] as const;
export type TruckStatus = (typeof TRUCK_STATUSES)[number];

export const LOAD_STATUSES = ["BOOKED", "IN_TRANSIT", "DELIVERED", "CANCELLED"] as const;
export type LoadStatus = (typeof LOAD_STATUSES)[number];

export const MAINTENANCE_STATUSES = ["SCHEDULED", "DUE_SOON", "OVERDUE", "COMPLETED"] as const;
export type MaintenanceStatus = (typeof MAINTENANCE_STATUSES)[number];

export const TIRE_CONDITIONS = ["GOOD", "WORN", "REPLACE_SOON", "REPLACE_NOW"] as const;
export type TireCondition = (typeof TIRE_CONDITIONS)[number];
