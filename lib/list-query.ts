import type { Prisma } from "@prisma/client";

export type ContractListArgs = {
  q?: string | null;
  responsible?: string | null;
  proceduralPhaseId?: string | null;
  dueFrom?: string | null;
  dueTo?: string | null;
  sort?: string | null;
  archived?: string | null;
};

export function contractWhere(args: ContractListArgs): Prisma.ContractWhereInput {
  const archived = args.archived === "1";
  const base: Prisma.ContractWhereInput = {
    isArchived: archived ? true : false,
  };

  if (args.responsible?.trim()) {
    base.responsible = { contains: args.responsible.trim() };
  }
  if (args.proceduralPhaseId?.trim()) {
    base.proceduralPhaseId = args.proceduralPhaseId.trim();
  }
  if (args.dueFrom || args.dueTo) {
    base.dueDate = {};
    if (args.dueFrom) {
      (base.dueDate as Prisma.DateTimeFilter).gte = new Date(args.dueFrom);
    }
    if (args.dueTo) {
      (base.dueDate as Prisma.DateTimeFilter).lte = new Date(args.dueTo);
    }
  }

  const q = args.q?.trim();
  if (q) {
    base.OR = [
      { contractNumber: { contains: q } },
      { object: { contains: q } },
      { comments: { contains: q } },
      { responsible: { contains: q } },
    ];
  }

  return base;
}

export function contractOrderBy(
  sort: string | null | undefined,
): Prisma.ContractOrderByWithRelationInput[] {
  switch (sort) {
    case "dueDate_asc":
      return [{ dueDate: "asc" }];
    case "dueDate_desc":
      return [{ dueDate: "desc" }];
    case "contractNumber_asc":
      return [{ contractNumber: "asc" }];
    case "responsible_asc":
      return [{ responsible: "asc" }];
    default:
      return [{ dueDate: "asc" }];
  }
}

export type AtaListArgs = ContractListArgs;

export function ataWhere(args: AtaListArgs): Prisma.MinutesAtaWhereInput {
  const archived = args.archived === "1";
  const base: Prisma.MinutesAtaWhereInput = {
    isArchived: archived ? true : false,
  };

  if (args.responsible?.trim()) {
    base.responsible = { contains: args.responsible.trim() };
  }
  if (args.proceduralPhaseId?.trim()) {
    base.proceduralPhaseId = args.proceduralPhaseId.trim();
  }
  if (args.dueFrom || args.dueTo) {
    base.dueDate = {};
    if (args.dueFrom) {
      (base.dueDate as Prisma.DateTimeFilter).gte = new Date(args.dueFrom);
    }
    if (args.dueTo) {
      (base.dueDate as Prisma.DateTimeFilter).lte = new Date(args.dueTo);
    }
  }

  const q = args.q?.trim();
  if (q) {
    base.OR = [
      { arpNumber: { contains: q } },
      { object: { contains: q } },
      { comments: { contains: q } },
      { responsible: { contains: q } },
    ];
  }

  return base;
}

export function ataOrderBy(
  sort: string | null | undefined,
): Prisma.MinutesAtaOrderByWithRelationInput[] {
  switch (sort) {
    case "dueDate_asc":
      return [{ dueDate: "asc" }];
    case "dueDate_desc":
      return [{ dueDate: "desc" }];
    case "arp_asc":
      return [{ arpNumber: "asc" }];
    case "responsible_asc":
      return [{ responsible: "asc" }];
    default:
      return [{ dueDate: "asc" }];
  }
}

export type NewBiddingListArgs = {
  q?: string | null;
  blockType?: string | null;
  situation?: string | null;
  dueFrom?: string | null;
  dueTo?: string | null;
  sort?: string | null;
  archived?: string | null;
};

export function newBiddingWhere(
  args: NewBiddingListArgs,
): Prisma.NewBiddingCaseWhereInput {
  const archived = args.archived === "1";
  const base: Prisma.NewBiddingCaseWhereInput = {
    isArchived: archived ? true : false,
  };

  if (args.blockType?.trim()) {
    base.blockType = args.blockType.trim();
  }
  if (args.situation?.trim()) {
    base.currentSituation = { contains: args.situation.trim() };
  }
  if (args.dueFrom || args.dueTo) {
    base.dueDate = {};
    if (args.dueFrom) {
      (base.dueDate as Prisma.DateTimeFilter).gte = new Date(args.dueFrom);
    }
    if (args.dueTo) {
      (base.dueDate as Prisma.DateTimeFilter).lte = new Date(args.dueTo);
    }
  }

  const q = args.q?.trim();
  if (q) {
    base.OR = [
      { identifier: { contains: q } },
      { object: { contains: q } },
      { notes: { contains: q } },
    ];
  }

  return base;
}

export function newBiddingOrderBy(
  sort: string | null | undefined,
): Prisma.NewBiddingCaseOrderByWithRelationInput[] {
  switch (sort) {
    case "dueDate_asc":
      return [{ dueDate: "asc" }];
    case "dueDate_desc":
      return [{ dueDate: "desc" }];
    case "identifier_asc":
      return [{ identifier: "asc" }];
    default:
      return [{ dueDate: "asc" }];
  }
}
