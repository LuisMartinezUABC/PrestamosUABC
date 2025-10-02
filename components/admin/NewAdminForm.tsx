"use client"

import { useState } from 'react'
import { createAdmin } from '@/actions/admin-user-actions'
import { AdminCreateSchema } from '@/src/schema'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import Link from 'next/link'

export default function NewAdminForm() {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Controlled form state
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    identifier: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const fieldLabels: Record<string, string> = {
    firstName: 'Nombre',
    lastName: 'Apellido',
    identifier: 'Identificación',
    email: 'Correo',
    password: 'Contraseña',
    confirmPassword: 'Confirmar contraseña',
  }

  const normalizeMessage = (raw: unknown) => {
    const m = String(raw ?? '')
    const lower = m.toLowerCase()
    if (lower.includes('requir')) return 'Requerido'
    return m.charAt(0).toUpperCase() + m.slice(1)
  }

  const updateField = (key: keyof typeof form, value: string) => {
    setForm(f => ({ ...f, [key]: value }))
    // Remove error as user edits
    setErrors(e => {
      if (!e[key]) return e
      const clone = { ...e }
      delete clone[key]
      return clone
    })
  }

  const validateClient = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!form.firstName.trim()) newErrors.firstName = 'Requerido'
    if (!form.lastName.trim()) newErrors.lastName = 'Requerido'
    if (!form.identifier.trim()) newErrors.identifier = 'Requerido'
    else if (!/^\d+$/.test(form.identifier)) newErrors.identifier = 'Debe contener solo números'
    if (!form.email.trim()) newErrors.email = 'Requerido'
    else if (!form.email.toLowerCase().endsWith('@uabc.edu.mx')) newErrors.email = 'Debe terminar en @uabc.edu.mx'
    if (!form.password) newErrors.password = 'Requerido'
    else if (form.password.length < 6) newErrors.password = 'Mínimo 6 caracteres'
    if (!form.confirmPassword) newErrors.confirmPassword = 'Requerido'
    else if (form.confirmPassword.length < 6) newErrors.confirmPassword = 'Mínimo 6 caracteres'
    if (!newErrors.password && !newErrors.confirmPassword && form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden'
    }
    setErrors(newErrors)
    if (Object.keys(newErrors).length) {
      // Focus first error field
      const firstKey = Object.keys(newErrors)[0]
      const el = document.getElementById(firstKey)
      if (el) el.focus()
      toast.error('Revisa los campos marcados')
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    if (!validateClient()) return
    setSubmitting(true)
    try {
      const parsed = AdminCreateSchema.safeParse({
        ...form,
        role: 'ADMIN',
      })
      if (!parsed.success) {
        const zodErrors: Record<string, string> = { ...errors }
        parsed.error.issues.forEach(issue => {
          const key = issue.path?.[0] as string | undefined
          if (key && !zodErrors[key]) zodErrors[key] = normalizeMessage(issue.message)
        })
        setErrors(zodErrors)
        toast.error('Corrige los errores')
        return
      }
      const res = await createAdmin(parsed.data)
      if ((res as any)?.errors) {
        const serverErrors: Record<string, string> = { ...errors }
        ;(res as any).errors.forEach((e: any) => {
          const msg = normalizeMessage(e?.message)
            .replace(/password/gi, 'Contraseña')
            .replace(/los passwords no coinciden/i, 'Las contraseñas no coinciden')
          if (/correo/.test(msg.toLowerCase())) serverErrors.email = msg
          else if (/identificación|identificacion/.test(msg.toLowerCase())) serverErrors.identifier = msg
          else if (/contraseña/.test(msg.toLowerCase())) serverErrors.password = msg
          else {
            // Global toast when cannot map to a field
            toast.error(msg)
          }
        })
        setErrors(serverErrors)
        if ((res as any).errors.length) return
      }
      toast.success('Administrador creado')
      router.push('/admin/users')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto mt-8">
      <div className="bg-white rounded-md shadow px-6 py-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Crear nuevo administrador</h2>
            <p className="text-sm text-slate-500">Crea un administrador con permisos completos. Asegúrate de usar el correo institucional.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-md shadow p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1">
              <div className="text-sm font-medium text-slate-700">Nombre</div>
              <input
                id="firstName"
                name="firstName"
                value={form.firstName}
                onChange={e => updateField('firstName', e.target.value)}
                className={`block w-full p-3 bg-slate-50 border rounded ${errors.firstName ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-slate-300'}`}
                aria-invalid={!!errors.firstName}
                aria-describedby={errors.firstName ? 'error-firstName' : undefined}
              />
              {errors.firstName && <p id="error-firstName" className="text-xs text-red-500">{errors.firstName}</p>}
            </label>
            <label className="space-y-1">
              <div className="text-sm font-medium text-slate-700">Apellido</div>
              <input
                id="lastName"
                name="lastName"
                value={form.lastName}
                onChange={e => updateField('lastName', e.target.value)}
                className={`block w-full p-3 bg-slate-50 border rounded ${errors.lastName ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-slate-300'}`}
                aria-invalid={!!errors.lastName}
                aria-describedby={errors.lastName ? 'error-lastName' : undefined}
              />
              {errors.lastName && <p id="error-lastName" className="text-xs text-red-500">{errors.lastName}</p>}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1">
              <div className="text-sm font-medium text-slate-700">Correo institucional</div>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="usuario@uabc.edu.mx"
                value={form.email}
                onChange={e => updateField('email', e.target.value)}
                className={`block w-full p-3 bg-slate-50 border rounded ${errors.email ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-slate-300'}`}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'error-email' : undefined}
              />
              {errors.email && <p id="error-email" className="text-xs text-red-500">{errors.email}</p>}
            </label>
            <label className="space-y-1">
              <div className="text-sm font-medium text-slate-700">Identificación</div>
              <input
                id="identifier"
                name="identifier"
                inputMode="numeric"
                pattern="\d*"
                value={form.identifier}
                onChange={e => updateField('identifier', e.target.value.replace(/\D/g, ''))}
                placeholder="Sólo números"
                className={`block w-full p-3 bg-slate-50 border rounded ${errors.identifier ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-slate-300'}`}
                aria-invalid={!!errors.identifier}
                aria-describedby={`identifier-help${errors.identifier ? ' error-identifier' : ''}`}
              />
              <p id="identifier-help" className="text-xs text-slate-400 mt-1">Introduce sólo dígitos (sin espacios ni guiones).</p>
              {errors.identifier && <p id="error-identifier" className="text-xs text-red-500">{errors.identifier}</p>}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <label className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-slate-700">Contraseña</div>
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  className="text-xs text-slate-500 hover:text-slate-700"
                >{showPassword ? 'Ocultar' : 'Mostrar'}</button>
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={e => updateField('password', e.target.value)}
                className={`block w-full p-3 bg-slate-50 border rounded ${errors.password ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-slate-300'}`}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'error-password' : undefined}
              />
              {errors.password && <p id="error-password" className="text-xs text-red-500">{errors.password}</p>}
            </label>
            <label className="space-y-1">
              <div className="text-sm font-medium text-slate-700">Confirmar contraseña</div>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={e => updateField('confirmPassword', e.target.value)}
                className={`block w-full p-3 bg-slate-50 border rounded ${errors.confirmPassword ? 'border-red-400 focus:border-red-500' : 'border-slate-200 focus:border-slate-300'}`}
                aria-invalid={!!errors.confirmPassword}
                aria-describedby={errors.confirmPassword ? 'error-confirmPassword' : undefined}
              />
              {errors.confirmPassword && <p id="error-confirmPassword" className="text-xs text-red-500">{errors.confirmPassword}</p>}
            </label>
          </div>
        </section>

        <aside className="bg-white rounded-md shadow p-6 flex flex-col gap-4">
          <div>
            <div className="text-sm font-medium text-slate-700">Rol</div>
            <div className="mt-2">
              <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-amber-100 text-amber-800">Administrador</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">El nuevo usuario tendrá acceso administrativo completo.</p>
          </div>

          <div className="mt-auto">
            <div className="flex gap-2">
              <Link href="/admin/users" className="flex-1 text-center px-4 py-2 border rounded text-sm">Cancelar</Link>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-amber-500 disabled:opacity-60 disabled:cursor-not-allowed hover:bg-amber-600 text-white px-4 py-2 rounded text-sm flex items-center justify-center gap-2"
              >
                {submitting && (
                  <span className="h-4 w-4 border-2 border-white/60 border-t-white rounded-full animate-spin" aria-hidden="true"></span>
                )}
                {submitting ? 'Creando...' : 'Crear administrador'}
              </button>
            </div>
          </div>
        </aside>
      </form>
    </div>
  )
}
