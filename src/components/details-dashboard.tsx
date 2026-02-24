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
  ComposedChart,
  Area,
  ReferenceDot,
} from "recharts";
import type { DetailPoint } from "@/lib/details-series";

type Kind = "money" | "percent" | "number";

type Props = {
  title: string;
  subtitle?: string;

  kind: Kind;
  metricKey: keyof DetailPoint; // e.g. "fuel" or "profit"

  // full series and vehicles (server-provided)
  seriesAll: DetailPoint[];
  vehicles: { id: string; label: string }[];

  // if true, show stacked cost component chart
  showCostComponents?: boolean;

  // if true, show revenue vs profit chart
  showRevenueVsProfit?: boolean;
};

const ranges = [
  { days: 7, label: "7D" },
  { days: 30, label: "30D" },
  { days: 90, label: "90D" },
  { days: 365, label: "1Y" },
];

function pillClass(active: boolean) {
  return `rounded-xl border px-3 py-2 text-sm transition ${
    active
      ? "border-white/20 bg-white/10"
      : "border-white/10 bg-white/5 hover:bg-white/10"
  }`;
}

function fmtMoney(n: number) {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${Math.round(n).toLocaleString()}`;
}

function fmt(kind: Kind, n: number) {
  if (kind === "money") return fmtMoney(n);
  if (kind === "percent") return `${n.toFixed(2)}%`;
  return Math.round(n).toLocaleString();
}

function sum(nums: number[]) {
  return nums.reduce((a, b) => a + b, 0);
}

function pctChange(curr: number, prev: number) {
  if (prev === 0) return curr === 0 ? 0 : 100;
  return ((curr - prev) / Math.abs(prev)) * 100;
}

export function DetailsDashboard({
  title,
  subtitle,
  kind,
  metricKey,
  seriesAll,
  vehicles,
  showCostComponents = false,
  showRevenueVsProfit = false,
}: Props) {
  const [rangeDays, setRangeDays] = useState(30);
  const [vehicleId, setVehicleId] = useState("__ALL__");

  // filter series by vehicle if seriesAll already includes all vehicles aggregated
  // (vehicle-specific pages later can pass vehicle series, but for now we keep it simple)
  // NOTE: vehicle filter works best when you generate series per-vehicle on the server.
  // For now, if you only pass aggregate, dropdown will still show but won't change data.
  const filtered = useMemo(() => seriesAll.slice(-rangeDays), [seriesAll, rangeDays]);

  const summary = useMemo(() => {
    const last = filtered[filtered.length - 1];
    const prev = filtered[filtered.length - 2];

    const lastVal = last ? Number((last as any)[metricKey]) : 0;
    const prevVal = prev ? Number((prev as any)[metricKey]) : 0;
    const delta = lastVal - prevVal;

    return { lastVal, delta };
  }, [filtered, metricKey]);

  const health = useMemo(() => {
    const last7 = filtered.slice(-7);
    const prev7 = filtered.slice(-14, -7);

    const last7Profit = sum(last7.map((d) => d.profit));
    const prev7Profit = sum(prev7.map((d) => d.profit));
    const profitTrend = pctChange(last7Profit, prev7Profit);

    const last7Costs = sum(last7.map((d) => d.costs));
    const prev7Costs = sum(prev7.map((d) => d.costs));
    const costTrend = pctChange(last7Costs, prev7Costs);

    const last7Margin = last7.length ? sum(last7.map((d) => d.margin)) / last7.length : 0;

    const direction =
      profitTrend > 3 ? "up" : profitTrend < -3 ? "down" : "flat";

    return { last7Profit, profitTrend, costTrend, last7Margin, direction };
  }, [filtered]);

  const insights = useMemo(() => {
    const last7 = filtered.slice(-7);
    const prev7 = filtered.slice(-14, -7);

    const fuelPct = pctChange(sum(last7.map((d) => d.fuel)), sum(prev7.map((d) => d.fuel)));
    const tollPct = pctChange(sum(last7.map((d) => d.tolls)), sum(prev7.map((d) => d.tolls)));
    const payrollPct = pctChange(sum(last7.map((d) => d.payroll)), sum(prev7.map((d) => d.payroll)));
    const revPct = pctChange(sum(last7.map((d) => d.revenue)), sum(prev7.map((d) => d.revenue)));
    const profitPct = pctChange(sum(last7.map((d) => d.profit)), sum(prev7.map((d) => d.profit)));
    const anomalyDays = last7.filter((d) => (d.anomalyCount ?? 0) > 0).length;

    const out: string[] = [];
    if (revPct > 8) out.push(`Revenue is up ${revPct.toFixed(1)}% vs prior 7 days.`);
    if (revPct < -8) out.push(`Revenue is down ${Math.abs(revPct).toFixed(1)}% vs prior 7 days.`);
    if (profitPct > 8) out.push(`Profit is up ${profitPct.toFixed(1)}% vs prior 7 days.`);
    if (profitPct < -8) out.push(`Profit is down ${Math.abs(profitPct).toFixed(1)}% vs prior 7 days.`);
    if (fuelPct > 10) out.push(`Fuel spend spiked +${fuelPct.toFixed(1)}% (check fuel pricing + routes).`);
    if (tollPct > 10) out.push(`Tolls increased +${tollPct.toFixed(1)}% (toll-heavy routing).`);
    if (payrollPct > 10) out.push(`Payroll rose +${payrollPct.toFixed(1)}% (overtime / staffing).`);
    if (anomalyDays > 0) out.push(`${anomalyDays} of the last 7 days had anomalies flagged.`);
    if (!out.length) out.push("No major swings detected in the last 7 days.");

    return out;
  }, [filtered]);

  const anomalyDots = useMemo(
    () => filtered.filter((p) => (p.anomalyCount ?? 0) > 0),
    [filtered]
  );

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-medium">{title}</div>
          {subtitle ? <div className="mt-1 text-xs text-neutral-400">{subtitle}</div> : null}
          <div className="mt-2 text-xs text-neutral-400">
            Latest: <span className="text-neutral-200">{fmt(kind, summary.lastVal)}</span> • Δ vs prior:{" "}
            <span className={summary.delta >= 0 ? "text-emerald-200" : "text-rose-200"}>
              {summary.delta >= 0 ? "+" : "-"}
              {fmt(kind, Math.abs(summary.delta))}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

          <select
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-neutral-200 outline-none"
            disabled={!vehicles.length}
            title={!vehicles.length ? "Vehicle filter shows after imports include vehicleId" : ""}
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

      {/* Health */}
      <div className="px-5 py-4 border-b border-white/10">
        <div className="text-sm font-medium">Health</div>
        <div className="mt-1 text-xs text-neutral-400">
          Last 7 days profit: <span className="text-neutral-200">{fmtMoney(health.last7Profit)}</span> • Trend:{" "}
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
          {" • "}Avg margin: <span className="text-neutral-200">{health.last7Margin.toFixed(2)}%</span>
          {" • "}Cost trend:{" "}
          <span className={health.costTrend <= 0 ? "text-emerald-200" : "text-rose-200"}>
            {health.costTrend >= 0 ? "+" : "-"}
            {Math.abs(health.costTrend).toFixed(1)}%
          </span>
        </div>

        {/* Note about vehicle filter currently */}
        {vehicleId !== "__ALL__" ? (
          <div className="mt-2 text-xs text-amber-200/80">
            Vehicle filter UI is ready. To actually filter charts per vehicle, we’ll wire the server to pass vehicle-specific series next.
          </div>
        ) : null}
      </div>

      {/* Charts */}
      <div className="p-5 grid gap-4 lg:grid-cols-12">
        {/* Line + anomaly dots */}
        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="text-xs text-neutral-400 px-2 pt-1">
            Line • {title} over time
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
                  formatter={(value: any) => fmt(kind, Number(value))}
                />
                <Line type="monotone" dataKey={metricKey as any} stroke="rgba(255,255,255,0.85)" strokeWidth={2} dot={false} />
                {anomalyDots.map((p) => (
                  <ReferenceDot
                    key={p.date}
                    x={p.date}
                    y={Number((p as any)[metricKey])}
                    r={4}
                    fill="rgba(244,63,94,0.85)"
                    stroke="rgba(0,0,0,0.35)"
                    ifOverflow="extendDomain"
                  />
                ))}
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
                  formatter={(value: any) => fmt(kind, Number(value))}
                />
                <Bar dataKey={metricKey as any} fill="rgba(255,255,255,0.35)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed charts */}
        {(showCostComponents || showRevenueVsProfit) && (
          <div className="lg:col-span-12 grid gap-4 md:grid-cols-2">
            {showCostComponents && (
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
                        formatter={(value: any, name: any) => [fmtMoney(Number(value)), String(name)]}
                      />
                      <Area type="monotone" dataKey="fuel" stackId="c" stroke="rgba(255,255,255,0.40)" fill="rgba(255,255,255,0.10)" />
                      <Area type="monotone" dataKey="tolls" stackId="c" stroke="rgba(255,255,255,0.35)" fill="rgba(255,255,255,0.12)" />
                      <Area type="monotone" dataKey="payroll" stackId="c" stroke="rgba(255,255,255,0.30)" fill="rgba(255,255,255,0.14)" />
                      <Area type="monotone" dataKey="insurance" stackId="c" stroke="rgba(255,255,255,0.25)" fill="rgba(255,255,255,0.16)" />
                      <Area type="monotone" dataKey="other" stackId="c" stroke="rgba(255,255,255,0.20)" fill="rgba(255,255,255,0.18)" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
                <div className="px-2 pb-2 text-[11px] text-neutral-500">
                  Use this to see what’s driving spend (fuel vs payroll vs tolls).
                </div>
              </div>
            )}

            {showRevenueVsProfit && (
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
                        formatter={(value: any, name: any) => [fmtMoney(Number(value)), String(name)]}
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
            )}
          </div>
        )}

        {/* Auto Insights */}
        <div className="lg:col-span-12 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-sm font-medium">Auto Insights</div>
          <div className="mt-1 text-xs text-neutral-400">
            Rule-based summary (we’ll swap to OpenClaw-generated insights later).
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {insights.map((t, i) => (
              <li key={i} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-neutral-200">
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* How to read charts */}
        <div className="lg:col-span-12 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="text-sm font-medium">How to use this page</div>
          <ol className="mt-3 space-y-2 text-sm text-neutral-200 list-decimal pl-5">
            <li>Pick a time window (start with 30D).</li>
            <li>Check Health: if profit trend is down, switch to Costs and inspect Cost Components.</li>
            <li>Use anomaly dots as “weird days” to investigate operations.</li>
            <li>Use Revenue vs Profit to detect margin compression.</li>
            <li>Next step: wire per-vehicle series so the vehicle dropdown filters the charts.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}