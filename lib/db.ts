import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

// Helper pour les transactions
export const transaction = async <T>(
  callback: (prisma: PrismaClient) => Promise<T>
): Promise<T> => {
  return await prisma.$transaction(callback)
}

// Helper pour créer un log d'activité
export const createActivityLog = async (
  userId: string,
  action: string,
  entityType: string,
  entityId: string,
  details?: any
) => {
  try {
    await prisma.activityLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        details: details || {},
      },
    })
  } catch (error) {
    console.error("Erreur lors de la création du log:", error)
    // Ne pas bloquer l'opération principale en cas d'erreur de log
  }
}