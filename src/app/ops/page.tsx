import Link from "next/link";
import { readOps } from "@/lib/ops-store";
import { GlassCard, Pill } from "@/components/ui";

function tone(t: string): "good" | "bad" | "neutral" {
  if (t === "error") return "bad";
  if (t === "warn") return "neutral";
  return "good";
}

export default function OpsPage() {
  const events = readOps();

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.28em] text-neutral-400">OPS</p>
            <h1 className="mt-1 text-2xl font-semibold">OpenClaw Activity</h1>
            <p className="mt-1 text-sm text-neutral-400">
              What your automation is doing (feed is live + appendable).
            </p>
          </div>
          <Link
            href="/command"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition"
          >
            ← Back
          </Link>
        </div>

        <GlassCard className="mt-6 p-5">
          <div className="text-sm font-medium">Latest events</div>
          <div className="mt-1 text-xs text-neutral-400">
            To test: run a POST to /api/ops from terminal or OpenClaw.
          </div>

          <div className="mt-4 space-y-3">
            {events.length === 0 ? (
              <div className="text-sm text-neutral-400">No events yet.</div>
            ) : (
              events.slice(0, 50).map((e, i) => (
                <div
                  key={`${e.ts}-${i}`}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-medium">{e.title}</div>
                    <div className="flex items-center gap-2">
                      <Pill tone={tone(e.type)}>{e.type.toUpperCase()}</Pill>
                      <span className="text-xs text-neutral-500">{e.source}</span>
                    </div>
                  </div>
                  <div className="mt-1 text-xs text-neutral-500">{e.ts}</div>
                  {e.detail ? (
                    <div className="mt-2 text-sm text-neutral-200">{e.detail}</div>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </GlassCard>

        <div className="mt-4 text-xs text-neutral-500">
          Next: add “jobs” (running/completed) and “last import” status.
        </div>
      </div>
    </main>
  );
}