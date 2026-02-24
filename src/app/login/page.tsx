"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") || "/command";

  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErr(data?.error || "Wrong password");
      return;
    }

    router.push(next);
  }

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100 flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md p-6">
        <p className="text-[11px] tracking-[0.28em] text-neutral-400">ROYAL TRANSPORTATION</p>
        <h1 className="mt-2 text-xl font-semibold">Private Dashboard</h1>
        <p className="mt-1 text-sm text-neutral-400">Enter password to continue.</p>

        <form className="mt-6 space-y-3" onSubmit={onSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-white/20"
            autoFocus
          />
          {err && <div className="text-sm text-rose-200">{err}</div>}
          <button
            type="submit"
            className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm hover:bg-white/15 transition"
          >
            Unlock
          </button>
        </form>
      </div>
    </main>
  );
}
