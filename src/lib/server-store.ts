cat > src/lib/server-store.ts <<'EOF'
import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), ".data");
const SECRETS_PATH = path.join(DATA_DIR, "secrets.json");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function readSecrets(): { samsaraToken?: string } {
  ensureDirs();
  if (!fs.existsSync(SECRETS_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(SECRETS_PATH, "utf-8"));
  } catch {
    return {};
  }
}

export function writeSecrets(next: { samsaraToken?: string }) {
  ensureDirs();
  fs.writeFileSync(SECRETS_PATH, JSON.stringify(next, null, 2), "utf-8");
}

export function maskToken(token: string) {
  const t = token.trim();
  if (t.length < 4) return "";
  return t.slice(-4);
}
EOF