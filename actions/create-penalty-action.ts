"use server"

import { prisma } from "@/src/lib/prisma"
import { PenaltySchema } from "@/src/schema"
import { getSession } from "@/src/lib/auth"

export async function createPenalty(data: unknown) {
  const parsed = PenaltySchema.safeParse(data)
  if (!parsed.success) {
    return { errors: parsed.error.issues }
  }
  const { userId, reason, mode, days } = parsed.data
  const session = await getSession()
  const adminId = session?.role === 'ADMIN' ? session.id : undefined

  // Determine expiration
  let expiresAt: Date | null = null
  let durationDays: number | null = null
  let unlimited = false
  if (mode === 'DAYS') {
    durationDays = days as number
    const now = new Date()
    expiresAt = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000)
  } else {
    unlimited = true
  }

  await prisma.penalty.create({
    data: {
      userId,
      reason,
      unlimited,
      durationDays: durationDays ?? undefined,
      expiresAt: expiresAt ?? undefined,
      adminId,
    } as any
  })
}

export async function getUserLatestOrder(userId: number) {
  return prisma.order.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { orderProducts: { include: { product: true } } }
  })
}

export async function searchUsers(q: string) {
  if (!q.trim()) return []
  return prisma.user.findMany({
    where: {
      OR: [
        { firstName: { contains: q, mode: 'insensitive' } },
        { lastName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { identifier: { contains: q, mode: 'insensitive' } },
      ]
    },
    take: 10,
    orderBy: { createdAt: 'desc' }
  })
}

export async function getActivePenalties(userId: number) {
  const now = new Date()
  return prisma.penalty.findMany({
    // cast because schema migration might not yet be applied when types generated
    where: {
      userId,
      revokedAt: null,
      OR: [
        { unlimited: true },
        { expiresAt: { gt: now } }
      ]
    } as any,
    orderBy: { createdAt: 'desc' }
  })
}

export async function revokePenalty(id: number) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    return { errors: [{ message: 'No autorizado' }] }
  }
  await prisma.penalty.update({ where: { id }, data: { revokedAt: new Date() } as any })
  return { success: true }
}

export async function listPenalties(userId: number, opts: { page?: number; pageSize?: number; filter?: 'active' | 'expired' | 'all' }) {
  const { page = 1, pageSize = 10, filter = 'active' } = opts
  const skip = (page - 1) * pageSize
  const now = new Date()
  let where: any = { userId }
  if (filter === 'active') {
    where = {
      ...where,
      revokedAt: null,
      OR: [
        { unlimited: true },
        { expiresAt: { gt: now } }
      ]
    }
  } else if (filter === 'expired') {
    where = {
      ...where,
      revokedAt: null,
      unlimited: false,
      expiresAt: { lte: now }
    }
  }
  const [rows, total] = await Promise.all([
    prisma.penalty.findMany({ where: where as any, orderBy: { createdAt: 'desc' }, skip, take: pageSize }),
    prisma.penalty.count({ where: where as any })
  ])
  return { rows, total, page, pageSize, pages: Math.ceil(total / pageSize) }
}

export async function hasActivePenalties(userId: number) {
  const now = new Date()
  const count = await prisma.penalty.count({
    where: {
      userId,
      revokedAt: null,
      OR: [
        { unlimited: true },
        { expiresAt: { gt: now } }
      ]
    } as any
  })
  return count > 0
}