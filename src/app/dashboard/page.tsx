import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getFleetOverview } from "@/lib/fleet";
import { canViewFinancials, roleLabel } from "@/lib/permissions";
import KpiTiles from "@/components/KpiTiles";
import FleetGrid from "@/components/FleetGrid";
import SignOutButton from "@/components/SignOutButton";
import AutoRefresh from "@/components/AutoRefresh";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const role = session.user.role as "MANAGER" | "FLEET_ASSOCIATE" | "DSP_ASSOCIATE";
  const trucks = await getFleetOverview(session.user.organizationId, role);

  return (
    <div className="min-h-screen">
      <AutoRefresh />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
              F
            </div>
            <div>
              <p className="text-sm font-semibold leading-none text-slate-900">
                {session.user.organizationName}
              </p>
              <p className="text-xs text-slate-500">FleetView</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium leading-none text-slate-800">{session.user.name}</p>
              <p className="text-xs text-slate-500">{roleLabel(role)}</p>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-slate-900">Fleet overview</h1>
          <p className="text-sm text-slate-500">
            The big picture, live. Click any truck for full details.
          </p>
        </div>

        <KpiTiles trucks={trucks} showFinancials={canViewFinancials(role)} />

        <div className="mt-8">
          <FleetGrid trucks={trucks} />
        </div>
      </main>
    </div>
  );
}
