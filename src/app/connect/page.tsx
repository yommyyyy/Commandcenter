"use client";

import { useEffect, useMemo, useState } from "react";

type SecretsState = {
  hasSamsaraToken: boolean;
  tokenHint?: string; // last 4 chars
};

type UploadItem = {
  name: string;
  size: number;
  uploadedAt: string;
};

export default function ConnectPage() {
  const [token, setToken] = useState("");
  const [secrets, setSecrets] = useState<SecretsState | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const [files, setFiles] = useState<FileList | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploads, setUploads] = useState<UploadItem[]>([]);

  const canSave = useMemo(() => token.trim().length >= 10, [token]);

  async function loadStatus() {
    const s = await fetch("/api/secrets/status").then((r) => r.json());
    setSecrets(s);
    const u = await fetch("/api/uploads").then((r) => r.json());
    setUploads(u.items || []);
  }

  useEffect(() => {
    loadStatus().catch(() => {});
  }, []);

  async function saveToken() {
    setMsg(null);
    setSaving(true);
    const res = await fetch("/api/secrets/samsara", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    });
    setSaving(false);

    if (!res.ok) {
      const e = await res.json().catch(() => ({}));
      setMsg(e?.error || "Failed to save token");
      return;
    }

    setToken("");
    setMsg("Saved Samsara token ✅");
    await loadStatus();
  }

  async function uploadFiles() {
    setMsg(null);
    if (!files || files.length === 0) return;

    setUploading(true);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));

    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    setUploading(false);

    if (!res.ok) {
      const e = await res.json().catch(() => ({}));
      setMsg(e?.error || "Upload failed");
      return;
    }

    setFiles(null);
    (document.getElementById("fileInput") as HTMLInputElement | null)?.value &&
      ((document.getElementById("fileInput") as HTMLInputElement).value = "");

    setMsg("Uploaded ✅");
    await loadStatus();
  }

  return (
    <main className="min-h-dvh bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="text-2xl font-semibold">Connect</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Add integrations + upload exports. Stored locally on this Mac mini.
        </p>

        {msg && (
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
            {msg}
          </div>
        )}

        {/* Samsara */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Samsara API</div>
              <div className="mt-1 text-sm text-neutral-400">
                Save your token server-side (not in the browser).
              </div>
              <div className="mt-2 text-xs text-neutral-500">
                Status:{" "}
                {secrets?.hasSamsaraToken
                  ? `Connected (…${secrets.tokenHint})`
                  : "Not connected"}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste Samsara API token"
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none focus:border-white/20"
            />
            <button
              disabled={!canSave || saving}
              onClick={saveToken}
              className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm hover:bg-white/15 transition disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>

          <div className="mt-3 text-xs text-neutral-500">
            Tip: later we’ll add “Test connection” + pull vehicles automatically.
          </div>
        </section>

        {/* Uploads */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-md p-5">
          <div>
            <div className="text-sm font-medium">Upload files</div>
            <div className="mt-1 text-sm text-neutral-400">
              Upload CSV/PDF exports (SunPass, fuel, payroll, etc.). Saved locally.
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              id="fileInput"
              type="file"
              multiple
              onChange={(e) => setFiles(e.target.files)}
              className="block w-full text-sm text-neutral-300
                         file:mr-4 file:rounded-xl file:border-0
                         file:bg-white/10 file:px-4 file:py-2
                         file:text-sm file:text-neutral-100
                         hover:file:bg-white/15"
            />
            <button
              disabled={!files || files.length === 0 || uploading}
              onClick={uploadFiles}
              className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm hover:bg-white/15 transition disabled:opacity-60"
            >
              {uploading ? "Uploading…" : "Upload"}
            </button>
          </div>

          <div className="mt-5">
            <div className="text-xs tracking-[0.22em] text-neutral-500">
              UPLOADED FILES
            </div>

            <div className="mt-2 overflow-hidden rounded-2xl border border-white/10">
              <table className="w-full text-sm">
                <thead className="text-xs text-neutral-400 bg-white/5">
                  <tr>
                    <th className="text-left font-medium px-4 py-3">File</th>
                    <th className="text-right font-medium px-4 py-3">Size</th>
                    <th className="text-left font-medium px-4 py-3">Uploaded</th>
                  </tr>
                </thead>
                <tbody>
                  {uploads.length === 0 ? (
                    <tr>
                      <td className="px-4 py-4 text-neutral-400" colSpan={3}>
                        No uploads yet.
                      </td>
                    </tr>
                  ) : (
                    uploads.map((u) => (
                      <tr key={u.name} className="border-t border-white/10">
                        <td className="px-4 py-3 text-neutral-200">{u.name}</td>
                        <td className="px-4 py-3 text-right text-neutral-300">
                          {(u.size / 1024).toFixed(1)} KB
                        </td>
                        <td className="px-4 py-3 text-neutral-300">{u.uploadedAt}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}