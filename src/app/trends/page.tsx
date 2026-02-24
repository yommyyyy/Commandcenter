import Link from "next/link";
import { readImportedMetrics } from "@/lib/metrics-store";
import { mockOverview } from "@/lib/mock";
import { TrendsCharts, type TrendPoint } from "@/components/trends-charts";

function isoToDay(iso: string) {
  // take YYYY-MM-DD from an ISO string
  if (!iso) return "";
  return iso.slice(0, 10);
}

function sum(nums: Array<number | undefined>) {
  return nums.reduce((a, b) => a + (b ?? 0), 0);
}

function buildSeriesFromImported(): TrendPoint[] | null {
  const imported = readImportedMetrics();
  if (!imported?.rows?.length) return null;

  // group by day
  const byDay = new Map<
    string,
    {
      revenue: number;
      fuel: number;
      tolls: number;
      payroll: number;
      insurance: number;
      other: number;
      miles: number;
    }
  >();

  for (const r of imported.rows) {
    const day = isoToDay(r.dateISO);
    if (!day) continue;

    const cur =
      byDay.get(day) ??
      {
        revenue: 0,
        fuel: 0,
        tolls: 0,
        payroll: 0,
        insurance: 0,
        other: 0,
        miles: 0,
      };

    cur.revenue += r.revenue ?? 0;
    cur.fuel += r.fuelCost ?? 0;
    cur.tolls += r.tollCost ?? 0;
    cur.payroll += r.payrollCost ?? 0;
    cur.insurance += r.insuranceCost ?? 0;
    cur.other += r.otherCost ?? 0;
    cur.miles += r.miles ?? 0;

    byDay.set(day, cur);
  }

  const points = Array.from(byDay.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, v]) => {
      const costs = v.fuel + v.tolls + v.payroll + v.insurance + v.other;
      const profit = v.revenue - costs;
      const margin = v.revenue > 0 ? profit / v.revenue : 0;

      return {
        date,
        revenue: v.revenue,
        costs,
        profit,
        margin: Math.round(margin * 10000) / 100, // %
        miles: v.miles,
        fuel: v.fuel,
        tolls: v.tolls,
        payroll: v.payroll,
        insurance: v.insurance,
        other: v.other,
      } satisfies TrendPoint;
    });

  return points;
}

function buildSeriesFallback(): TrendPoint[] {
  // Your mockOverview.trends arrays exist, but they don’t have dates.
  // We’ll generate placeholder dates backwards from today.
  const today = new Date();
  const n = Math.max(
    mockOverview.trends.revenue.length,
    mockOverview.trends.fuel.length,
    mockOverview.trends.safety.length
  );

  const points: TrendPoint[] = [];

  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - (n - 1 - i));
    const date = d.toISOString().slice(0, 10);

    const revenue = mockOverview.trends.revenue[i] ?? 0;
    const fuel = mockOverview.trends.fuel[i] ?? 0;

    // we only have revenue+fuel in mock; create a “costs” placeholder
    const costs = fuel;
    const profit = revenue - costs;
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

    points.push({
      date,
      revenue,
      costs,
      profit,
      margin: Math.round(margin * 100) / 100,
      miles: 0,
      fuel,
      tolls: 0,
      payroll: 0,
      insurance: 0,
      other: 0,
    });
  }

  return points;
}

export default function TrendsPage() {
  const series = buildSeriesFromImported() ?? buildSeriesFallback();
  const imported = readImportedMetrics();

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.28em] text-neutral-400">
              ROYAL COMMAND
            </p>
            <h1 className="mt-1 text-2xl font-semibold">Trends</h1>
            <p className="mt-1 text-sm text-neutral-400">
              {imported?.rows?.length
                ? `Imported • generated ${new Date(
                    imported.generatedAt
                  ).toLocaleString()}`
                : "Mock data (no imports yet)"}
            </p>
          </div>

          <Link
            href="/command"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition"
          >
            ← Back
          </Link>
        </div>

        <div className="mt-6">
          <TrendsCharts data={series} importedRows={imported?.rows as any} />
        </div>
      </div>
    </main>
  );
}