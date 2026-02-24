import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), ".data");
const METRICS_PATH = path.join(DATA_DIR, "metrics.json");

export type ImportedMetrics = {
  generatedAt: string; // ISO
  range: { startISO: string; endISO: string };
  summary?: {
    revenue?: number;
    totalCosts?: number;
    profit?: number;
    profitMargin?: number;
    totalMiles?: number;
  };
  rows: Array<{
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
    notes?: string;
  }>;
  occurrences?: Array<{
    ts: string;
    vehicleId?: string;
    unit?: string;
    type: string;      // "hard_brake" | "speeding" | ...
    detail?: string;
    severity?: "low" | "med" | "high";
  }>;
};

export function readImportedMetrics(): ImportedMetrics | null {
  try {
    if (!fs.existsSync(METRICS_PATH)) return null;
    const raw = fs.readFileSync(METRICS_PATH, "utf-8");
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.rows)) return null;
    return data as ImportedMetrics;
  } catch {
    return null;
  }
}