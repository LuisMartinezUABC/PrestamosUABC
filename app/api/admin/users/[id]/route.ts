import { NextResponse } from 'next/server'
import { prisma } from '@/src/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const id = Number((await params as any).id)
  await prisma.user.delete({ where: { id } as any })
  revalidatePath('/admin/users')
  revalidatePath('/admin/approvals')
  return NextResponse.json({ success: true })
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const id = Number((await params as any).id)
  const body = await req.json().catch(() => ({}))
  const { isApproved } = body as { isApproved?: boolean }
  await prisma.user.update({ where: { id } as any, data: { isApproved: !!isApproved } as any })
  revalidatePath('/admin/users')
  revalidatePath('/admin/approvals')
  return NextResponse.json({ success: true })
}
