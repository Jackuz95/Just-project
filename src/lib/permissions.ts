import type { Role } from "@/lib/enums";

/**
 * Financial fields (rate, RPM) are commercially sensitive — DSP associates
 * (outside dispatch partners) see operational data but not pricing.
 */
export function canViewFinancials(role: Role): boolean {
  return role === "MANAGER" || role === "FLEET_ASSOCIATE";
}

export function canEditFleetData(role: Role): boolean {
  return role === "MANAGER" || role === "FLEET_ASSOCIATE";
}

export function roleLabel(role: Role): string {
  switch (role) {
    case "MANAGER":
      return "Manager";
    case "FLEET_ASSOCIATE":
      return "Fleet Associate";
    case "DSP_ASSOCIATE":
      return "DSP Associate";
    default:
      return role;
  }
}
