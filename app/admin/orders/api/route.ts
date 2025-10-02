import { prisma } from "@/src/lib/prisma"
import { StatusOrder } from "@prisma/client"
import { getSession } from '@/src/lib/auth'

export const dynamic = 'force-dynamic'
export const GET = async () => {

  const orders = await prisma.order.findMany({
    where: {
  status: StatusOrder.PENDING
    },
    include: {
      orderProducts: {
        include: {
          product: true
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          identifier: true,
          role: true,
        }
      }
    }
  })
  return Response.json(orders)
}

export const POST = async (req: Request) => {
  try {
    const { orderId, status, dueDate } = await req.json() as { orderId: number, status: keyof typeof StatusOrder, dueDate?: string }
    if (!orderId || !status || !(status in StatusOrder)) {
      return Response.json({ error: 'Invalid payload' }, { status: 400 })
    }

    const data: any = { status: status as StatusOrder }
    if (status === 'READY') data.orderReadyAt = new Date()
    if (status === 'RETURNED') {
      data.returnedAt = new Date()
      const session = await getSession()
      if (session?.id) {
        // Only attempt to set if column exists (defensive); Prisma will throw if migration not applied.
        try {
          ;(data as any).returnedByUserId = session.id
        } catch {}
      }
    }
    if (status === 'BORROWED') {
      // As requested, createdAt should reflect the pickup time when BORROWED
      data.createdAt = new Date()
      if (dueDate) {
        data.dueDate = new Date(dueDate)
      } else {
        const now = new Date()
        const eod = new Date(now)
        eod.setHours(22, 0, 0, 0)
        data.dueDate = eod
      }
    }

    const updated = await prisma.order.update({ where: { id: Number(orderId) }, data })
    return Response.json({ success: true, order: updated })
  } catch (e) {
    return Response.json({ error: 'Failed to update order' }, { status: 500 })
  }
}
