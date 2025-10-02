import { prisma } from "@/src/lib/prisma"
import { getSession } from '@/src/lib/auth'

export const dynamic = 'force-dynamic'

export const GET = async () => {
  const session = await getSession()
  if (!session) {
    // Not authenticated - return empty array so client stays stable (middleware should redirect normally)
    return Response.json([])
  }

  const orders = await prisma.order.findMany({
    take: 50,
    where: {
      userId: session.id,
      orderReadyAt: {
        not: null
      }
    },
    orderBy: {
      orderReadyAt: 'desc'
    },
    include: {
      orderProducts: {
        include: {
          product: true
        }
      }
    }
  })
  return Response.json(orders)
}
