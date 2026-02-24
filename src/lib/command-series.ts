export type CommandSeriesPoint = {
  date: string; // YYYY-MM-DD
  revenue: number;

  fuel: number;
  tolls: number;
  insurance: number;
  payroll: number;
  other?: number;

  miles?: number;
  anomalyCount?: number;
};