-- CreateTable
CREATE TABLE "PrioritySettings" (
    "id" TEXT NOT NULL,
    "altaAteDias" INTEGER NOT NULL,
    "mediaAteDias" INTEGER NOT NULL,
    "baixaAteDias" INTEGER NOT NULL,

    CONSTRAINT "PrioritySettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProceduralPhase" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProceduralPhase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contract" (
    "id" TEXT NOT NULL,
    "contractNumber" TEXT NOT NULL,
    "object" TEXT NOT NULL,
    "items" TEXT,
    "responsible" TEXT NOT NULL,
    "startDate" TIMESTAMP(3),
    "dueDate" TIMESTAMP(3),
    "proceduralPhaseId" TEXT,
    "phaseDetail" TEXT,
    "comments" TEXT,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contract_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MinutesAta" (
    "id" TEXT NOT NULL,
    "arpNumber" TEXT NOT NULL,
    "object" TEXT NOT NULL,
    "items" TEXT,
    "responsible" TEXT NOT NULL,
    "startDate" TIMESTAMP(3),
    "dueDate" TIMESTAMP(3),
    "proceduralPhaseId" TEXT,
    "phaseDetail" TEXT,
    "comments" TEXT,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MinutesAta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NewBiddingCase" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "object" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3),
    "updatedTotalValue" DOUBLE PRECISION,
    "currentSituation" TEXT NOT NULL,
    "maxTermMonths" INTEGER,
    "protocolDeadline" TIMESTAMP(3),
    "notes" TEXT,
    "blockType" TEXT NOT NULL,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewBiddingCase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProceduralPhase_name_key" ON "ProceduralPhase"("name");

-- CreateIndex
CREATE INDEX "Contract_dueDate_idx" ON "Contract"("dueDate");

-- CreateIndex
CREATE INDEX "Contract_responsible_idx" ON "Contract"("responsible");

-- CreateIndex
CREATE INDEX "Contract_isArchived_idx" ON "Contract"("isArchived");

-- CreateIndex
CREATE INDEX "MinutesAta_dueDate_idx" ON "MinutesAta"("dueDate");

-- CreateIndex
CREATE INDEX "MinutesAta_isArchived_idx" ON "MinutesAta"("isArchived");

-- CreateIndex
CREATE INDEX "NewBiddingCase_dueDate_idx" ON "NewBiddingCase"("dueDate");

-- CreateIndex
CREATE INDEX "NewBiddingCase_blockType_idx" ON "NewBiddingCase"("blockType");

-- CreateIndex
CREATE INDEX "NewBiddingCase_isArchived_idx" ON "NewBiddingCase"("isArchived");

-- AddForeignKey
ALTER TABLE "Contract" ADD CONSTRAINT "Contract_proceduralPhaseId_fkey" FOREIGN KEY ("proceduralPhaseId") REFERENCES "ProceduralPhase"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MinutesAta" ADD CONSTRAINT "MinutesAta_proceduralPhaseId_fkey" FOREIGN KEY ("proceduralPhaseId") REFERENCES "ProceduralPhase"("id") ON DELETE SET NULL ON UPDATE CASCADE;
