import Link from "next/link";
import { readImportedMetrics } from "@/lib/metrics-store";
import { buildSeries, listVehicles } from "@/lib/details-series";
import { DetailsDashboard } from "@/components/details-dashboard";

export default function RevenueDetailsPage() {
  const imported = readImportedMetrics();
  const rows = (imported?.rows ?? []) as any[];
  const series = buildSeries(rows);
  const vehicles = listVehicles(rows);

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.28em] text-neutral-400">DETAILS</p>
            <h1 className="mt-1 text-2xl font-semibold">Revenue</h1>
            <p className="mt-1 text-sm text-neutral-400">Daily revenue trend + comparisons.</p>
          </div>
          <Link href="/command" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition">
            ← Back
          </Link>
        </div>

        <div className="mt-6">
          <DetailsDashboard
            title="Revenue"
            kind="money"
            metricKey="revenue"
            seriesAll={series}
            vehicles={vehicles}
            showRevenueVsProfit
          />
        </div>
      </div>
    </main>
  );
}