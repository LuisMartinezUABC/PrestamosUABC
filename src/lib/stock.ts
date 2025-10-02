import { prisma } from './prisma'
import { StatusOrder } from '@prisma/client'

// Compute available stock for a product subtracting quantities in non-returned orders
export async function getEffectiveStock(productId: number) {
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { stock: true } })
  if (!product) return 0
  const agg = await prisma.orderProducts.aggregate({
    _sum: { quantity: true },
    where: {
      productId,
      order: { status: { in: [StatusOrder.PENDING, StatusOrder.READY, StatusOrder.BORROWED, StatusOrder.LATE] } }
    }
  })
  const reserved = agg._sum.quantity ?? 0
  return Math.max(0, (product.stock ?? 0) - reserved)
}
