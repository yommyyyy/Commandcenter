"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Alert = {
  id: string;
  severity: "info" | "warn" | "critical";
  title: string;
  detail: string;
  metric?: string;
  date?: string;
};

function badge(sev: Alert["severity"]) {
  if (sev === "critical") return "bg-rose-500/15 border-rose-400/30 text-rose-200";
  if (sev === "warn") return "bg-amber-500/15 border-amber-400/30 text-amber-200";
  return "bg-white/5 border-white/10 text-neutral-200";
}

export function AlertsBanner() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const top = alerts[0];

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const res = await fetch("/api/alerts", { cache: "no-store" });
        const json = (await res.json()) as { alerts?: Alert[] };
        if (!alive) return;
        setAlerts(Array.isArray(json.alerts) ? json.alerts : []);
      } catch {
        // ignore
      }
    }

    load();
    const t = setInterval(load, 15000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  if (!top) return null;

  const href =
    top.metric === "profit"
      ? "/details/profit"
      : top.metric === "costs"
        ? "/details/costs"
        : top.metric === "fuel"
          ? "/details/fuel"
          : top.metric === "anomalies"
            ? "/details/anomalies"
            : "/details/trends";

  return (
    <Link
      href={href}
      className={`block rounded-2xl border px-4 py-3 ${badge(top.severity)} hover:bg-white/10 transition`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm font-semibold">
            {top.severity.toUpperCase()} • {top.title}
          </div>
          <div className="mt-1 text-xs opacity-90">{top.detail}</div>
        </div>
        <div className="text-xs opacity-80">Open →</div>
      </div>
    </Link>
  );
}