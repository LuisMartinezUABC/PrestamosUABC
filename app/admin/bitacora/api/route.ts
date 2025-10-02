import { prisma } from '@/src/lib/prisma'
import { NextRequest } from 'next/server'
import { Prisma, StatusOrder } from '@prisma/client'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const identifier = searchParams.get('identifier')?.trim() || ''
  const name = searchParams.get('name')?.trim() || ''

  const whereUser: Prisma.UserWhereInput = {}
  if (identifier) whereUser.identifier = { contains: identifier, mode: 'insensitive' }
  if (name) whereUser.name = { contains: name, mode: 'insensitive' }

  type OrderProductJoin = {
    id: number
    product: { id: number; name: string; code: string | null }
    quantity: number
  }
  type OrderWithJoins = {
    id: number
    name: string
    createdAt: Date
    total: number
    dueDate: Date | null
    returnedAt: Date | null
  status: StatusOrder
    orderReadyAt: Date | null
    userId: number
    returnedByUserId?: number | null
    user?: { id: number; name: string; identifier: string }
    orderProducts?: OrderProductJoin[]
  }

  let orders: OrderWithJoins[] = []
  orders = await prisma.order.findMany({
    where: {
      ...(identifier || name ? { user: whereUser } : {}),
    },
    include: {
      user: { select: { id: true, name: true, identifier: true } },
      orderProducts: { include: { product: { select: { id: true, name: true, code: true } } } }
    },
    orderBy: { createdAt: 'desc' },
    take: 300
  })

  // Enrich with returnedBy info only if column exists (detect heuristically)
  // We attempt a raw query to see if returnedByUserId exists.
  let hasReturnedBy = false
  try {
    await prisma.$queryRawUnsafe('SELECT "returnedByUserId" FROM "Order" LIMIT 1')
    hasReturnedBy = true
  } catch {
    hasReturnedBy = false
  }

  let returnedByMap: Record<number, { name: string; identifier: string } | undefined> = {}
  if (hasReturnedBy) {
    const ids = orders.filter((o) => typeof (o as unknown as OrderWithJoins).returnedByUserId === 'number').map(o => (o as unknown as OrderWithJoins).returnedByUserId as number)
    if (ids.length) {
      const users = await prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true, identifier: true } })
      const map: typeof returnedByMap = {}
      for (const u of users) map[u.id] = { name: u.name, identifier: u.identifier }
      returnedByMap = map
    }
  }

  // Map to a lighter shape for the client
  const data = orders.map((o) => ({
    id: o.id,
    borrowerName: o.name,
    userName: o.user?.name,
    userIdentifier: o.user?.identifier,
    status: o.status,
    createdAt: o.createdAt,
    dueDate: o.dueDate,
    returnedAt: o.returnedAt,
    orderReadyAt: o.orderReadyAt,
    total: o.total,
  returnedByName: hasReturnedBy ? returnedByMap[(o as unknown as OrderWithJoins).returnedByUserId! ]?.name : undefined,
  returnedByIdentifier: hasReturnedBy ? returnedByMap[(o as unknown as OrderWithJoins).returnedByUserId! ]?.identifier : undefined,
    items: (o.orderProducts || []).map((op) => ({ id: op.product.id, name: op.product.name, code: op.product.code, quantity: op.quantity }))
  }))

  return Response.json(data)
}
