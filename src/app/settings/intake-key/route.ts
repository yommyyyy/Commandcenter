import { NextResponse } from "next/server";
import { readSettings, writeSettings } from "@/lib/settings-store";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const key = String(body?.key || "").trim();

  if (key.length < 16) {
    return NextResponse.json({ error: "Key must be at least 16 characters" }, { status: 400 });
  }

  const current = readSettings();
  writeSettings({ ...current, intakeKey: key });

  return NextResponse.json({ ok: true });
}