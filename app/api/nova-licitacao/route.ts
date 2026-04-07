import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireEdit } from "@/lib/api-auth";
import {
  newBiddingCreateSchema,
  newBiddingBodyToPrisma,
} from "@/lib/validators";
import { newBiddingOrderBy, newBiddingWhere } from "@/lib/list-query";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const where = newBiddingWhere({
    q: searchParams.get("q"),
    blockType: searchParams.get("blockType"),
    situation: searchParams.get("situation"),
    dueFrom: searchParams.get("dueFrom"),
    dueTo: searchParams.get("dueTo"),
    sort: searchParams.get("sort"),
    archived: searchParams.get("archived"),
  });
  const orderBy = newBiddingOrderBy(searchParams.get("sort"));

  const items = await prisma.newBiddingCase.findMany({
    where,
    orderBy,
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const denied = await requireEdit();
  if (denied) return denied;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const parsed = newBiddingCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validação", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const created = await prisma.newBiddingCase.create({
    data: newBiddingBodyToPrisma(parsed.data),
  });
  return NextResponse.json(created, { status: 201 });
}
