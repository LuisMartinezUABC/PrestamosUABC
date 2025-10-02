'use server'

import { prisma } from '@/src/lib/prisma'
import { AdminCreateSchema, AdminUserSchema } from '@/src/schema'
import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'

export async function createAdmin(data: unknown) {
  const base = typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : {}
  const parsed = AdminCreateSchema.safeParse({ ...base, role: 'ADMIN' })
  if (!parsed.success) return { errors: parsed.error.issues }
  const { firstName, lastName, identifier, email, role, password } = parsed.data

  const [emailExists, idExists] = await Promise.all([
    prisma.user.findUnique({ where: { email } }),
    prisma.user.findFirst({ where: { identifier } }),
  ])
  if (emailExists) return { errors: [{ message: 'El correo ya está registrado' }] }
  if (idExists) return { errors: [{ message: 'El número de identificación ya está registrado' }] }

  const passwordHash = await bcrypt.hash(password, 10)

  await prisma.user.create({
    // cast to any because prisma client types may be out of date locally until migration is run
    data: {
      name: `${firstName} ${lastName}`.trim(),
      firstName,
      lastName,
      identifier,
      email,
      role: role as any,
      passwordHash,
      isApproved: true,
    } as any,
  })
  revalidatePath('/admin/users')
  return { success: true }
}

export async function updateUser(id: number, data: unknown) {
  const parsed = AdminUserSchema.safeParse(data)
  if (!parsed.success) return { errors: parsed.error.issues }
  const { firstName, lastName, identifier, email, role, password } = parsed.data
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) return { errors: [{ message: 'Usuario no encontrado' }] }

  // Check email/identifier uniqueness excluding self
  const [emailExists, idExists] = await Promise.all([
    prisma.user.findFirst({ where: { email, id: { not: id } } }),
    prisma.user.findFirst({ where: { identifier, id: { not: id } } }),
  ])
  if (emailExists) return { errors: [{ message: 'El correo ya está en uso' }] }
  if (idExists) return { errors: [{ message: 'El número de identificación ya está en uso' }] }

  const dataUpdate: any = {
    name: `${firstName} ${lastName}`.trim(),
    firstName,
    lastName,
    identifier,
    email,
    role: role as any,
  }
  if (password) dataUpdate.passwordHash = await bcrypt.hash(password, 10)

  await prisma.user.update({ where: { id }, data: dataUpdate })
  revalidatePath('/admin/users')
  return { success: true }
}
