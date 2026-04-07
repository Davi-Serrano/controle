import { Buffer } from "node:buffer";

/**
 * Hash bcrypt no .env com `$` é corrompido por vários carregadores de env.
 * Use EDIT_PASSWORD_HASH_B64 (Base64 do hash) — sem `$` no arquivo.
 */
export function getEditPasswordBcryptHash(): string | undefined {
  const b64 = process.env.EDIT_PASSWORD_HASH_B64?.trim();
  if (b64) {
    try {
      const decoded = Buffer.from(b64, "base64").toString("utf8");
      if (decoded.startsWith("$2") && decoded.length >= 59) return decoded;
    } catch {
      /* ignore */
    }
  }
  const legacy = process.env.EDIT_PASSWORD_HASH?.trim();
  return legacy || undefined;
}
