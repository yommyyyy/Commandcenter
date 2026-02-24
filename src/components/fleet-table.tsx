import { GlassCard, Pill } from "@/components/ui";
import type { Vehicle } from "@/lib/types";

function statusTone(s: Vehicle["status"]): "good" | "bad" | "neutral" {
  if (s === "Available") return "good";
  if (s === "Maintenance") return "bad";
  return "neutral"; // On Trip
}

export function FleetTable({ vehicles }: { vehicles: Vehicle[] }) {
  return (
    <GlassCard className="overflow-hidden">
      <div className="px-5 py-4 border-b border-white/10">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-medium">All Vehicles</div>
          <div className="text-xs text-neutral-400">
            {vehicles.length} units
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-neutral-400">
            <tr className="border-b border-white/10">
              <th className="text-left font-medium px-5 py-3">Unit</th>
              <th className="text-left font-medium px-5 py-3">Vehicle</th>
              <th className="text-right font-medium px-5 py-3">Mileage</th>
              <th className="text-right font-medium px-5 py-3">Fuel / Charge</th>
              <th className="text-left font-medium px-5 py-3">Status</th>
              <th className="text-left font-medium px-5 py-3">Last Seen</th>
              <th className="text-left font-medium px-5 py-3">Notes</th>
            </tr>
          </thead>

          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id} className="border-b border-white/10 hover:bg-white/5 transition">
                <td className="px-5 py-3 font-medium">{v.unit}</td>
                <td className="px-5 py-3 text-neutral-200">
                  <span className="text-neutral-200">{v.year}</span>{" "}
                  <span className="text-neutral-200">{v.make}</span>{" "}
                  <span className="text-neutral-200">{v.model}</span>
                </td>
                <td className="px-5 py-3 text-right text-neutral-200">
                  {v.mileage.toLocaleString()} mi
                </td>
                <td className="px-5 py-3 text-right">
                  <span className={v.fuelPct <= 20 ? "text-rose-200" : "text-neutral-200"}>
                    {v.fuelPct}%
                  </span>
                </td>
                <td className="px-5 py-3">
                  <Pill tone={statusTone(v.status)}>
                    {v.status === "On Trip" ? "● ON TRIP" : v.status === "Maintenance" ? "● MAINTENANCE" : "● AVAILABLE"}
                  </Pill>
                </td>
                <td className="px-5 py-3 text-neutral-300">{v.lastSeen}</td>
                <td className="px-5 py-3 text-neutral-300">{v.notes ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}