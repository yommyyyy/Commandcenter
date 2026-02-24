export type FleetVehicle = {
  id: string; // stable id
  name: string; // display name
  year: number;
  plate?: string;
  vinLast?: string;

  odometerMiles: number;
  fuelPct: number; // 0-100
  status: "AVAILABLE" | "ON_TRIP" | "IDLE" | "MAINTENANCE";

  lastSeenISO: string;
  todayMiles: number;

  notes?: string;
};

export const mockFleet: FleetVehicle[] = [
  {
    id: "esc-12",
    name: "Escalade 12",
    year: 2023,
    plate: "ROYAL12",
    vinLast: "9K21",
    odometerMiles: 78214,
    fuelPct: 62,
    status: "ON_TRIP",
    lastSeenISO: new Date().toISOString(),
    todayMiles: 84,
    notes: "MCO → Disney loop",
  },
  {
    id: "spr-07",
    name: "Sprinter 07",
    year: 2021,
    plate: "ROYAL07",
    vinLast: "3J44",
    odometerMiles: 114992,
    fuelPct: 41,
    status: "AVAILABLE",
    lastSeenISO: new Date().toISOString(),
    todayMiles: 22,
  },
  {
    id: "s580-01",
    name: "Mercedes S580",
    year: 2022,
    plate: "ROYALS",
    vinLast: "1P88",
    odometerMiles: 36411,
    fuelPct: 88,
    status: "IDLE",
    lastSeenISO: new Date().toISOString(),
    todayMiles: 0,
    notes: "Detail scheduled",
  },
  {
    id: "tes-03",
    name: "Model Y 03",
    year: 2022,
    plate: "ROYALY",
    vinLast: "7T09",
    odometerMiles: 52102,
    fuelPct: 73,
    status: "MAINTENANCE",
    lastSeenISO: new Date().toISOString(),
    todayMiles: 0,
    notes: "Tire rotation",
  },
];