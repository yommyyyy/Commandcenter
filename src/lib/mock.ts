import type { DailyReport, Overview } from "@/lib/types";

export const mockDaily: DailyReport = {
  label: "Feb 18",
  dateISO: "2026-02-18",
  revenue: 4860,
  fuel: 400,
  tolls: 182,
  insurance: 95,
  payroll: 1050,
  other: 0,
  notes: "Minor delay at Terminal B. Sprinter 4 door sensor warning.",
};

export const mockOverview: Overview = {
  yesterdayMiles: 2184,
  topVehicle: { name: "Escalade 12", miles: 182 },
  occurrences: [
    { id: "1", title: "Hard brake event", vehicle: "Sprinter 4", detail: "2 events • near MCO Airport perimeter." },
    { id: "2", title: "Idle spike", vehicle: "Model Y", detail: "41 min idle • driver waiting zone." },
    { id: "3", title: "Speeding", vehicle: "Escalade 7", detail: "1 event • 82 mph for 18s." },
  ],
  anomalies: [
    { id: "a1", title: "Fuel cost ↑ vs baseline", badge: "WATCH", detail: "Up ~22% vs 14-day avg.", tone: "bad" },
    { id: "a2", title: "Profit-per-mile stable", badge: "OK", detail: "Within normal range.", tone: "good" },
  ],
  trends: {
    revenue: [62, 70, 66, 74, 80, 79, 88],
    fuel: [28, 30, 35, 33, 32, 38, 41],
    safety: [3, 4, 2, 5, 3, 6, 4],
  },
};import type { Vehicle } from "@/lib/types";

export const mockFleet: Vehicle[] = [
  {
    id: "v1",
    unit: "Escalade 12",
    year: 2023,
    make: "Cadillac",
    model: "Escalade ESV",
    mileage: 68214,
    fuelPct: 78,
    status: "Available",
    lastSeen: "12m ago",
    notes: "Clean + ready",
  },
  {
    id: "v2",
    unit: "Sprinter 4",
    year: 2016,
    make: "Mercedes",
    model: "Sprinter 3500",
    mileage: 194220,
    fuelPct: 41,
    status: "Maintenance",
    lastSeen: "1h ago",
    notes: "Door sensor / step acting up",
  },
  {
    id: "v3",
    unit: "Model Y",
    year: 2022,
    make: "Tesla",
    model: "Model Y",
    mileage: 52310,
    fuelPct: 62, // treat as charge %
    status: "On Trip",
    lastSeen: "5m ago",
    notes: "MCO → Disney",
  },
  {
    id: "v4",
    unit: "Escalade 7",
    year: 2022,
    make: "Cadillac",
    model: "Escalade",
    mileage: 81102,
    fuelPct: 33,
    status: "Available",
    lastSeen: "28m ago",
  },
];