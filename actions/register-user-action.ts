'use server'

import { prisma } from '@/src/lib/prisma'
import { UserRegisterSchema } from '@/src/schema'
import bcrypt from 'bcryptjs'

export async function registerUser(data: unknown) {
  const parsed = UserRegisterSchema.safeParse(data)
  if (!parsed.success) {
    return { errors: parsed.error.issues }
  }
  const { firstName, lastName, identifier, email, role, password } = parsed.data

  // Ensure unique email and identifier
  const [emailExists, idExists] = await Promise.all([
    prisma.user.findUnique({ where: { email } }),
    prisma.user.findFirst({ where: { identifier } }),
  ])
  if (emailExists) return { errors: [{ message: 'El correo ya está registrado' }] }
  if (idExists) return { errors: [{ message: 'El número de identificación ya está registrado' }] }

  const passwordHash = await bcrypt.hash(password, 10)

  await prisma.user.create({
    data: {
      name: `${firstName} ${lastName}`.trim(),
      firstName,
      lastName,
      identifier,
      email,
      role: role as any,
      passwordHash,
      // isApproved defaults to false in the schema; user will be pending approval
    }
  })

  return { success: true }
}
