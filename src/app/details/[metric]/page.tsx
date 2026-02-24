import Link from "next/link";
import { readImportedMetrics } from "@/lib/metrics-store";
import { mockDaily, mockOverview } from "@/lib/mock";
import { GlassCard, Money, Pill } from "@/components/ui";

function sum(nums: Array<number | undefined>) {
  return nums.reduce((a, b) => a + (b ?? 0), 0);
}

export default function DetailsPage({ params }: { params: { metric: string } }) {
  const metric = params.metric;

  const imported = readImportedMetrics();

  // Fallback “rows” if nothing imported yet
  const fallbackRows = [
    {
      dateISO: mockDaily.dateISO,
      vehicleId: "mock",
      unit: "All Fleet",
      miles: mockOverview.yesterdayMiles,
      revenue: mockDaily.revenue,
      fuelCost: mockDaily.fuel,
      tollCost: mockDaily.tolls,
      payrollCost: mockDaily.payroll,
      insuranceCost: mockDaily.insurance,
      anomalies: mockOverview.anomalies.map(a => a.title),
      notes: mockDaily.notes,
    },
  ];

  const rows = imported?.rows?.length ? imported.rows : fallbackRows;
  const occurrences = imported?.occurrences?.length ? imported.occurrences : mockOverview.occurrences.map(o => ({
    ts: new Date().toISOString(),
    unit: o.vehicle,
    type: o.title,
    detail: o.detail,
    severity: "med" as const,
  }));

  // Build the view depending on metric
  let title = "Details";
  let subtitle = imported
    ? `Imported • generated ${new Date(imported.generatedAt).toLocaleString()}`
    : "Mock data (no imports yet)";

  // Helpers
  const totalRevenue = sum(rows.map(r => r.revenue));
  const totalFuel = sum(rows.map(r => r.fuelCost));
  const totalTolls = sum(rows.map(r => r.tollCost));
  const totalPayroll = sum(rows.map(r => r.payrollCost));
  const totalInsurance = sum(rows.map(r => r.insuranceCost));
  const totalOther = sum(rows.map(r => r.otherCost));
  const totalMiles = sum(rows.map(r => r.miles));
  const totalCosts = totalFuel + totalTolls + totalPayroll + totalInsurance + totalOther;
  const profit = totalRevenue - totalCosts;

  if (metric === "revenue") title = "Revenue";
  else if (metric === "costs") title = "Costs";
  else if (metric === "profit") title = "Profit";
  else if (metric === "miles") title = "Distance (Miles)";
  else if (metric === "fuel") title = "Fuel";
  else if (metric === "tolls") title = "Tolls";
  else if (metric === "payroll") title = "Payroll";
  else if (metric === "occurrences") title = "Strange Occurrences";
  else if (metric === "anomalies") title = "Anomalies";
  else if (metric === "trends") title = "Trends";

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.28em] text-neutral-400">ROYAL COMMAND</p>
            <h1 className="mt-1 text-2xl font-semibold">{title}</h1>
            <p className="mt-1 text-sm text-neutral-400">{subtitle}</p>
          </div>

          <Link
            href="/command"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition"
          >
            ← Back
          </Link>
        </div>

        {/* Summary */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">Revenue</div>
            <div className="mt-1 text-xl font-semibold"><Money value={totalRevenue} /></div>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">Costs</div>
            <div className="mt-1 text-xl font-semibold"><Money value={totalCosts} /></div>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">Profit</div>
            <div className="mt-1 text-xl font-semibold">
              <span className={profit >= 0 ? "text-emerald-200" : "text-rose-200"}>
                {profit >= 0 ? "+" : "-"}<Money value={Math.abs(profit)} />
              </span>
            </div>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">Miles</div>
            <div className="mt-1 text-xl font-semibold">{totalMiles.toLocaleString()} mi</div>
          </GlassCard>
        </div>

        {/* Drill-down content */}
        <div className="mt-6 grid gap-3 lg:grid-cols-12">
          <GlassCard className="lg:col-span-8 overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10">
              <div className="text-sm font-medium">Underlying rows</div>
              <div className="text-xs text-neutral-500">Per vehicle / per day</div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-neutral-400">
                  <tr className="border-b border-white/10">
                    <th className="text-left font-medium px-5 py-3">Date</th>
                    <th className="text-left font-medium px-5 py-3">Unit</th>
                    <th className="text-right font-medium px-5 py-3">Miles</th>
                    <th className="text-right font-medium px-5 py-3">Revenue</th>
                    <th className="text-right font-medium px-5 py-3">Fuel</th>
                    <th className="text-right font-medium px-5 py-3">Tolls</th>
                    <th className="text-right font-medium px-5 py-3">Payroll</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className="border-b border-white/10 hover:bg-white/5 transition">
                      <td className="px-5 py-3 text-neutral-300">{r.dateISO}</td>
                      <td className="px-5 py-3 text-neutral-200">{r.unit ?? r.vehicleId}</td>
                      <td className="px-5 py-3 text-right text-neutral-200">{(r.miles ?? 0).toLocaleString()}</td>
                      <td className="px-5 py-3 text-right text-neutral-200"><Money value={r.revenue ?? 0} /></td>
                      <td className="px-5 py-3 text-right text-neutral-200"><Money value={r.fuelCost ?? 0} /></td>
                      <td className="px-5 py-3 text-right text-neutral-200"><Money value={r.tollCost ?? 0} /></td>
                      <td className="px-5 py-3 text-right text-neutral-200"><Money value={r.payrollCost ?? 0} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

          <div className="lg:col-span-4 grid gap-3">
            <GlassCard className="p-5">
              <div className="text-sm font-medium">Anomalies</div>
              <div className="mt-3 space-y-2">
                {(rows.flatMap(r => r.anomalies ?? [])).slice(0, 12).map((a, idx) => (
                  <div key={idx} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-200">{a}</span>
                      <Pill tone="bad">WATCH</Pill>
                    </div>
                  </div>
                ))}
                {(rows.flatMap(r => r.anomalies ?? [])).length === 0 && (
                  <div className="text-sm text-neutral-400">No anomalies found.</div>
                )}
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="text-sm font-medium">Occurrences</div>
              <div className="mt-3 space-y-2">
                {occurrences.slice(0, 12).map((o, idx) => (
                  <div key={idx} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-200">{o.type}</span>
                      <span className="text-xs text-neutral-400">{o.unit ?? "-"}</span>
                    </div>
                    <div className="mt-1 text-xs text-neutral-400">{o.detail ?? ""}</div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </main>
  );
}