import { NextResponse } from "next/server";
import { readImportedMetrics } from "@/lib/metrics-store";
import { buildSeries } from "@/lib/details-series";

function sum(nums: number[]) {
  return nums.reduce((a, b) => a + (b ?? 0), 0);
}
function pctChange(curr: number, prev: number) {
  if (prev === 0) return curr === 0 ? 0 : 100;
  return ((curr - prev) / Math.abs(prev)) * 100;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const days = Math.min(365, Math.max(7, Number(url.searchParams.get("days") ?? 30)));

  const imported = readImportedMetrics();
  const rows = (imported?.rows ?? []) as any[];

  // Build daily rollups from imported metrics
  const series = buildSeries(rows).slice(-days);

  // If no imported metrics yet, return a gentle message
  if (!series.length) {
    return NextResponse.json({
      days,
      insights: ["No imported metrics yet. Upload/import data to generate insights."],
    });
  }

  const last7 = series.slice(-7);
  const prev7 = series.slice(-14, -7);

  const revPct = pctChange(sum(last7.map((d) => d.revenue)), sum(prev7.map((d) => d.revenue)));
  const profitPct = pctChange(sum(last7.map((d) => d.profit)), sum(prev7.map((d) => d.profit)));
  const fuelPct = pctChange(sum(last7.map((d) => d.fuel)), sum(prev7.map((d) => d.fuel)));
  const tollPct = pctChange(sum(last7.map((d) => d.tolls)), sum(prev7.map((d) => d.tolls)));
  const payrollPct = pctChange(sum(last7.map((d) => d.payroll)), sum(prev7.map((d) => d.payroll)));

  const anomalyDays = last7.filter((d) => (d.anomalyCount ?? 0) > 0).length;

  const insights: string[] = [];

  if (revPct > 8) insights.push(`Revenue is up ${revPct.toFixed(1)}% vs prior 7 days.`);
  if (revPct < -8) insights.push(`Revenue is down ${Math.abs(revPct).toFixed(1)}% vs prior 7 days.`);

  if (profitPct > 8) insights.push(`Profit is up ${profitPct.toFixed(1)}% vs prior 7 days.`);
  if (profitPct < -8) insights.push(`Profit is down ${Math.abs(profitPct).toFixed(1)}% vs prior 7 days.`);

  if (fuelPct > 10) insights.push(`Fuel spend spiked +${fuelPct.toFixed(1)}% (pricing/routes).`);
  if (tollPct > 10) insights.push(`Tolls increased +${tollPct.toFixed(1)}% (routing).`);
  if (payrollPct > 10) insights.push(`Payroll rose +${payrollPct.toFixed(1)}% (overtime/staffing).`);

  if (anomalyDays > 0) insights.push(`${anomalyDays} of the last 7 days had anomalies flagged.`);

  if (!insights.length) insights.push("No major swings detected in the last 7 days.");

  return NextResponse.json({ days, insights });
}