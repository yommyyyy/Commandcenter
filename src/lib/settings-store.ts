import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), ".data");
const SETTINGS_PATH = path.join(DATA_DIR, "settings.json");

type Settings = { intakeKey?: string };

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
}

export function readSettings(): Settings {
  ensureDir();
  if (!fs.existsSync(SETTINGS_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(SETTINGS_PATH, "utf-8"));
  } catch {
    return {};
  }
}

export function writeSettings(s: Settings) {
  ensureDir();
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(s, null, 2), "utf-8");
}

export function mask(v: string) {
  const t = v.trim();
  return t.length >= 4 ? t.slice(-4) : "";
}