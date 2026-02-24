import fs from "fs";
import path from "path";

export type OpsEvent = {
  ts: string; // ISO
  type: "info" | "warn" | "error";
  source: "openclaw" | "system" | "importer";
  title: string;
  detail?: string;
};

const dataDir = path.join(process.cwd(), ".data");
const opsPath = path.join(dataDir, "ops.json");

function ensure() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(opsPath)) {
    const seed: OpsEvent[] = [
      {
        ts: new Date().toISOString(),
        type: "info",
        source: "system",
        title: "Ops feed initialized",
        detail: "This is where OpenClaw activity will appear.",
      },
    ];
    fs.writeFileSync(opsPath, JSON.stringify(seed, null, 2), "utf8");
  }
}

export function readOps(): OpsEvent[] {
  ensure();
  try {
    const raw = fs.readFileSync(opsPath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendOps(evt: OpsEvent) {
  ensure();
  const cur = readOps();
  cur.unshift(evt);
  fs.writeFileSync(opsPath, JSON.stringify(cur.slice(0, 500), null, 2), "utf8");
}