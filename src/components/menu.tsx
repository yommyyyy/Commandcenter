"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type NavItem = { href: string; label: string; sub?: string };

const primary: NavItem[] = [
  { href: "/command", label: "Home", sub: "Command Center" },
  { href: "/daily", label: "Daily", sub: "Mobile view" },
  { href: "/fleet", label: "Fleet", sub: "Vehicles list" },
  { href: "/ops", label: "Ops", sub: "OpenClaw activity" },
  { href: "/connect", label: "Connect", sub: "APIs + uploads" },
  { href: "/settings", label: "Settings", sub: "Login + keys" },
];

const drilldowns: NavItem[] = [
  { href: "/details/revenue", label: "Revenue", sub: "Breakdown" },
  { href: "/details/costs", label: "Total Costs", sub: "Breakdown" },
  { href: "/details/profit", label: "Profit", sub: "Breakdown" },
  { href: "/details/miles", label: "Miles", sub: "By vehicle/day" },
  { href: "/details/fuel", label: "Fuel", sub: "By vehicle/day" },
  { href: "/details/tolls", label: "Tolls", sub: "By vehicle/day" },
  { href: "/details/payroll", label: "Payroll", sub: "By driver/day" },
  { href: "/details/occurrences", label: "Occurrences", sub: "Events list" },
  { href: "/details/anomalies", label: "Anomalies", sub: "Flags + reasons" },
  { href: "/details/trends", label: "Trends", sub: "Month-over-month" },
];

function Item({
  href,
  label,
  sub,
  active,
}: {
  href: string;
  label: string;
  sub?: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`block rounded-2xl border px-4 py-3 text-sm transition mb-2 ${
        active
          ? "border-white/20 bg-white/10"
          : "border-white/10 bg-white/5 hover:bg-white/10"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-neutral-100">{label}</span>
        <span className="text-xs text-neutral-500">{active ? "●" : ""}</span>
      </div>
      {sub && <div className="mt-1 text-xs text-neutral-400">{sub}</div>}
    </Link>
  );
}

export function Menu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => setOpen(false), [pathname]);

  // Close on ESC
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Prevent background scroll when menu open (nice on mobile/trackpad)
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const drawerTopOffsetPx = 72; // matches header area inside drawer
  const drawerListHeight = useMemo(
    () => `calc(100dvh - ${drawerTopOffsetPx}px)`,
    []
  );

  const isActive = (href: string) => {
    if (!pathname) return false;
    if (href === "/command") return pathname === "/command";
    // treat section roots as "startsWith"
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <>
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-neutral-950/80 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 hover:bg-white/10 transition"
              aria-label="Open menu"
            >
              <div className="space-y-1">
                <div className="h-[2px] w-5 bg-white/80" />
                <div className="h-[2px] w-5 bg-white/70" />
                <div className="h-[2px] w-5 bg-white/60" />
              </div>
            </button>

            <div>
              <div className="text-[11px] tracking-[0.28em] text-neutral-400">
                ROYAL TRANSPORTATION
              </div>
              <div className="text-sm font-semibold text-neutral-100">
                Command UI
              </div>
            </div>
          </div>

          {/* Desktop quick links */}
          <nav className="hidden md:flex items-center gap-2">
            {[
              { href: "/command", label: "Home" },
              { href: "/fleet", label: "Fleet" },
              { href: "/settings", label: "Settings" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-xl border px-3 py-2 text-sm transition ${
                  isActive(l.href)
                    ? "border-white/20 bg-white/10"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <aside
        className={`fixed left-0 top-0 z-50 h-dvh w-[86%] max-w-sm border-r border-white/10 bg-neutral-950/95 backdrop-blur-md transform transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!open}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs tracking-[0.28em] text-neutral-400">MENU</div>
            <div className="text-base font-semibold text-neutral-100">
              Royal Command
            </div>
          </div>

          <button
            onClick={() => setOpen(false)}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 hover:bg-white/10 transition"
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* Scroll container */}
        <div
          className="p-3 overflow-y-auto overscroll-contain touch-pan-y"
          style={{ height: drawerListHeight }}
        >
          <div className="text-xs tracking-[0.22em] text-neutral-500 px-2 mb-2">
            PRIMARY
          </div>
          {primary.map((l) => (
            <Item
              key={l.href}
              href={l.href}
              label={l.label}
              sub={l.sub}
              active={isActive(l.href)}
            />
          ))}

          <div className="text-xs tracking-[0.22em] text-neutral-500 px-2 mt-5 mb-2">
            COMMAND DRILL-DOWNS
          </div>
          {drilldowns.map((l) => (
            <Item
              key={l.href}
              href={l.href}
              label={l.label}
              sub={l.sub}
              active={pathname === l.href}
            />
          ))}

          <button
            onClick={async () => {
              await fetch("/api/logout", { method: "POST" }).catch(() => {});
              window.location.href = "/login";
            }}
            className="mt-4 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10 transition"
          >
            Lock (Logout)
          </button>
        </div>
      </aside>
    </>
  );
}