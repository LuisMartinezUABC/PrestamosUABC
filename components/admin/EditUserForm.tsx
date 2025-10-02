"use client"

import { useState } from 'react'
import { updateUser } from '@/actions/admin-user-actions'
import { AdminUserSchema } from '@/src/schema'
import { User } from '@prisma/client'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import Link from 'next/link'
import { Button, ButtonLink } from '@/components/ui/Button'

export default function EditUserForm({ user }: { user: User }) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  async function action(formData: FormData) {
    setSubmitting(true)
    try {
      const data = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        identifier: formData.get('identifier'),
        email: formData.get('email'),
        role: formData.get('role'),
        password: formData.get('password') || undefined,
      }
      // Lightweight client-side hints (server will enforce full validation)
      const trimmedFirst = (data.firstName as string || '').trim()
      const trimmedLast = (data.lastName as string || '').trim()
      if (!trimmedFirst || !trimmedLast) {
        toast.error('Nombre y apellido son obligatorios')
        return
      }

      const parsed = AdminUserSchema.safeParse(data)
      if (!parsed.success) {
        parsed.error.issues.forEach(i => toast.error(i.message))
        return
      }
      const res = await updateUser(user.id, parsed.data)
      if ((res as any)?.errors) {
        ;(res as any).errors.forEach((e: any) => toast.error(e.message))
        return
      }
      toast.success('Usuario actualizado')
      router.push('/admin/users')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto mt-8">
      <div className="bg-white rounded-md shadow px-6 py-6 mb-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Editar usuario</h2>
            <p className="text-sm text-slate-500">Ajusta la información del usuario y sus permisos.</p>
          </div>
          <div className="text-right">
            <div className="text-sm font-semibold text-slate-800">{user.name}</div>
            <div className="text-xs text-slate-500">{user.email}</div>
          </div>
        </div>
      </div>

      <form action={action} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-md shadow p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1">
              <div className="text-sm font-medium text-slate-700">Nombre</div>
              <input id="firstName" name="firstName" defaultValue={user.firstName ?? ''} className="block w-full p-3 bg-slate-50 border border-slate-200 rounded" />
            </label>
            <label className="space-y-1">
              <div className="text-sm font-medium text-slate-700">Apellido</div>
              <input id="lastName" name="lastName" defaultValue={user.lastName ?? ''} className="block w-full p-3 bg-slate-50 border border-slate-200 rounded" />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1">
              <div className="text-sm font-medium text-slate-700">Identificación</div>
              <input id="identifier" name="identifier" defaultValue={user.identifier ?? ''} className="block w-full p-3 bg-slate-50 border border-slate-200 rounded" placeholder="Sólo números" />
            </label>
            <label className="space-y-1">
              <div className="text-sm font-medium text-slate-700">Correo institucional</div>
              <input id="email" name="email" type="email" defaultValue={user.email} className="block w-full p-3 bg-slate-50 border border-slate-200 rounded" />
            </label>
          </div>

          <div className="mt-4">
            <div className="text-sm font-medium text-slate-700">Password (opcional)</div>
            <div className="mt-2 flex gap-2 items-center">
              <input id="password" name="password" type={showPassword ? 'text' : 'password'} className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded" placeholder="Dejar en blanco para no cambiar" />
              <button type="button" onClick={() => setShowPassword(s => !s)} className="px-3 py-2 text-sm bg-slate-100 border rounded">{showPassword ? 'Ocultar' : 'Mostrar'}</button>
            </div>
            <p className="text-xs text-slate-400 mt-2">Deja el campo vacío para mantener la contraseña actual.</p>
          </div>

        </section>

        <aside className="bg-white rounded-md shadow p-6 flex flex-col gap-4">
          <div>
            <div className="text-sm font-medium text-slate-700">Rol</div>
            <select id="role" name="role" defaultValue={user.role} className="mt-2 block w-full p-3 bg-slate-50 border border-slate-200 rounded">
              <option value="STUDENT">Estudiante</option>
              <option value="TEACHER">Maestro</option>
              <option value="ADMIN">Administrador</option>
            </select>
            <p className="text-xs text-slate-400 mt-2">Selecciona el acceso apropiado para este usuario.</p>
          </div>

          <div className="mt-2">
            <div className="text-sm font-medium text-slate-700">Estado de aprobación</div>
            <div className="mt-2">
              {user.isApproved ? (
                <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-emerald-100 text-emerald-800">Aprobado</span>
              ) : (
                <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-amber-100 text-amber-800">Pendiente</span>
              )}
            </div>
          </div>

          <div className="mt-auto">
            <div className="flex gap-2">
              <ButtonLink href="/admin/users" variant="secondary" size="md" className="flex-1">Cancelar</ButtonLink>
              <Button type="submit" disabled={submitting} size="md" className="flex-1">{submitting ? 'Guardando...' : 'Guardar cambios'}</Button>
            </div>
          </div>

        </aside>
      </form>
    </div>
  )
}
