import type { FleetTruck } from "@/lib/fleet";

function Tile({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "warn" | "danger" | "good";
}) {
  const toneClasses: Record<string, string> = {
    default: "text-slate-900",
    good: "text-emerald-600",
    warn: "text-amber-600",
    danger: "text-red-600",
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${toneClasses[tone]}`}>{value}</p>
    </div>
  );
}

export default function KpiTiles({
  trucks,
  showFinancials,
}: {
  trucks: FleetTruck[];
  showFinancials: boolean;
}) {
  const active = trucks.filter((t) => t.status === "ACTIVE").length;
  const inShop = trucks.filter((t) => t.status === "IN_SHOP").length;
  const outOfService = trucks.filter((t) => t.status === "OUT_OF_SERVICE").length;

  const loadsInTransit = trucks.reduce(
    (sum, t) => sum + t.loads.filter((l) => l.status === "IN_TRANSIT").length,
    0
  );

  const maintenanceAttention = trucks.reduce(
    (sum, t) =>
      sum + t.maintenance.filter((m) => m.status === "OVERDUE" || m.status === "DUE_SOON").length,
    0
  );

  const tiresAttention = trucks.reduce(
    (sum, t) =>
      sum + t.tires.filter((ti) => ti.condition === "REPLACE_NOW" || ti.condition === "REPLACE_SOON").length,
    0
  );

  const rpms = trucks.flatMap((t) => t.loads.map((l) => l.rpm)).filter((v): v is number => v != null);
  const avgRpm = rpms.length ? (rpms.reduce((a, b) => a + b, 0) / rpms.length).toFixed(2) : null;

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      <Tile label="Active trucks" value={`${active} / ${trucks.length}`} tone="good" />
      <Tile label="In shop" value={String(inShop)} tone={inShop ? "warn" : "default"} />
      <Tile label="Out of service" value={String(outOfService)} tone={outOfService ? "danger" : "default"} />
      <Tile label="Loads in transit" value={String(loadsInTransit)} />
      <Tile
        label="Maintenance due/overdue"
        value={String(maintenanceAttention)}
        tone={maintenanceAttention ? "warn" : "good"}
      />
      {showFinancials ? (
        <Tile label="Fleet avg RPM" value={avgRpm ? `$${avgRpm}` : "—"} />
      ) : (
        <Tile label="Tires need attention" value={String(tiresAttention)} tone={tiresAttention ? "warn" : "good"} />
      )}
    </div>
  );
}
