import { prisma } from "@/lib/prisma";

const SINGLETON_ID = "singleton";

export async function getPrioritySettingsRow() {
  let row = await prisma.prioritySettings.findUnique({
    where: { id: SINGLETON_ID },
  });
  if (!row) {
    row = await prisma.prioritySettings.create({
      data: {
        id: SINGLETON_ID,
        altaAteDias: 90,
        mediaDeDias: 90,
        mediaAteDias: 120,
        baixaAcimaDias: 180,
      },
    });
  }
  return row;
}
