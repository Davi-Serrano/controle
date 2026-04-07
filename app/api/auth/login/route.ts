import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getEditPasswordBcryptHash } from "@/lib/edit-password-hash";
import { loginSchema } from "@/lib/validators";
import { createEditToken, setEditSessionCookie } from "@/lib/edit-session";

export async function POST(req: Request) {
  const hash = getEditPasswordBcryptHash();
  if (!hash) {
    return NextResponse.json(
      {
        error:
          "Senha de edição não configurada. Defina EDIT_PASSWORD_HASH_B64 no .env (veja README).",
      },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const ok = bcrypt.compareSync(parsed.data.password, hash);
  if (!ok) {
    return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
  }

  const token = createEditToken();
  await setEditSessionCookie(token);
  return NextResponse.json({ ok: true });
}
