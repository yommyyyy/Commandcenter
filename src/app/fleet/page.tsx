import Link from "next/link";
import { mockFleet } from "@/lib/fleet-mock";
import { GlassCard, Pill } from "@/components/ui";

function fmtAgo(iso: string) {
  const t = new Date(iso).getTime();
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 48) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

function statusTone(s: string): "good" | "bad" | "neutral" {
  if (s === "AVAILABLE") return "good";
  if (s === "MAINTENANCE") return "bad";
  return "neutral";
}

export default function FleetPage() {
  const fleet = mockFleet;

  const total = fleet.length;
  const onTrip = fleet.filter((v) => v.status === "ON_TRIP").length;
  const avail = fleet.filter((v) => v.status === "AVAILABLE").length;
  const maint = fleet.filter((v) => v.status === "MAINTENANCE").length;

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.28em] text-neutral-400">FLEET</p>
            <h1 className="mt-1 text-2xl font-semibold">Vehicles</h1>
            <p className="mt-1 text-sm text-neutral-400">
              Quick status + drill into details (Samsara hookup next).
            </p>
          </div>

          <Link
            href="/command"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition"
          >
            ← Back
          </Link>
        </div>

        {/* Summary strip */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">Total Vehicles</div>
            <div className="mt-1 text-2xl font-semibold">{total}</div>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">On Trip</div>
            <div className="mt-1 text-2xl font-semibold">{onTrip}</div>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">Available</div>
            <div className="mt-1 text-2xl font-semibold">{avail}</div>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">Maintenance</div>
            <div className="mt-1 text-2xl font-semibold">{maint}</div>
          </GlassCard>
        </div>

        {/* Cards */}
        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {fleet.map((v) => (
            <GlassCard key={v.id} className="p-5 hover:bg-white/10 transition">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold">{v.name}</div>
                  <div className="mt-1 text-sm text-neutral-400">
                    {v.year} • Odo {v.odometerMiles.toLocaleString()} mi
                  </div>
                </div>
                <Pill tone={statusTone(v.status)}>{v.status.replace("_", " ")}</Pill>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <Mini label="Fuel" value={`${v.fuelPct}%`} />
                <Mini label="Today" value={`${v.todayMiles} mi`} />
                <Mini label="Seen" value={fmtAgo(v.lastSeenISO)} />
              </div>

              {v.notes ? (
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="text-xs text-neutral-400">Notes</div>
                  <div className="mt-1 text-sm text-neutral-200">{v.notes}</div>
                </div>
              ) : null}

              <div className="mt-4 flex gap-2">
                <Link
                  href={`/details/miles`}
                  className="flex-1 text-center rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10 transition"
                >
                  Miles
                </Link>
                <Link
                  href={`/details/fuel`}
                  className="flex-1 text-center rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10 transition"
                >
                  Fuel
                </Link>
                <Link
                  href={`/details/anomalies`}
                  className="flex-1 text-center rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10 transition"
                >
                  Alerts
                </Link>
              </div>
            </GlassCard>
          ))}
        </div>

        {/* Table */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <div className="text-sm font-medium">Fleet Table</div>
            <div className="text-xs text-neutral-400 mt-1">
              This is where we’ll add year / mileage / gas level / status exactly like you wanted.
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-neutral-400">
                <tr className="border-b border-white/10">
                  <th className="text-left px-5 py-3 font-medium">Vehicle</th>
                  <th className="text-left px-5 py-3 font-medium">Year</th>
                  <th className="text-left px-5 py-3 font-medium">Odometer</th>
                  <th className="text-left px-5 py-3 font-medium">Fuel</th>
                  <th className="text-left px-5 py-3 font-medium">Today</th>
                  <th className="text-left px-5 py-3 font-medium">Status</th>
                  <th className="text-left px-5 py-3 font-medium">Seen</th>
                </tr>
              </thead>
              <tbody>
                {fleet.map((v) => (
                  <tr key={v.id} className="border-b border-white/10">
                    <td className="px-5 py-3">
                      <div className="font-medium">{v.name}</div>
                      <div className="text-xs text-neutral-500">
                        {v.plate ? `Plate ${v.plate}` : ""} {v.vinLast ? `• VIN …${v.vinLast}` : ""}
                      </div>
                    </td>
                    <td className="px-5 py-3">{v.year}</td>
                    <td className="px-5 py-3">{v.odometerMiles.toLocaleString()} mi</td>
                    <td className="px-5 py-3">{v.fuelPct}%</td>
                    <td className="px-5 py-3">{v.todayMiles} mi</td>
                    <td className="px-5 py-3">
                      <Pill tone={statusTone(v.status)}>{v.status.replace("_", " ")}</Pill>
                    </td>
                    <td className="px-5 py-3 text-neutral-300">{fmtAgo(v.lastSeenISO)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-4 text-xs text-neutral-500">
          Next: replace mockFleet with Samsara vehicle list + locations + fuel + odometer.
        </div>
      </div>
    </main>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
      <div className="text-[11px] text-neutral-400">{label}</div>
      <div className="mt-1 font-semibold">{value}</div>
    </div>
  );
}