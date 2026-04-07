import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * O `prisma db seed` / `prisma studio` só carregam `.env`, não `.env.local`.
 * Este arquivo aplica `.env.local` por cima (ex.: DATABASE_URL → Postgres no Docker).
 * Importe como primeira linha do seed antes de criar o PrismaClient.
 */
function applyEnvFile(filePath: string, overrideExisting: boolean) {
  if (!existsSync(filePath)) return;
  const raw = readFileSync(filePath, "utf-8");
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq <= 0) continue;
    const key = t.slice(0, eq).trim();
    if (!key) continue;
    let val = t.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (overrideExisting || process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

const root = process.cwd();
applyEnvFile(resolve(root, ".env"), false);
applyEnvFile(resolve(root, ".env.local"), true);
