import "./env-bootstrap";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SINGLETON = "singleton";

const BASE_PHASES = [
  "RECEBIMENTO DE SOLICITAÇÕES",
  "CONFERÊNCIA DE DOCUMENTOS",
  "EM PESQUISA DE PREÇOS",
  "AGUARDA PARECER JURÍDICO",
  "AGUARDA AUTORIZAÇÃO PRÉVIA",
  "EM FORMALIZAÇÃO DO ADITIVO",
  "COMUNICANDO AS ÁREAS",
  "PROCEDIMENTO FINALIZADO",
];

type SeedContract = {
  contractNumber: string;
  object: string;
  responsible: string;
  startDate: string | null;
  dueDate: string | null;
  proceduralPhaseName: string | null;
  phaseDetail: string | null;
  comments: string | null;
};

type SeedAta = {
  arpNumber: string;
  object: string;
  responsible: string;
  startDate: string | null;
  dueDate: string | null;
  proceduralPhaseName: string | null;
  phaseDetail: string | null;
  comments: string | null;
};

type SeedNova = {
  identifier: string;
  object: string;
  dueDate: string | null;
  updatedTotalValue: number | null;
  currentSituation: string;
  maxTermMonths: number | null;
  protocolDeadline: string | null;
  notes: string | null;
  blockType: string;
};

type SeedFile = {
  source?: string;
  contracts: SeedContract[];
  atas: SeedAta[];
  novaLicitacao: SeedNova[];
};

function parseDay(s: string | null | undefined): Date | null {
  if (!s) return null;
  const d = new Date(s + "T12:00:00");
  return Number.isNaN(d.getTime()) ? null : d;
}

async function main() {
  const dataPath = join(process.cwd(), "prisma", "seed-data.json");
  const raw = readFileSync(dataPath, "utf-8");
  const data = JSON.parse(raw) as SeedFile;

  await prisma.newBiddingCase.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.minutesAta.deleteMany();
  await prisma.proceduralPhase.deleteMany();
  await prisma.prioritySettings.deleteMany();

  const baseUpper = new Set(BASE_PHASES.map((p) => p.toUpperCase()));

  for (let i = 0; i < BASE_PHASES.length; i++) {
    await prisma.proceduralPhase.create({
      data: { name: BASE_PHASES[i], sortOrder: i },
    });
  }

  const extraNames = new Set<string>();
  for (const c of data.contracts) {
    const n = c.proceduralPhaseName?.trim();
    if (n && !baseUpper.has(n.toUpperCase())) extraNames.add(n);
  }
  for (const a of data.atas) {
    const n = a.proceduralPhaseName?.trim();
    if (n && !baseUpper.has(n.toUpperCase())) extraNames.add(n);
  }

  let sort = BASE_PHASES.length;
  for (const name of extraNames) {
    await prisma.proceduralPhase.create({
      data: { name, sortOrder: sort++ },
    });
  }

  await prisma.prioritySettings.create({
    data: {
      id: SINGLETON,
      altaAteDias: 90,
      mediaDeDias: 90,
      mediaAteDias: 120,
      baixaAcimaDias: 180,
    },
  });

  const phases = await prisma.proceduralPhase.findMany();
  const phaseIdByUpper = new Map(
    phases.map((p) => [p.name.trim().toUpperCase(), p.id]),
  );

  function phaseId(name: string | null | undefined): string | null {
    if (!name?.trim()) return null;
    return phaseIdByUpper.get(name.trim().toUpperCase()) ?? null;
  }

  await prisma.contract.createMany({
    data: data.contracts.map((c) => ({
      contractNumber: c.contractNumber,
      object: c.object,
      responsible: c.responsible,
      startDate: parseDay(c.startDate),
      dueDate: parseDay(c.dueDate),
      proceduralPhaseId: phaseId(c.proceduralPhaseName),
      phaseDetail: c.phaseDetail,
      comments: c.comments,
      isArchived: false,
    })),
  });

  await prisma.minutesAta.createMany({
    data: data.atas.map((a) => ({
      arpNumber: a.arpNumber,
      object: a.object,
      responsible: a.responsible,
      startDate: parseDay(a.startDate),
      dueDate: parseDay(a.dueDate),
      proceduralPhaseId: phaseId(a.proceduralPhaseName),
      phaseDetail: a.phaseDetail,
      comments: a.comments,
      isArchived: false,
    })),
  });

  await prisma.newBiddingCase.createMany({
    data: data.novaLicitacao.map((n) => ({
      identifier: n.identifier,
      object: n.object,
      dueDate: parseDay(n.dueDate),
      updatedTotalValue: n.updatedTotalValue,
      currentSituation: n.currentSituation,
      maxTermMonths: n.maxTermMonths,
      protocolDeadline: parseDay(n.protocolDeadline),
      notes: n.notes,
      blockType: n.blockType,
      isArchived: false,
    })),
  });

  console.log(
    `Seed OK (planilha): ${data.contracts.length} contratos, ${data.atas.length} atas, ${data.novaLicitacao.length} nova licitação.`,
  );
  if (data.source) console.log(`Fonte: ${data.source}`);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
