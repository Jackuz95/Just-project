"use client";

import { useState } from "react";
import type { FleetTruck } from "@/lib/fleet";
import { Badge } from "@/components/badges";
import { formatRelativeTime, isLive } from "@/lib/time";

const TABS = ["Overview", "Maintenance & Tires", "Loads & Rates", "Photos", "Activity"] as const;
type Tab = (typeof TABS)[number];

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-slate-100 py-2 text-sm last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-800">{value}</span>
    </div>
  );
}

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function TruckDetailModal({
  truck,
  onClose,
}: {
  truck: FleetTruck;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">{truck.unitNumber}</h2>
              <Badge value={truck.status} />
            </div>
            <p className="text-sm text-slate-500">
              {truck.year} {truck.make} {truck.model} · VIN {truck.vin ?? "N/A"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-6 pt-3">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`whitespace-nowrap rounded-t-lg px-3 py-2 text-sm font-medium transition ${
                tab === t
                  ? "border-b-2 border-brand-600 text-brand-700"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {tab === "Overview" && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Truck & Location
                </h3>
                <InfoRow label="Mileage" value={`${truck.mileage.toLocaleString()} mi`} />
                <InfoRow
                  label="Current location"
                  value={
                    isLive(truck.location.updatedAt)
                      ? `${truck.location.label ?? "Unknown"} · 🟢 live`
                      : truck.location.label ?? "Unknown"
                  }
                />
                <InfoRow
                  label="Location updated"
                  value={
                    truck.location.updatedAt
                      ? `${new Date(truck.location.updatedAt).toLocaleString()} (${formatRelativeTime(
                          truck.location.updatedAt
                        )})`
                      : "—"
                  }
                />
                <InfoRow label="Status" value={truck.status.replaceAll("_", " ")} />
              </div>
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  People
                </h3>
                <InfoRow label="Driver" value={truck.driver?.name ?? "Unassigned"} />
                <InfoRow label="Driver phone" value={truck.driver?.phone ?? "—"} />
                <InfoRow label="Fleet associate" value={truck.fleetAssociate ?? "—"} />
                <InfoRow label="DSP associate" value={truck.dspAssociate ?? "—"} />
                <InfoRow label="Manager" value={truck.manager ?? "—"} />
              </div>
            </div>
          )}

          {tab === "Maintenance & Tires" && (
            <div className="space-y-6">
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  PM schedule
                </h3>
                <div className="overflow-hidden rounded-lg border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Type</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2">Due</th>
                        <th className="px-3 py-2">Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {truck.maintenance.map((m) => (
                        <tr key={m.id} className="border-t border-slate-100">
                          <td className="px-3 py-2 font-medium text-slate-800">{m.type}</td>
                          <td className="px-3 py-2">
                            <Badge value={m.status} />
                          </td>
                          <td className="px-3 py-2 text-slate-600">
                            {m.dueDate
                              ? formatDate(m.dueDate)
                              : m.dueMileage
                              ? `${m.dueMileage.toLocaleString()} mi`
                              : m.completedDate
                              ? `Done ${formatDate(m.completedDate)}`
                              : "—"}
                          </td>
                          <td className="px-3 py-2 text-slate-500">{m.notes ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Tire conditions
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {truck.tires.map((t) => (
                    <div key={t.id} className="rounded-lg border border-slate-200 p-3">
                      <p className="text-xs font-medium text-slate-700">{t.position}</p>
                      <div className="mt-1 flex items-center justify-between">
                        <Badge value={t.condition} />
                        {t.treadDepth != null && (
                          <span className="text-xs text-slate-500">{t.treadDepth}/32&quot;</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "Loads & Rates" && (
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Route</th>
                    <th className="px-3 py-2">Miles</th>
                    <th className="px-3 py-2">Rate</th>
                    <th className="px-3 py-2">RPM</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {truck.loads.map((l) => (
                    <tr key={l.id} className="border-t border-slate-100">
                      <td className="px-3 py-2 font-medium text-slate-800">{l.loadType}</td>
                      <td className="px-3 py-2 text-slate-600">
                        {l.origin} → {l.destination}
                      </td>
                      <td className="px-3 py-2 text-slate-600">{l.miles.toLocaleString()}</td>
                      <td className="px-3 py-2 text-slate-600">
                        {l.rate != null ? `$${l.rate.toLocaleString()}` : "Restricted"}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {l.rpm != null ? `$${l.rpm.toFixed(2)}` : "Restricted"}
                      </td>
                      <td className="px-3 py-2">
                        <Badge value={l.status} />
                      </td>
                    </tr>
                  ))}
                  {truck.loads.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-3 py-6 text-center text-slate-400">
                        No loads recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "Photos" && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {truck.photos.map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <div key={p.id} className="overflow-hidden rounded-lg border border-slate-200">
                  <img src={p.url} alt={p.caption ?? truck.unitNumber} className="h-28 w-full object-cover" />
                  {p.caption && <p className="p-2 text-xs text-slate-500">{p.caption}</p>}
                </div>
              ))}
              {truck.photos.length === 0 && (
                <p className="col-span-full py-6 text-center text-sm text-slate-400">
                  No photos uploaded yet.
                </p>
              )}
            </div>
          )}

          {tab === "Activity" && (
            <ul className="space-y-3">
              {truck.updates.map((u) => (
                <li key={u.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                  <p className="text-slate-700">{u.message}</p>
                  <p className="mt-1 text-xs text-slate-400">{new Date(u.createdAt).toLocaleString()}</p>
                </li>
              ))}
              {truck.updates.length === 0 && (
                <p className="py-6 text-center text-sm text-slate-400">No fleet updates yet.</p>
              )}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
