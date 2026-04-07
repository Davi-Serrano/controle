-- Faixas de prioridade: Alta (< dias), Média [de–até], Baixa (> dias)
ALTER TABLE "PrioritySettings" ADD COLUMN "mediaDeDias" INTEGER NOT NULL DEFAULT 90;
ALTER TABLE "PrioritySettings" ADD COLUMN "baixaAcimaDias" INTEGER NOT NULL DEFAULT 180;

UPDATE "PrioritySettings"
SET
  "altaAteDias" = 90,
  "mediaDeDias" = 90,
  "mediaAteDias" = 120,
  "baixaAcimaDias" = 180;

ALTER TABLE "PrioritySettings" DROP COLUMN "baixaAteDias";
