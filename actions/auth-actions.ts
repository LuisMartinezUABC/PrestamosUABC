'use server'

import { prisma } from '@/src/lib/prisma'
import { createSession, clearSession } from '@/src/lib/auth'
import bcrypt from 'bcryptjs'

export async function loginAction(formData: unknown) {
  const data = typeof formData === 'object' && formData !== null ? (formData as any) : {}
  const email = String(data.email ?? '').toLowerCase().trim()
  const password = String(data.password ?? '')
  if (!email || !password) return { errors: [{ message: 'Correo y password son obligatorios' }] }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.passwordHash) return { errors: [{ message: 'Credenciales inválidas' }] }
  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return { errors: [{ message: 'Credenciales inválidas' }] }
  // If user is not yet approved by an admin, prevent login and ask them to present at the desk
  if (!(user as any).isApproved) {
    return { errors: [{ message: 'Cuenta en proceso de validación. Preséntese en ventanilla con su credencial para validar su identidad.' }] }
  }

  await createSession({ id: user.id, role: user.role as any, name: user.name, email: user.email })
  return { success: true }
}

export async function logoutAction() {
  await clearSession()
  return { success: true }
}
