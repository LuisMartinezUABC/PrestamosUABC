import { getSession } from '@/src/lib/auth'
import { prisma } from '@/src/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getSession()
  if (!session) return Response.json({})
  const pen = await prisma.penalty.findFirst({
    where: {
      userId: session.id,
      revokedAt: null as any,
      OR: [
        { unlimited: true },
        { expiresAt: { gt: new Date() } }
      ]
    } as any,
    select: { id: true, reason: true, unlimited: true, expiresAt: true }
  })
  return Response.json(pen || {})
}