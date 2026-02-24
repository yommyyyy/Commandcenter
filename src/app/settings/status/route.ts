import { NextResponse } from "next/server";
import { readSettings, mask } from "@/lib/settings-store";

export const runtime = "nodejs";

export async function GET() {
  const s = readSettings();
  const intake = s.intakeKey || "";
  return NextResponse.json({
    hasEnvPassword: Boolean(process.env.APP_PASSWORD),
    hasIntakeKey: Boolean(intake),
    intakeKeyHint: intake ? mask(intake) : undefined,
  });
}