import { NextResponse } from 'next/server'
import { prisma } from '@/src/lib/prisma'

export async function GET() {
  const users = await prisma.user.findMany({ orderBy: { id: 'desc' } as any })
  return NextResponse.json(users)
}
