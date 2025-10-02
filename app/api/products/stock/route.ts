import { NextRequest } from 'next/server'
import { prisma } from '@/src/lib/prisma'
import { StatusOrder } from '@prisma/client'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const idsParam = searchParams.get('ids')
    if (!idsParam) {
      return Response.json({ error: 'Missing ids param' }, { status: 400 })
    }
    const ids = [...new Set(idsParam.split(',').map(v => Number(v.trim())).filter(n => !isNaN(n)))]
    if (!ids.length) {
      return Response.json({ error: 'No valid ids' }, { status: 400 })
    }

    const products = await prisma.product.findMany({
      where: { id: { in: ids } },
      select: { id: true, stock: true }
    })

    if (!products.length) {
      return Response.json({ stocks: {} })
    }

    const reserved = await prisma.orderProducts.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      where: {
        productId: { in: ids },
        order: {
          status: { in: [StatusOrder.PENDING, StatusOrder.READY, StatusOrder.BORROWED, StatusOrder.LATE] }
        }
      }
    })

    const reservedMap: Record<number, number> = {}
    for (const row of reserved) {
      reservedMap[row.productId] = row._sum.quantity ?? 0
    }

    const stocks: Record<number, number> = {}
    for (const p of products) {
      const eff = (p.stock ?? 0) - (reservedMap[p.id] ?? 0)
      stocks[p.id] = eff > 0 ? eff : 0
    }

    return Response.json({ stocks })
  } catch (e) {
    console.error('Stock API error', e)
    return Response.json({ error: 'Internal error' }, { status: 500 })
  }
}
