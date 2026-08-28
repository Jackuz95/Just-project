const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-emerald-100 text-emerald-700",
  IN_SHOP: "bg-amber-100 text-amber-700",
  OUT_OF_SERVICE: "bg-red-100 text-red-700",
  IDLE: "bg-slate-100 text-slate-600",
  SCHEDULED: "bg-slate-100 text-slate-600",
  DUE_SOON: "bg-amber-100 text-amber-700",
  OVERDUE: "bg-red-100 text-red-700",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  GOOD: "bg-emerald-100 text-emerald-700",
  WORN: "bg-slate-100 text-slate-600",
  REPLACE_SOON: "bg-amber-100 text-amber-700",
  REPLACE_NOW: "bg-red-100 text-red-700",
  BOOKED: "bg-slate-100 text-slate-600",
  IN_TRANSIT: "bg-brand-100 text-brand-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export function Badge({ value }: { value: string }) {
  const style = STATUS_STYLES[value] ?? "bg-slate-100 text-slate-600";
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>
      {value.replaceAll("_", " ")}
    </span>
  );
}
