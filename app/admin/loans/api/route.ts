import { prisma } from "@/src/lib/prisma"
import { StatusOrder } from "@prisma/client"

export const dynamic = 'force-dynamic'
export const GET = async () => {
  // Auto-update: any BORROWED with dueDate in the past becomes LATE
  try {
    await prisma.order.updateMany({
      where: { status: StatusOrder.BORROWED, dueDate: { lt: new Date() } },
      data: { status: StatusOrder.LATE }
    })
  } catch {}

  const orders = await prisma.order.findMany({
    where: {
      NOT: { status: { in: [StatusOrder.PENDING, StatusOrder.CANCELLED, StatusOrder.RETURNED] } }
    },
    include: {
      orderProducts: { include: { product: true } },
      user: { select: { id: true, name: true, identifier: true, role: true } }
    },
    orderBy: { createdAt: 'desc' }
  })
  return Response.json(orders)
}
