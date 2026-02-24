export type DailyReport = {
  label: string; // e.g. "Feb 18"
  dateISO: string; // "2026-02-18"
  revenue: number;
  fuel: number;
  tolls: number;
  insurance: number;
  payroll: number;
  other?: number;
  notes: string;
};

export type Overview = {
  yesterdayMiles: number;
  topVehicle: { name: string; miles: number };
  occurrences: Array<{ id: string; title: string; vehicle: string; detail: string }>;
  anomalies: Array<{ id: string; title: string; badge: string; detail: string; tone: "neutral" | "good" | "bad" }>;
  trends: {
    revenue: number[];
    fuel: number[];
    safety: number[];
  };
};export type Vehicle = {
  id: string;
  unit: string; // "Escalade 12"
  year: number;
  make: string;
  model: string;
  mileage: number; // odometer miles
  fuelPct: number; // 0-100
  status: "Available" | "On Trip" | "Maintenance";
  lastSeen: string; // "2h ago"
  notes?: string;
};