import Link from "next/link";
import { GlassCard, Money, Pill } from "@/components/ui";
import type { DailyReport } from "@/lib/types";

function calc(d: DailyReport) {
  const totalCost =
    d.fuel + d.tolls + d.insurance + d.payroll + (d.other ?? 0);
  const profit = d.revenue - totalCost;
  const status = profit >= 0 ? "good" : "bad";
  return { totalCost, profit, status };
}

export function DailyMobile({ data }: { data: DailyReport }) {
  const { totalCost, profit, status } = calc(data);

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      {/* Top bar */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.28em] text-neutral-400">
            ROYAL TRANSPORTATION
          </p>
          <h1 className="mt-1 text-xl font-semibold">Daily Report</h1>
          <p className="text-sm text-neutral-400">Yesterday • {data.label}</p>
        </div>

        <Link
          href="/command"
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-neutral-200 hover:bg-white/10 transition"
        >
          Desktop View →
        </Link>
      </div>

      {/* Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <GlassCard className="p-4 col-span-2">
          <div className="text-xs text-neutral-400">Revenue</div>
          <div className="mt-1 text-2xl font-semibold">
            <Money value={data.revenue} />
          </div>
        </GlassCard>

        <Metric title="Fuel" value={data.fuel} />
        <Metric title="Tolls" value={data.tolls} />
        <Metric title="Insurance" value={data.insurance} />
        <Metric title="Payroll" value={data.payroll} />

        <GlassCard className="p-4 col-span-2">
          <div className="text-xs text-neutral-400">Notes</div>
          <div className="mt-1 text-sm text-neutral-200">{data.notes}</div>
        </GlassCard>
      </div>

      {/* Status */}
      <GlassCard className="mt-4 p-4">
        <div className="flex items-center justify-between">
          <Pill tone={status}>
            {status === "good" ? "● IN THE GREEN" : "● IN THE RED"}
          </Pill>
          <div className="text-right">
            <div className="text-xs text-neutral-400">Net Profit</div>
            <div className="text-lg font-semibold">
              {profit >= 0 ? "+" : "-"}
              <Money value={Math.abs(profit)} />
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-neutral-400">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <div>Total Costs</div>
            <div className="mt-1 text-sm text-neutral-200">
              <Money value={totalCost} />
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-3">
            <div>Cost / Rev</div>
            <div className="mt-1 text-sm text-neutral-200">
              {Math.round((totalCost / data.revenue) * 100)}%
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Actions */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10 transition">
          Add / Edit
        </button>
        <button className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10 transition">
          Export / Email
        </button>
      </div>
    </div>
  );
}

function Metric({ title, value }: { title: string; value: number }) {
  return (
    <GlassCard className="p-4">
      <div className="text-xs text-neutral-400">{title}</div>
      <div className="mt-1 text-lg font-semibold">
        <Money value={value} />
      </div>
    </GlassCard>
  );
}