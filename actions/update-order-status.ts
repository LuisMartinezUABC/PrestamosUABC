'use server'

import { prisma } from '@/src/lib/prisma'
import { StatusOrder } from '@prisma/client'

export async function readyOrder(orderId: number) {
  await prisma.order.update({
    where: { id: orderId },
    data: { status: StatusOrder.READY, orderReadyAt: new Date() },
  })
}

export async function rejectOrder(orderId: number) {
  await prisma.order.update({
    where: { id: orderId },
    data: { status: StatusOrder.CANCELLED },
  })
}
