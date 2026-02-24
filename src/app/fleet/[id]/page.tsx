mkdir -p "src/app/fleet/[id]"
cat > "src/app/fleet/[id]/page.tsx" <<'EOF'
import Link from "next/link";
import { GlassCard, Pill } from "@/components/ui";
import { mockFleet } from "@/lib/mock";

export default function VehiclePage({ params }: { params: { id: string } }) {
  const v = mockFleet.find((x) => x.id === params.id);

  if (!v) {
    return (
      <main className="min-h-dvh bg-neutral-950 text-neutral-100">
        <div className="mx-auto max-w-3xl px-6 py-8">
          <h1 className="text-2xl font-semibold">Vehicle not found</h1>
          <Link className="mt-4 inline-block underline text-neutral-300" href="/fleet">
            ← Back to Fleet
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <Link href="/fleet" className="text-sm text-neutral-300 hover:underline">
          ← Back to Fleet
        </Link>

        <div className="mt-3">
          <p className="text-[11px] tracking-[0.32em] text-neutral-400">VEHICLE</p>
          <h1 className="mt-1 text-2xl font-semibold">{v.unit}</h1>
          <p className="mt-1 text-sm text-neutral-400">
            {v.year} {v.make} {v.model}
          </p>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">Mileage</div>
            <div className="mt-1 text-xl font-semibold">{v.mileage.toLocaleString()} mi</div>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">Fuel / Charge</div>
            <div className="mt-1 text-xl font-semibold">{v.fuelPct}%</div>
          </GlassCard>
          <GlassCard className="p-5">
            <div className="text-xs text-neutral-400">Status</div>
            <div className="mt-2">
              <Pill tone={v.status === "Available" ? "good" : v.status === "Maintenance" ? "bad" : "neutral"}>
                {v.status.toUpperCase()}
              </Pill>
            </div>
          </GlassCard>
        </div>

        <GlassCard className="mt-3 p-5">
          <div className="text-xs text-neutral-400">Notes</div>
          <div className="mt-1 text-sm text-neutral-200">{v.notes ?? "—"}</div>
          <div className="mt-3 text-xs text-neutral-500">
            Next: trips, events, tolls, fuel spend, anomalies (from OpenClaw/Samsara).
          </div>
        </GlassCard>
      </div>
    </main>
  );
}
EOF