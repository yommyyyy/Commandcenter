"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { GlassCard, Money, Pill } from "@/components/ui";
import { AlertsBanner } from "@/components/alerts-banner";
import type { DailyReport, Overview } from "@/lib/types";
import type { CommandSeriesPoint } from "@/lib/command-series";

type WindowKey = "today" | "yesterday" | "3d" | "5d" | "7d" | "30d";

const windows: { key: WindowKey; label: string; days?: number }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "3d", label: "3D", days: 3 },
  { key: "5d", label: "5D", days: 5 },
  { key: "7d", label: "7D", days: 7 },
  { key: "30d", label: "30D", days: 30 },
];

function pillBtn(active: boolean) {
  return `rounded-xl border px-3 py-2 text-sm transition ${
    active
      ? "border-white/20 bg-white/10"
      : "border-white/10 bg-white/5 hover:bg-white/10"
  }`;
}

function calcFromPoint(p: CommandSeriesPoint) {
  const totalCost = p.fuel + p.tolls + p.insurance + p.payroll + (p.other ?? 0);
  const profit = p.revenue - totalCost;
  const margin = p.revenue === 0 ? 0 : profit / p.revenue;
  const status: "good" | "bad" = profit >= 0 ? "good" : "bad";
  return { totalCost, profit, margin, status };
}

function sum(points: CommandSeriesPoint[], key: keyof CommandSeriesPoint) {
  return points.reduce((acc, p) => acc + Number(p[key] ?? 0), 0);
}

function dateLabel(key: WindowKey, lastDay?: string) {
  if (key === "today") return "Today";
  if (key === "yesterday") return "Yesterday";
  if (key === "3d") return "Last 3 days";
  if (key === "5d") return "Last 5 days";
  if (key === "7d") return "Last 7 days";
  if (key === "30d") return "Last 30 days";
  return lastDay ?? "";
}

export function CommandCenter({
  daily,
  overview,
  series,
}: {
  daily: DailyReport;
  overview: Overview;
  series: CommandSeriesPoint[];
}) {
  const [win, setWin] = useState<WindowKey>("yesterday");

  const windowPoints = useMemo(() => {
    const s = series?.length ? series : [];
    if (!s.length) return [];

    if (win === "today") return [s[s.length - 1]];
    if (win === "yesterday") return [s[s.length - 2] ?? s[s.length - 1]];

    const w = windows.find((x) => x.key === win);
    const days = w?.days ?? 1;
    return s.slice(-days);
  }, [series, win]);

  const rollup = useMemo(() => {
    // Fallback to "daily" if we don't have series points
    if (!windowPoints.length) {
      const fallbackPoint: CommandSeriesPoint = {
        date: daily.label,
        revenue: daily.revenue,
        fuel: daily.fuel,
        tolls: daily.tolls,
        insurance: daily.insurance,
        payroll: daily.payroll,
        other: daily.other ?? 0,
        miles: overview?.yesterdayMiles ?? 0,
        anomalyCount: overview?.anomalies?.length ?? 0,
      };

      const { totalCost, profit, margin, status } = calcFromPoint(fallbackPoint);

      return {
        points: [fallbackPoint],
        revenue: fallbackPoint.revenue,
        costs: totalCost,
        profit,
        margin,
        status,
        fuel: fallbackPoint.fuel,
        tolls: fallbackPoint.tolls,
        payroll: fallbackPoint.payroll,
        insurance: fallbackPoint.insurance,
        miles: fallbackPoint.miles ?? 0,
        anomalyCount: fallbackPoint.anomalyCount ?? 0,
      };
    }

    const revenue = sum(windowPoints, "revenue");
    const fuel = sum(windowPoints, "fuel");
    const tolls = sum(windowPoints, "tolls");
    const payroll = sum(windowPoints, "payroll");
    const insurance = sum(windowPoints, "insurance");
    const other = sum(windowPoints, "other");
    const miles = sum(windowPoints, "miles");
    const anomalyCount = sum(windowPoints, "anomalyCount");

    const totalCost = fuel + tolls + payroll + insurance + other;
    const profit = revenue - totalCost;
    const margin = revenue === 0 ? 0 : profit / revenue;
    const status: "good" | "bad" = profit >= 0 ? "good" : "bad";

    return {
      points: windowPoints,
      revenue,
      costs: totalCost,
      profit,
      margin,
      status,
      fuel,
      tolls,
      payroll,
      insurance,
      miles,
      anomalyCount,
    };
  }, [windowPoints, daily, overview]);

  const headerLabel = useMemo(() => {
    const lastDay = rollup.points[rollup.points.length - 1]?.date;
    return dateLabel(win, lastDay);
  }, [rollup.points, win]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.32em] text-neutral-400">
            ROYAL TRANSPORTATION SYSTEM
          </p>
          <h1 className="mt-1 text-2xl font-semibold">Command Center</h1>

          <p className="text-sm text-neutral-400">
            Status:{" "}
            <Pill tone={rollup.status}>
              {rollup.status === "good" ? "● IN THE GREEN" : "● IN THE RED"}
            </Pill>
            <span className="ml-2">{headerLabel}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {windows.map((w) => (
            <button
              key={w.key}
              onClick={() => setWin(w.key)}
              className={pillBtn(win === w.key)}
              type="button"
            >
              {w.label}
            </button>
          ))}

          <Link
            href="/daily"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-neutral-200 hover:bg-white/10 transition"
          >
            Mobile View
          </Link>
        </div>
      </div>

      {/* Alerts */}
      <div className="mt-5">
        <div className="mb-2 text-[11px] tracking-[0.28em] text-neutral-500">
          ALERTS
        </div>
        <AlertsBanner />
      </div>

      {/* KPI strip */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KPIBlock href="/details/revenue" title="Revenue" value={rollup.revenue} />
        <KPIBlock href="/details/costs" title="Total Costs" value={rollup.costs} />
        <KPIBlock
          href="/details/profit"
          title="Profit"
          value={rollup.profit}
          tone={rollup.status}
        />
        <KPITextBlock
          href="/details/margin"
          title="Margin"
          value={`${Math.round(rollup.margin * 100)}%`}
          sub="Open margin →"
        />
      </div>

      {/* Main grid */}
      <div className="mt-6 grid gap-3 lg:grid-cols-12">
        {/* Left: Ops */}
        <GlassCard className="lg:col-span-4 p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium">Operations (window)</div>
            <Pill tone={rollup.status}>
              {rollup.status === "good" ? "● STABLE" : "● WATCH"}
            </Pill>
          </div>

          <div className="mt-4 space-y-3">
            <RowLink label="Fuel" value={rollup.fuel} href="/details/fuel" />
            <RowLink label="Tolls" value={rollup.tolls} href="/details/tolls" />
            <RowLink label="Insurance" value={rollup.insurance} href="/details/costs" />
            <RowLink label="Payroll" value={rollup.payroll} href="/details/payroll" />
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-xs text-neutral-400">Notes</div>
            <div className="mt-1 text-sm text-neutral-200">
              {win === "today" || win === "yesterday"
                ? daily.notes
                : `Viewing ${headerLabel}. Notes are per-day right now (we’ll add window notes later).`}
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <Link
              href="/details/costs"
              className="flex-1 text-center rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition"
            >
              Edit (next)
            </Link>
            <Link
              href="/details/costs"
              className="flex-1 text-center rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition"
            >
              Export (next)
            </Link>
          </div>
        </GlassCard>

        {/* Right: Fleet intelligence */}
        <div className="lg:col-span-8 grid gap-3">
          <div className="grid gap-3 md:grid-cols-2">
            <KPITextCard
              href="/details/miles"
              title="Distance Traveled"
              big={`${Math.round(rollup.miles).toLocaleString()} mi`}
              sub={`${headerLabel} • (from imported series / API next)`}
            />
            <KPITextCard
              href="/fleet"
              title="Top Vehicle (Miles)"
              big={overview.topVehicle.name}
              sub={`${overview.topVehicle.miles.toLocaleString()} mi yesterday`}
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <KPIListCard
              href="/details/occurrences"
              title="Strange Occurrences"
              items={overview.occurrences.map((o) => ({
                a: o.title,
                b: o.vehicle,
                c: o.detail,
              }))}
            />
            <KPIListCard
              href="/details/anomalies"
              title="Anomalies"
              items={overview.anomalies.map((a) => ({
                a: a.title,
                b: a.badge,
                c: a.detail,
                tone: a.tone,
              }))}
            />
          </div>

          <KPITextCard
            href="/details/trends"
            title="Trends"
            big="Open charts"
            sub="Revenue • Costs • Profit • Margin • Miles"
          />
        </div>
      </div>
    </div>
  );
}

/* ------- Small UI blocks ------- */

function KPIBlock({
  href,
  title,
  value,
  tone = "neutral",
}: {
  href: string;
  title: string;
  value: number;
  tone?: "neutral" | "good" | "bad";
}) {
  return (
    <Link
      href={href}
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20 rounded-2xl"
    >
      <GlassCard className="p-5 hover:bg-white/10 transition">
        <div className="text-xs text-neutral-400">{title}</div>
        <div className="mt-1 text-xl font-semibold">
          {tone === "neutral" ? (
            <Money value={value} />
          ) : (
            <span className={tone === "good" ? "text-emerald-200" : "text-rose-200"}>
              {value >= 0 ? "+" : "-"}
              <Money value={Math.abs(value)} />
            </span>
          )}
        </div>
        <div className="mt-2 text-xs text-neutral-500">Open →</div>
      </GlassCard>
    </Link>
  );
}

function KPITextBlock({
  href,
  title,
  value,
  sub,
}: {
  href: string;
  title: string;
  value: string;
  sub?: string;
}) {
  return (
    <Link
      href={href}
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20 rounded-2xl"
    >
      <GlassCard className="p-5 hover:bg-white/10 transition">
        <div className="text-xs text-neutral-400">{title}</div>
        <div className="mt-1 text-xl font-semibold">{value}</div>
        {sub ? <div className="mt-2 text-xs text-neutral-500">{sub}</div> : null}
      </GlassCard>
    </Link>
  );
}

function RowLink({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link
      href={href}
      className="block rounded-xl border border-white/10 bg-white/5 px-4 py-3 hover:bg-white/10 transition"
    >
      <div className="flex items-center justify-between">
        <div className="text-sm text-neutral-200">{label}</div>
        <div className="text-sm font-semibold">
          <Money value={value} />
        </div>
      </div>
      <div className="mt-1 text-[11px] text-neutral-500">Open breakdown →</div>
    </Link>
  );
}

function KPITextCard({
  href,
  title,
  big,
  sub,
}: {
  href: string;
  title: string;
  big: string;
  sub: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
    >
      <GlassCard className="p-5 hover:bg-white/10 transition">
        <div className="text-sm font-medium">{title}</div>
        <div className="mt-2 text-3xl font-semibold">{big}</div>
        <div className="mt-2 text-sm text-neutral-400">{sub}</div>
        <div className="mt-2 text-xs text-neutral-500">Open →</div>
      </GlassCard>
    </Link>
  );
}

function KPIListCard({
  href,
  title,
  items,
}: {
  href: string;
  title: string;
  items: { a: string; b: string; c: string; tone?: "good" | "bad" | "neutral" }[];
}) {
  return (
    <Link
      href={href}
      className="block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
    >
      <GlassCard className="p-5 hover:bg-white/10 transition">
        <div className="flex items-center justify-between">
          <div className="text-sm font-medium">{title}</div>
          <span className="text-xs text-neutral-500">Open →</span>
        </div>

        <ul className="mt-3 space-y-2 text-sm">
          {items.map((x, i) => (
            <li
              key={i}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-neutral-200">{x.a}</span>
                <span className="text-xs text-neutral-400">{x.b}</span>
              </div>
              <div className="mt-1 text-xs text-neutral-400">{x.c}</div>
            </li>
          ))}
        </ul>
      </GlassCard>
    </Link>
  );
}