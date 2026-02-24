import { NextResponse } from "next/server";
import { readImportedMetrics } from "@/lib/metrics-store";
import { buildSeries } from "@/lib/details-series";

type Alert = {
  id: string;
  severity: "info" | "warn" | "critical";
  title: string;
  detail: string;
  metric?: string;
  date?: string;
};

function sum(nums: number[]) {
  return nums.reduce((a, b) => a + (b ?? 0), 0);
}

export async function GET() {
  const imported = readImportedMetrics();
  const rows = (imported?.rows ?? []) as any[];
  const series = buildSeries(rows);

  const alerts: Alert[] = [];

  if (series.length >= 14) {
    const last7 = series.slice(-7);
    const prev7 = series.slice(-14, -7);

    const lastFuel = sum(last7.map((d) => d.fuel));
    const prevFuel = sum(prev7.map((d) => d.fuel));
    const lastProfit = sum(last7.map((d) => d.profit));
    const prevProfit = sum(prev7.map((d) => d.profit));
    const lastCosts = sum(last7.map((d) => d.costs));
    const prevCosts = sum(prev7.map((d) => d.costs));

    const fuelJump = prevFuel > 0 ? (lastFuel - prevFuel) / prevFuel : 0;
    const profitDrop = prevProfit !== 0 ? (lastProfit - prevProfit) / Math.abs(prevProfit) : 0;
    const costJump = prevCosts > 0 ? (lastCosts - prevCosts) / prevCosts : 0;

    if (fuelJump > 0.15) {
      alerts.push({
        id: "fuel-spike",
        severity: "warn",
        title: "Fuel cost spike",
        detail: `Fuel is up ${(fuelJump * 100).toFixed(1)}% vs prior 7 days.`,
        metric: "fuel",
      });
    }

    if (costJump > 0.12) {
      alerts.push({
        id: "costs-up",
        severity: "warn",
        title: "Costs rising",
        detail: `Total costs are up ${(costJump * 100).toFixed(1)}% vs prior 7 days.`,
        metric: "costs",
      });
    }

    if (profitDrop < -0.12) {
      alerts.push({
        id: "profit-down",
        severity: "critical",
        title: "Profit trending down",
        detail: `Profit is down ${Math.abs(profitDrop * 100).toFixed(1)}% vs prior 7 days.`,
        metric: "profit",
      });
    }
  }

  // Daily anomaly days
  const recent = series.slice(-14);
  const anomalyDays = recent.filter((d) => (d.anomalyCount ?? 0) > 0);
  if (anomalyDays.length) {
    const last = anomalyDays[anomalyDays.length - 1];
    alerts.push({
      id: "anomaly-days",
      severity: "info",
      title: "Anomaly days detected",
      detail: `${anomalyDays.length} day(s) in last 14 had anomalies flagged.`,
      date: last.date,
      metric: "anomalies",
    });
  }

  if (!rows.length) {
    alerts.push({
      id: "no-data",
      severity: "info",
      title: "No imported metrics yet",
      detail: "Upload/import data to enable real alerts.",
    });
  }

  return NextResponse.json({ alerts });
}