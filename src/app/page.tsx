import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-4xl px-6 py-14">
        <div className="space-y-2">
          <p className="text-xs tracking-[0.3em] text-neutral-400">
            ROYAL TRANSPORTATION SYSTEM
          </p>
          <h1 className="text-3xl font-semibold">Command UI</h1>
          <p className="text-neutral-400">
            Tesla structure × Apple polish — mobile + desktop dashboards.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link
            href="/daily"
            className="rounded-2xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition"
          >
            <div className="text-lg font-medium">Daily (Mobile-first)</div>
            <div className="mt-1 text-sm text-neutral-400">
              Yesterday cards + green/red status.
            </div>
          </Link>

          <Link
            href="/command"
            className="rounded-2xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition"
          >
            <div className="text-lg font-medium">Command Center (Desktop)</div>
            <div className="mt-1 text-sm text-neutral-400">
              KPIs, fleet intelligence, trends panels.
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}