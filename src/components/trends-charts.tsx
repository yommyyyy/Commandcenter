"use client";

import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceDot,
  ComposedChart,
  Area,
} from "recharts";

export type TrendPoint = {
  date: string; // YYYY-MM-DD

  revenue: number;
  costs: number;
  profit: number;
  margin: number; // percent

  miles: number;

  fuel: number;
  tolls: number;
  payroll: number;
  insurance: number;
  other: number;

  // NEW (for selector + anomaly overlays)
  vehicleId?: string;
  anomalyCount?: number; // number of anomaly flags that day (aggregated)
};

export type ImportedRow = {
  dateISO: string;
  vehicleId: string;
  unit?: string;

  miles?: number;
  revenue?: number;
  fuelCost?: number;
  tollCost?: number;
  payrollCost?: number;
  insuranceCost?: number;
  otherCost?: number;

  anomalies?: string[];
};

type MetricKey =
  | "revenue"
  | "costs"
  | "profit"
  | "margin"
  | "miles"
  | "fuel"
  | "tolls"
  | "payroll";

const metricMeta: Record<
  MetricKey,
  { label: string; kind: "money" | "percent" | "number" }
> = {
  revenue: { label: "Revenue", kind: "money" },
  costs: { label: "Total Costs", kind: "money" },
  profit: { label: "Profit", kind: "money" },
  margin: { label: "Margin", kind: "percent" },
  miles: { label: "Miles", kind: "number" },
  fuel: { label: "Fuel", kind: "money" },
  tolls: { label: "Tolls", kind: "money" },
  payroll: { label: "Payroll", kind: "money" },
};

const ranges = [
  { days: 7, label: "7D" },
  { days: 30, label: "30D" },
  { days: 90, label: "90D" },
  { days: 365, label: "1Y" },
];

function fmtMoney(n: number) {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${Math.round(n).toLocaleString()}`;
}

function fmt(kind: "money" | "percent" | "number", n: number) {
  if (kind === "money") return fmtMoney(n);
  if (kind === "percent") return `${n.toFixed(2)}%`;
  return Math.round(n).toLocaleString();
}

function pillClass(active: boolean) {
  return `rounded-xl border px-3 py-2 text-sm transition ${
    active
      ? "border-white/20 bg-white/10"
      : "border-white/10 bg-white/5 hover:bg-white/10"
  }`;
}

function isoToDay(iso: string) {
  return iso?.slice(0, 10) || "";
}

function buildSeriesFromRows(rows: ImportedRow[], vehicleId?: string): TrendPoint[] {
  const filtered = vehicleId ? rows.filter((r) => r.vehicleId === vehicleId) : rows;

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
      anomalyCount: number;
    }
  >();

  for (const r of filtered) {
    const day = isoToDay(r.dateISO);
    if (!day) continue;

    const cur =
      byDay.get(day) ?? {
        revenue: 0,
        fuel: 0,
        tolls: 0,
        payroll: 0,
        insurance: 0,
        other: 0,
        miles: 0,
        anomalyCount: 0,
      };

    cur.revenue += r.revenue ?? 0;
    cur.fuel += r.fuelCost ?? 0;
    cur.tolls += r.tollCost ?? 0;
    cur.payroll += r.payrollCost ?? 0;
    cur.insurance += r.insuranceCost ?? 0;
    cur.other += r.otherCost ?? 0;
    cur.miles += r.miles ?? 0;
    cur.anomalyCount += (r.anomalies?.length ?? 0);

    byDay.set(day, cur);
  }

  return Array.from(byDay.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, v]) => {
      const costs = v.fuel + v.tolls + v.payroll + v.insurance + v.other;
      const profit = v.revenue - costs;
      const margin = v.revenue > 0 ? (profit / v.revenue) * 100 : 0;

      return {
        date,
        revenue: v.revenue,
        costs,
        profit,
        margin: Math.round(margin * 100) / 100,
        miles: v.miles,
        fuel: v.fuel,
        tolls: v.tolls,
        payroll: v.payroll,
        insurance: v.insurance,
        other: v.other,
        vehicleId,
        anomalyCount: v.anomalyCount,
      } satisfies TrendPoint;
    });
}

function avg(arr: number[]) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function pctChange(curr: number, prev: number) {
  if (prev === 0) return curr === 0 ? 0 : 100;
  return ((curr - prev) / Math.abs(prev)) * 100;
}

export function TrendsCharts({
  data,
  importedRows,
}: {
  data: TrendPoint[];
  importedRows?: ImportedRow[]; // optional — enables per-vehicle + anomaly overlays
}) {
  // 1) 7/30/90 filter
  const [rangeDays, setRangeDays] = useState<number>(30);

  // 2) Metric selector
  const [metric, setMetric] = useState<MetricKey>("profit");

  // 3) Vehicle selector (All vehicles + each vehicleId)
  const vehicles = useMemo(() => {
    if (!importedRows?.length) return [];
    const map = new Map<string, { id: string; label: string }>();
    for (const r of importedRows) {
      const id = r.vehicleId;
      if (!id) continue;
      if (!map.has(id)) map.set(id, { id, label: r.unit ? `${r.unit}` : id });
    }
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [importedRows]);

  const [vehicleId, setVehicleId] = useState<string>("__ALL__");

  const effectiveSeries = useMemo(() => {
    // If we have imported rows, build series from them (so vehicle selector works).
    if (importedRows?.length) {
      const v = vehicleId === "__ALL__" ? undefined : vehicleId;
      return buildSeriesFromRows(importedRows, v);
    }
    // Otherwise use the server-prepared data
    return data;
  }, [data, importedRows, vehicleId]);

  const filtered = useMemo(() => {
    return effectiveSeries.slice(-rangeDays);
  }, [effectiveSeries, rangeDays]);

  const meta = metricMeta[metric];

  // 4) Profit health indicator + summary
  const health = useMemo(() => {
    const last7 = filtered.slice(-7);
    const prev7 = filtered.slice(-14, -7);

    const last7Profit = sum(last7.map((d) => d.profit));
    const prev7Profit = sum(prev7.map((d) => d.profit));
    const profitTrend = pctChange(last7Profit, prev7Profit);

    const last7Margin = avg(last7.map((d) => d.margin));
    const prev7Margin = avg(prev7.map((d) => d.margin));
    const marginTrend = last7Margin - prev7Margin;

    const last7Costs = sum(last7.map((d) => d.costs));
    const prev7Costs = sum(prev7.map((d) => d.costs));
    const costTrend = pctChange(last7Costs, prev7Costs);

    const direction =
      profitTrend > 3 ? "up" : profitTrend < -3 ? "down" : "flat";

    return {
      last7Profit,
      profitTrend,
      last7Margin,
      marginTrend,
      last7Costs,
      costTrend,
      direction,
    };
  }, [filtered]);

  // 5) Auto insights panel (simple rules — can be upgraded to OpenClaw later)
  const insights = useMemo(() => {
    const last7 = filtered.slice(-7);
    const prev7 = filtered.slice(-14, -7);

    const lastFuel = sum(last7.map((d) => d.fuel));
    const prevFuel = sum(prev7.map((d) => d.fuel));
    const fuelPct = pctChange(lastFuel, prevFuel);

    const lastTolls = sum(last7.map((d) => d.tolls));
    const prevTolls = sum(prev7.map((d) => d.tolls));
    const tollPct = pctChange(lastTolls, prevTolls);

    const lastPayroll = sum(last7.map((d) => d.payroll));
    const prevPayroll = sum(prev7.map((d) => d.payroll));
    const payrollPct = pctChange(lastPayroll, prevPayroll);

    const lastRevenue = sum(last7.map((d) => d.revenue));
    const prevRevenue = sum(prev7.map((d) => d.revenue));
    const revPct = pctChange(lastRevenue, prevRevenue);

    const lastProfit = sum(last7.map((d) => d.profit));
    const prevProfit = sum(prev7.map((d) => d.profit));
    const profitPct = pctChange(lastProfit, prevProfit);

    const anomalyDays = last7.filter((d) => (d.anomalyCount ?? 0) > 0).length;

    const notes: string[] = [];

    // revenue / profit first
    if (revPct > 8) notes.push(`Revenue is up ${revPct.toFixed(1)}% vs prior 7 days.`);
    if (revPct < -8) notes.push(`Revenue is down ${Math.abs(revPct).toFixed(1)}% vs prior 7 days.`);

    if (profitPct > 8) notes.push(`Profit is up ${profitPct.toFixed(1)}% vs prior 7 days.`);
    if (profitPct < -8) notes.push(`Profit is down ${Math.abs(profitPct).toFixed(1)}% vs prior 7 days.`);

    // cost drivers
    if (fuelPct > 10) notes.push(`Fuel spend spiked +${fuelPct.toFixed(1)}% (check routes + fuel pricing).`);
    if (tollPct > 10) notes.push(`Tolls increased +${tollPct.toFixed(1)}% (check toll-heavy routes).`);
    if (payrollPct > 10) notes.push(`Payroll rose +${payrollPct.toFixed(1)}% (overtime / staffing).`);

    if (anomalyDays > 0) notes.push(`${anomalyDays} of the last 7 days had anomalies flagged.`);

    if (notes.length === 0) notes.push("No major swings detected in the last 7 days.");

    return notes;
  }, [filtered]);

  const summary = useMemo(() => {
    const last = filtered[filtered.length - 1];
    const prev = filtered[filtered.length - 2];

    const lastVal = last ? ((last as any)[metric] as number) : 0;
    const prevVal = prev ? ((prev as any)[metric] as number) : 0;
    const delta = lastVal - prevVal;

    return { lastVal, delta };
  }, [filtered, metric]);

  // For anomaly overlay dots: mark points where anomalyCount>0
  const anomalyPoints = useMemo(() => {
    return filtered.filter((p) => (p.anomalyCount ?? 0) > 0).map((p) => p.date);
  }, [filtered]);

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-medium">
            {metricMeta[metric].label}
            {vehicleId !== "__ALL__" ? (
              <span className="text-neutral-400"> • {vehicles.find(v => v.id === vehicleId)?.label ?? vehicleId}</span>
            ) : null}
          </div>

          <div className="mt-1 text-xs text-neutral-400">
            Latest:{" "}
            <span className="text-neutral-200">{fmt(meta.kind, summary.lastVal)}</span>{" "}
            • Δ vs prior:{" "}
            <span className={summary.delta >= 0 ? "text-emerald-200" : "text-rose-200"}>
              {summary.delta >= 0 ? "+" : "-"}
              {fmt(meta.kind, Math.abs(summary.delta))}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Range */}
          {ranges.map((r) => (
            <button
              key={r.days}
              onClick={() => setRangeDays(r.days)}
              className={pillClass(rangeDays === r.days)}
              type="button"
            >
              {r.label}
            </button>
          ))}

          {/* Vehicle selector */}
          <select
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-neutral-200 outline-none"
            disabled={!vehicles.length}
            title={!vehicles.length ? "Vehicle filter available once imported rows exist" : ""}
          >
            <option value="__ALL__">All vehicles</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Metric pills */}
      <div className="px-5 py-4 border-b border-white/10 flex flex-wrap gap-2">
        {(Object.keys(metricMeta) as MetricKey[]).map((k) => (
          <button
            key={k}
            onClick={() => setMetric(k)}
            className={pillClass(k === metric)}
            type="button"
          >
            {metricMeta[k].label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="p-5 grid gap-4 lg:grid-cols-12">
        {/* Profit health indicator */}
        <div className="lg:col-span-12 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-medium">Health</div>
              <div className="mt-1 text-xs text-neutral-400">
                Last 7 days profit:{" "}
                <span className="text-neutral-200">{fmtMoney(health.last7Profit)}</span>{" "}
                • Trend:{" "}
                <span
                  className={
                    health.direction === "up"
                      ? "text-emerald-200"
                      : health.direction === "down"
                        ? "text-rose-200"
                        : "text-neutral-200"
                  }
                >
                  {health.direction === "up"
                    ? `↑ ${health.profitTrend.toFixed(1)}%`
                    : health.direction === "down"
                      ? `↓ ${Math.abs(health.profitTrend).toFixed(1)}%`
                      : `→ ${health.profitTrend.toFixed(1)}%`}
                </span>
                {" • "}Avg margin:{" "}
                <span className="text-neutral-200">{health.last7Margin.toFixed(2)}%</span>
                {" • "}Cost trend:{" "}
                <span className={health.costTrend <= 0 ? "text-emerald-200" : "text-rose-200"}>
                  {health.costTrend >= 0 ? "+" : "-"}
                  {Math.abs(health.costTrend).toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="text-xs text-neutral-500">
              Based on last 7 days vs previous 7 days
            </div>
          </div>
        </div>

        {/* Line chart + anomaly markers */}
        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="text-xs text-neutral-400 px-2 pt-1 flex items-center justify-between">
            <span>Line • {meta.label} over time</span>
            {importedRows?.length ? (
              <span className="text-neutral-500">
                {anomalyPoints.length ? `${anomalyPoints.length} anomaly day(s)` : "No anomalies in range"}
              </span>
            ) : (
              <span className="text-neutral-500">Import data to enable anomaly markers</span>
            )}
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filtered}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(10,10,10,0.9)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 12,
                    color: "white",
                  }}
                  formatter={(value: any) => fmt(meta.kind, Number(value))}
                />
                <Line
                  type="monotone"
                  dataKey={metric}
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth={2}
                  dot={false}
                />
                {/* Anomaly markers */}
                {importedRows?.length
                  ? filtered
                      .filter((p) => (p.anomalyCount ?? 0) > 0)
                      .map((p) => (
                        <ReferenceDot
                          key={p.date}
                          x={p.date}
                          y={(p as any)[metric] as number}
                          r={4}
                          fill="rgba(244,63,94,0.85)"
                          stroke="rgba(0,0,0,0.4)"
                          ifOverflow="extendDomain"
                        />
                      ))
                  : null}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bars */}
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="text-xs text-neutral-400 px-2 pt-1">Bars • Quick compare</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filtered}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="date" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
                <YAxis tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(10,10,10,0.9)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 12,
                    color: "white",
                  }}
                  formatter={(value: any) => fmt(meta.kind, Number(value))}
                />
                <Bar dataKey={metric} fill="rgba(255,255,255,0.35)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed charts: stacked costs + profit vs revenue */}
        <div className="lg:col-span-12 grid gap-4 md:grid-cols-2">
          {/* Stacked-ish costs: Area (fuel+tolls+payroll+insurance+other) */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-xs text-neutral-400 px-2 pt-1">
              Detailed • Cost components over time
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={filtered}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="date" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10,10,10,0.9)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: 12,
                      color: "white",
                    }}
                    formatter={(value: any, name: any) => {
                      const n = Number(value);
                      const label = String(name);
                      return [fmtMoney(n), label];
                    }}
                  />
                  <Area type="monotone" dataKey="fuel" stackId="c" stroke="rgba(255,255,255,0.4)" fill="rgba(255,255,255,0.10)" />
                  <Area type="monotone" dataKey="tolls" stackId="c" stroke="rgba(255,255,255,0.35)" fill="rgba(255,255,255,0.12)" />
                  <Area type="monotone" dataKey="payroll" stackId="c" stroke="rgba(255,255,255,0.30)" fill="rgba(255,255,255,0.14)" />
                  <Area type="monotone" dataKey="insurance" stackId="c" stroke="rgba(255,255,255,0.25)" fill="rgba(255,255,255,0.16)" />
                  <Area type="monotone" dataKey="other" stackId="c" stroke="rgba(255,255,255,0.20)" fill="rgba(255,255,255,0.18)" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="px-2 pb-2 text-[11px] text-neutral-500">
              This is your “where did the money go” chart.
            </div>
          </div>

          {/* Revenue vs Profit */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-xs text-neutral-400 px-2 pt-1">
              Detailed • Revenue vs Profit
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={filtered}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="date" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
                  <YAxis tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10,10,10,0.9)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: 12,
                      color: "white",
                    }}
                    formatter={(value: any, name: any) => {
                      const n = Number(value);
                      const label = String(name);
                      return [fmtMoney(n), label];
                    }}
                  />
                  <Bar dataKey="revenue" fill="rgba(255,255,255,0.25)" />
                  <Line type="monotone" dataKey="profit" stroke="rgba(255,255,255,0.90)" strokeWidth={2} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <div className="px-2 pb-2 text-[11px] text-neutral-500">
              If revenue rises but profit falls → costs are expanding.
            </div>
          </div>
        </div>

        {/* Auto insights panel */}
        <div className="lg:col-span-12 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-sm font-medium">Auto Insights</div>
          <div className="mt-1 text-xs text-neutral-400">
            Rule-based summary (we’ll swap to OpenClaw-generated insights later).
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {insights.map((t, i) => (
              <li
                key={i}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-neutral-200"
              >
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* “What you’re looking at” guide (steps for detailed charts) */}
        <div className="lg:col-span-12 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-sm font-medium">How to use these charts (quick)</div>
          <ol className="mt-3 space-y-2 text-sm text-neutral-200 list-decimal pl-5">
            <li>
              Pick a time window (7D / 30D / 90D). Start with 30D to spot patterns.
            </li>
            <li>
              Choose <span className="text-neutral-100">Profit</span> and confirm the direction in the Health bar.
              If profit trend is down, switch to <span className="text-neutral-100">Costs</span> next.
            </li>
            <li>
              Use <span className="text-neutral-100">Cost components</span> chart to see what’s driving spend
              (fuel spikes vs payroll spikes vs toll-heavy days).
            </li>
            <li>
              Use <span className="text-neutral-100">Revenue vs Profit</span>: if revenue rises but profit falls,
              you have margin compression (costs expanding faster than bookings).
            </li>
            <li>
              If anomalies exist, red dots show “weird days.” Click vehicle filter next to isolate which unit is causing it.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}

function sum(nums: number[]) {
  return nums.reduce((a, b) => a + (b ?? 0), 0);
}