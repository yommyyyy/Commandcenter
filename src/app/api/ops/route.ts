import { NextResponse } from "next/server";
import { appendOps, readOps, type OpsEvent } from "@/lib/ops-store";

export async function GET() {
  const events = readOps();
  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Partial<OpsEvent> | null;

  const evt: OpsEvent = {
    ts: new Date().toISOString(),
    type: body?.type === "warn" || body?.type === "error" ? body.type : "info",
    source:
      body?.source === "openclaw" || body?.source === "importer" ? body.source : "system",
    title: String(body?.title ?? "Event"),
    detail: body?.detail ? String(body.detail) : undefined,
  };

  appendOps(evt);
  return NextResponse.json({ ok: true });
}