"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { GlassCard, Money, Pill } from "@/components/ui";
import { mockDaily, mockOverview } from "@/lib/mock";
import type { CommandSeriesPoint } from "@/lib/command-series";

type WindowKey = "today" | "yesterday" | "3d" | "7d" | "30d";

const windows: { key: WindowKey; label: string; days?: number }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "3d", label: "3D", days: 3 },
  { key: "7d", label: "7D", days: 7 },
  { key: "30d", label: "30D", days: 30 },
];

function pillBtn(active: boolean) {
  return `shrink-0 rounded-full border px-4 py-2 text-sm transition ${
    active
      ? "border-white/20 bg-white/12"
      : "border-white/10 bg-white/5 hover:bg-white/10"
  }`;
}

function n(v: unknown) {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
}

function sum(points: CommandSeriesPoint[], key: keyof CommandSeriesPoint) {
  return points.reduce((acc, p) => acc + n(p[key]), 0);
}

function computeRollup(points: CommandSeriesPoint[]) {
  const revenue = sum(points, "revenue");
  const fuel = sum(points, "fuel");
  const tolls = sum(points, "tolls");
  const payroll = sum(points, "payroll");
  const insurance = sum(points, "insurance");
  const other = sum(points, "other");
  const miles = sum(points, "miles");
  const anomalyCount = sum(points, "anomalyCount");

  const costs = fuel + tolls + payroll + insurance + other;
  const profit = revenue - costs;
  const margin = revenue === 0 ? 0 : profit / revenue;
  const status: "good" | "bad" = profit >= 0 ? "good" : "bad";

  return {
    revenue,
    costs,
    profit,
    margin,
    fuel,
    tolls,
    payroll,
    insurance,
    other,
    miles,
    anomalyCount,
    status,
  };
}

function windowLabel(win: WindowKey) {
  if (win === "today") return "Today";
  if (win === "yesterday") return "Yesterday";
  if (win === "3d") return "Last 3 days";
  if (win === "7d") return "Last 7 days";
  return "Last 30 days";
}

function fmtMoneyCompact(n: number) {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (abs >= 10_000) return `$${Math.round(n / 1000)}k`;
  if (abs >= 1_000) return `$${(n / 1000).toFixed(1)}k`;
  return `$${Math.round(n).toLocaleString()}`;
}

export default function DailyPage() {
  const daily = mockDaily;
  const overview = mockOverview;

  const [win, setWin] = useState<WindowKey>("yesterday");

  const [series, setSeries] = useState<CommandSeriesPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<"imported" | "fallback">("fallback");

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        setLoading(true);
        const res = await fetch("/api/command-series?days=30", {
          cache: "no-store",
        });
        const json = (await res.json()) as { series?: CommandSeriesPoint[] };

        const s = Array.isArray(json.series) ? json.series : [];
        if (!alive) return;

        setSeries(s);
        setSource(s.length ? "imported" : "fallback");
      } catch {
        if (!alive) return;
        setSeries([]);
        setSource("fallback");
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, []);

  const points = useMemo(() => {
    const s = series ?? [];
    if (!s.length) return [];

    if (win === "today") return [s[s.length - 1]];

    if (win === "yesterday") {
      if (s.length >= 2) return [s[s.length - 2]];
      return [s[s.length - 1]];
    }

    const days = windows.find((w) => w.key === win)?.days ?? 1;
    return s.slice(-days);
  }, [series, win]);

  const rollup = useMemo(() => {
    if (points.length) return computeRollup(points);

    const fallbackPoint: CommandSeriesPoint = {
      date: String(daily.label ?? "fallback"),
      revenue: n(daily.revenue),
      fuel: n(daily.fuel),
      tolls: n(daily.tolls),
      insurance: n(daily.insurance),
      payroll: n(daily.payroll),
      other: n(daily.other ?? 0),
      miles: n(overview?.yesterdayMiles ?? 0),
      anomalyCount: n(overview?.anomalies?.length ?? 0),
    };

    return computeRollup([fallbackPoint]);
  }, [points, daily, overview]);

  const label = windowLabel(win);

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      {/* Sticky top */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-neutral-950/70 backdrop-blur-xl">
        <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] tracking-[0.22em] text-neutral-500">
              ROYAL
            </div>
            <div className="text-lg font-semibold tracking-tight text-neutral-100">
              Daily Console
            </div>
            <div className="text-[11px] text-neutral-500 mt-0.5">
              {loading ? "Loading…" : `Data: ${source}`}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/command"
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition"
            >
              Command
            </Link>
            <Link
              href="/fleet"
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition"
            >
              Fleet
            </Link>
          </div>
        </div>

        {/* Timeframe pills */}
        <div className="px-4 pb-3 flex gap-2 overflow-x-auto">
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
        </div>
      </header>

      <div className="px-4 py-5 space-y-4">
        {/* Hero */}
        <GlassCard className="p-5 shadow-[0_12px_50px_rgba(0,0,0,0.40)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-neutral-500 tracking-wide">
                WINDOW
              </div>
              <div className="mt-1 text-2xl font-semibold tracking-tight">
                {label}
              </div>

              <div className="mt-2 text-sm text-neutral-400 flex items-center gap-2">
                <span>Status:</span>
                <Pill
                  tone={rollup.status}
                  className="px-4 py-1.5 text-xs tracking-[0.18em]"
                >
                  {rollup.status === "good" ? "IN THE GREEN" : "IN THE RED"}
                </Pill>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-neutral-500 tracking-wide">
                PROFIT
              </div>
              <div
                className={`mt-1 text-2xl font-semibold tracking-tight ${
                  rollup.profit >= 0 ? "text-emerald-200" : "text-rose-200"
                }`}
              >
                {rollup.profit >= 0 ? "+" : "-"}
                {fmtMoneyCompact(Math.abs(rollup.profit))}
              </div>
              <div className="mt-1 text-xs text-neutral-500">
                Margin {Math.round(rollup.margin * 100)}%
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <TapCard
              href="/details/revenue"
              title="Revenue"
              value={<Money value={rollup.revenue} />}
            />
            <TapCard
              href="/details/costs"
              title="Total Costs"
              value={<Money value={rollup.costs} />}
            />
          </div>
        </GlassCard>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <Quick href="/details/trends" label="Trends" sub="Charts + filters" />
          <Quick href="/ops" label="Ops" sub="OpenClaw feed" />
          <Quick href="/connect" label="Connect" sub="APIs + uploads" />
          <Quick href="/settings" label="Settings" sub="Login + keys" />
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-2 gap-3">
          <TapCard
            href="/details/miles"
            title="Miles"
            value={`${Math.round(rollup.miles).toLocaleString()} mi`}
          />
          <TapCard
            href="/details/anomalies"
            title="Anomalies"
            value={`${Math.round(rollup.anomalyCount)}`}
          />
          <TapCard
            href="/details/fuel"
            title="Fuel"
            value={<Money value={rollup.fuel} />}
          />
          <TapCard
            href="/details/tolls"
            title="Tolls"
            value={<Money value={rollup.tolls} />}
          />
          <TapCard
            href="/details/payroll"
            title="Payroll"
            value={<Money value={rollup.payroll} />}
          />
          <TapCard
            href="/details/costs"
            title="Insurance"
            value={<Money value={rollup.insurance} />}
          />
        </div>

        {/* Cost breakdown */}
        <GlassCard className="p-5">
          <div className="flex items-center justify-between">
            <div className="text-base font-semibold tracking-tight">
              Cost breakdown
            </div>
            <Link
              href="/details/costs"
              className="text-sm text-neutral-400 hover:text-neutral-200 transition"
            >
              Open →
            </Link>
          </div>

          <div className="mt-4 space-y-2">
            <ListRow
              href="/details/fuel"
              label="Fuel"
              right={<Money value={rollup.fuel} />}
            />
            <ListRow
              href="/details/tolls"
              label="Tolls"
              right={<Money value={rollup.tolls} />}
            />
            <ListRow
              href="/details/payroll"
              label="Payroll"
              right={<Money value={rollup.payroll} />}
            />
            <ListRow
              href="/details/costs"
              label="Insurance"
              right={<Money value={rollup.insurance} />}
            />
            <ListRow
              href="/details/costs"
              label="Other"
              right={<Money value={rollup.other} />}
            />
          </div>
        </GlassCard>

        {/* Notes */}
        <Link
          href="/details/notes"
          className="block rounded-3xl border border-white/10 bg-white/[0.06] p-5 hover:bg-white/10 transition"
        >
          <div className="text-base font-semibold tracking-tight">Notes</div>
          <div className="mt-2 text-sm text-neutral-200">
            {win === "today" || win === "yesterday"
              ? daily.notes
              : `Notes are per-day for now. You're viewing ${label}.`}
          </div>
          <div className="mt-2 text-xs text-neutral-500">Tap to edit later →</div>
        </Link>

        <div className="pb-8 text-[11px] text-neutral-600">
          Tip: When imports are connected, the header will show <span className="text-neutral-400">Data: imported</span>.
        </div>
      </div>
    </main>
  );
}

/* ---------- small components ---------- */

function TapCard({
  href,
  title,
  value,
}: {
  href: string;
  title: string;
  value: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="block rounded-3xl border border-white/10 bg-white/[0.06] p-4 hover:bg-white/10 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
    >
      <div className="text-xs text-neutral-500 tracking-wide">{title}</div>
      <div className="mt-2 text-lg font-semibold tracking-tight">{value}</div>
      <div className="mt-2 text-[11px] text-neutral-600">Open →</div>
    </Link>
  );
}

function Quick({ href, label, sub }: { href: string; label: string; sub: string }) {
  return (
    <Link
      href={href}
      className="block rounded-3xl border border-white/10 bg-white/[0.06] p-4 hover:bg-white/10 transition"
    >
      <div className="text-base font-semibold tracking-tight">{label}</div>
      <div className="mt-1 text-sm text-neutral-400">{sub}</div>
      <div className="mt-2 text-[11px] text-neutral-600">Open →</div>
    </Link>
  );
}

function ListRow({
  href,
  label,
  right,
}: {
  href: string;
  label: string;
  right: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 hover:bg-white/10 transition"
    >
      <span className="text-sm text-neutral-200">{label}</span>
      <span className="text-sm font-semibold">{right}</span>
    </Link>
  );
}