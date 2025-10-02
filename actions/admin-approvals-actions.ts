"use server"

import { prisma } from '@/src/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function listPendingUsers() {
  return prisma.user.findMany({ where: { isApproved: false } as any, orderBy: { createdAt: 'desc' } as any })
}

export async function approveUser(id: number) {
  await prisma.user.update({ where: { id } as any, data: { isApproved: true } as any })
  revalidatePath('/admin/approvals')
  revalidatePath('/admin/users')
  return { success: true }
}

export async function rejectUser(id: number) {
  // delete the user record
  await prisma.user.delete({ where: { id } as any })
  revalidatePath('/admin/approvals')
  revalidatePath('/admin/users')
  return { success: true }
}
