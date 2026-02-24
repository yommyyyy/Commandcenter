export type ImportedRow = {
  dateISO: string;
  vehicleId?: string;
  unit?: string;

  miles?: number;
  revenue?: number;
  fuelCost?: number;
  tollCost?: number;
  payrollCost?: number;
  insuranceCost?: number;
  otherCost?: number;

  anomalies?: string[];
  occurrences?: { title: string; detail?: string }[];
};

export type DetailPoint = {
  date: string; // YYYY-MM-DD
  vehicleId?: string;

  revenue: number;
  costs: number;
  profit: number;
  margin: number; // %

  miles: number;

  fuel: number;
  tolls: number;
  payroll: number;
  insurance: number;
  other: number;

  anomalyCount: number;
};

function isoToDay(iso: string) {
  return iso?.slice(0, 10) || "";
}

export function buildSeries(rows: ImportedRow[], vehicleId?: string): DetailPoint[] {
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
    cur.anomalyCount += r.anomalies?.length ?? 0;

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
        anomalyCount: v.anomalyCount,
      };
    });
}

export function listVehicles(rows: ImportedRow[]) {
  const map = new Map<string, string>();
  for (const r of rows) {
    if (!r.vehicleId) continue;
    if (!map.has(r.vehicleId)) map.set(r.vehicleId, r.unit ? r.unit : r.vehicleId);
  }
  return Array.from(map.entries())
    .map(([id, label]) => ({ id, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
}