import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";

const COOKIE = "ca_edit";
export const EDIT_SESSION_MAX_AGE_SEC = 60 * 60 * 8;

function secret(): string {
  const s = process.env.EDIT_SESSION_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "development") {
    return "dev-insecure-secret-min-16ch!!";
  }
  throw new Error("Defina EDIT_SESSION_SECRET (mín. 16 caracteres) no .env");
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createEditToken(): string {
  const exp = Math.floor(Date.now() / 1000) + EDIT_SESSION_MAX_AGE_SEC;
  const payload = String(exp);
  return `${payload}.${sign(payload)}`;
}

export function verifyEditToken(token: string | undefined): boolean {
  if (!token) return false;
  const i = token.indexOf(".");
  if (i <= 0) return false;
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = sign(payload);
  try {
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
    const exp = parseInt(payload, 10);
    if (Number.isNaN(exp)) return false;
    return Math.floor(Date.now() / 1000) < exp;
  } catch {
    return false;
  }
}

export async function getEditCookie(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE)?.value;
}

export async function isEditMode(): Promise<boolean> {
  return verifyEditToken(await getEditCookie());
}

export async function setEditSessionCookie(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: EDIT_SESSION_MAX_AGE_SEC,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearEditSessionCookie() {
  (await cookies()).delete(COOKIE);
}
