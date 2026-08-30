"use client";

import { useState } from "react";
import type { FleetTruck } from "@/lib/fleet";
import { Badge } from "@/components/badges";
import TruckDetailModal from "@/components/TruckDetailModal";
import { formatRelativeTime, isLive } from "@/lib/time";

export default function FleetGrid({ trucks }: { trucks: FleetTruck[] }) {
  const [selected, setSelected] = useState<FleetTruck | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {trucks.map((truck) => (
          <button
            key={truck.id}
            onClick={() => setSelected(truck)}
            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="h-28 w-full overflow-hidden bg-slate-100">
              {truck.photoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={truck.photoUrl}
                  alt={truck.unitNumber}
                  className="h-full w-full object-cover transition group-hover:scale-105"
                />
              )}
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">{truck.unitNumber}</p>
                <Badge value={truck.status} />
              </div>
              <p className="text-xs text-slate-500">
                {truck.year} {truck.make} {truck.model}
              </p>
              <div className="mt-1 space-y-1 text-xs text-slate-600">
                <p>
                  <span className="text-slate-400">Driver: </span>
                  {truck.driver?.name ?? "Unassigned"}
                </p>
                <p className="flex items-center gap-1.5">
                  <span className="text-slate-400">Location: </span>
                  {truck.location.label ?? "Unknown"}
                  {isLive(truck.location.updatedAt) ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      live
                    </span>
                  ) : truck.location.updatedAt ? (
                    <span className="text-slate-400">
                      ({formatRelativeTime(truck.location.updatedAt)})
                    </span>
                  ) : null}
                </p>
                <p>
                  <span className="text-slate-400">Mileage: </span>
                  {truck.mileage.toLocaleString()} mi
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {selected && <TruckDetailModal truck={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
