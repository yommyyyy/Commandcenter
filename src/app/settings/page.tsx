"use client";

import { useEffect, useState } from "react";

type Status = {
  hasEnvPassword: boolean;
  hasIntakeKey: boolean;
  intakeKeyHint?: string;
};

export default function SettingsPage() {
  const [status, setStatus] = useState<Status | null>(null);
  const [newIntake, setNewIntake] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/settings/status", { cache: "no-store" });
    setStatus(await res.json());
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function saveIntakeKey() {
    setMsg(null);
    const res = await fetch("/api/settings/intake-key", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key: newIntake }),
    });
    if (!res.ok) {
      const e = await res.json().catch(() => ({}));
      setMsg(e?.error || "Failed to save");
      return;
    }
    setNewIntake("");
    setMsg("Saved intake key ✅");
    await load();
  }

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Local admin settings (Mac mini).
        </p>

        {msg && (
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
            {msg}
          </div>
        )}

        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md p-5">
          <div className="text-sm font-medium">Login</div>
          <div className="mt-1 text-sm text-neutral-400">
            Password gate is controlled by <code className="text-neutral-200">APP_PASSWORD</code> in{" "}
            <code className="text-neutral-200">.env.local</code>.
          </div>
          <div className="mt-3 text-xs text-neutral-500">
            Status: {status?.hasEnvPassword ? "Password set ✅" : "Missing APP_PASSWORD ❌"}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md p-5">
          <div className="text-sm font-medium">OpenClaw Intake Key</div>
          <div className="mt-1 text-sm text-neutral-400">
            This key protects backend endpoints that OpenClaw will POST into.
          </div>

          <div className="mt-3 text-xs text-neutral-500">
            Current: {status?.hasIntakeKey ? `Set (…${status.intakeKeyHint}) ✅` : "Not set ❌"}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={newIntake}
              onChange={(e) => setNewIntake(e.target.value)}
              placeholder="Set/rotate intake key (long random string)"
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-white/20"
            />
            <button
              onClick={saveIntakeKey}
              disabled={newIntake.trim().length < 16}
              className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm hover:bg-white/15 transition disabled:opacity-60"
            >
              Save
            </button>
          </div>

          <div className="mt-3 text-xs text-neutral-500">
            Tip: generate one with <code className="text-neutral-200">openssl rand -hex 24</code>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md p-5">
          <div className="text-sm font-medium">Session</div>
          <button
            onClick={async () => {
              await fetch("/api/logout", { method: "POST" }).catch(() => {});
              window.location.href = "/login";
            }}
            className="mt-3 rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm hover:bg-white/15 transition"
          >
            Lock (Logout)
          </button>
        </section>
      </div>
    </main>
  );
}