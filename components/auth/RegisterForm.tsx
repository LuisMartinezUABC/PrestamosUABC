'use client'

import { registerUser } from '@/actions/register-user-action'
import { UserRegisterSchema } from '@/src/schema'
import { useRouter } from 'next/navigation'
import { toast } from 'react-toastify'
import { useState, useMemo, useEffect } from 'react'

export default function RegisterForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState<'STUDENT' | 'TEACHER'>('STUDENT')
  const [errors, setErrors] = useState<Record<string,string>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [passwordValue, setPasswordValue] = useState('')
  const [showActivationModal, setShowActivationModal] = useState(false)
  const [countdown, setCountdown] = useState(5)

  async function action(formData: FormData) {
    setLoading(true)
    try {
      const data = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        identifier: formData.get('identifier'),
        email: formData.get('email'),
        role: formData.get('role'),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword'),
      }
      const parsed = UserRegisterSchema.safeParse(data)
      if (!parsed.success) {
        parsed.error.issues.forEach(i => toast.error(i.message))
        return
      }
      const res = await registerUser(parsed.data)
      if ((res as any)?.errors) {
        ;(res as any).errors.forEach((e: any) => toast.error(e.message))
        return
      }
  // Show friendly activation instructions with countdown, then go to Home
  setShowActivationModal(true)
  setCountdown(10)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const toCheck = ['firstName','lastName','identifier','email','password','confirmPassword']
    const nextErrors: Record<string,string> = {}
    toCheck.forEach((k) => {
      const v = fd.get(k)
      if (!v || String(v).trim() === '') {
        nextErrors[k] = 'Requerido'
      }
    })
    // identifier must be numeric
    if (!nextErrors.identifier) {
      const id = String(fd.get('identifier') || '')
      if (!/^\d+$/.test(id)) {
        nextErrors.identifier = 'Solo números'
      }
    }
    // password match
    if (!nextErrors.password && !nextErrors.confirmPassword) {
      if (fd.get('password') !== fd.get('confirmPassword')) {
        nextErrors.confirmPassword = 'Los passwords no coinciden'
      }
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    // proceed to submit via existing action
    await action(fd)
  }

  // sanitize identifier input to digits only and clear error when typing
  const handleIdentifierInput = (e: React.FormEvent<HTMLInputElement>) => {
    const el = e.currentTarget
    const sanitized = el.value.replace(/\D/g, '')
    if (el.value !== sanitized) {
      el.value = sanitized
    }
    if (errors.identifier) setErrors(prev=>{ const c={...prev}; delete c.identifier; return c })
  }

  function checkPasswordStrength(pw: string) {
    let score = 0
    if (pw.length >= 8) score++
    if (/[A-Z]/.test(pw)) score++
    if (/[0-9]/.test(pw)) score++
    if (/[^A-Za-z0-9]/.test(pw)) score++
    return score // 0..4
  }

  const pwScore = useMemo(() => checkPasswordStrength(passwordValue), [passwordValue])
  const pwLabel = ['Muy débil','Débil','Aceptable','Fuerte','Excelente'][pwScore]

  useEffect(() => {
    if (!showActivationModal) return
    if (countdown <= 0) {
      setShowActivationModal(false)
      router.push('/')
      return
    }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [showActivationModal, countdown])

  return (
    <div className="bg-white mt-10 px-6 py-8 rounded-md shadow-md max-w-xl mx-auto">
      {showActivationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full text-center">
            <h3 className="text-xl font-semibold">¡Casi listo!</h3>
            <p className="text-sm text-slate-600 mt-2">Gracias por registrarte. Preséntate en ventanilla con tu credencial para activar tu cuenta.</p>
            <p className="text-sm text-slate-500 mt-4">Redirigiendo al inicio en <span className="font-medium">{countdown}</span> segundos…</p>
            <div className="mt-4">
              <button onClick={() => { setShowActivationModal(false); router.push('/') }} className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded">Ir ahora</button>
            </div>
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Crear cuenta</h2>
          <p className="text-sm text-slate-600 mt-1">Regístrate con tu correo institucional para solicitar material. Un administrador deberá aprobar tu cuenta.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-slate-800" htmlFor="firstName">Nombre</label>
            {errors.firstName && <p role="alert" className="text-red-600 text-xs">{errors.firstName}</p>}
            <input id="firstName" name="firstName" aria-invalid={!!errors.firstName} className={`block w-full p-3 bg-slate-100 rounded ${errors.firstName ? 'border border-red-600' : 'border border-transparent'}`} disabled={loading} onInput={() => { if (errors.firstName) setErrors(prev=>{ const c={...prev}; delete c.firstName; return c }) }} />
          </div>
          <div className="space-y-2">
            <label className="text-slate-800" htmlFor="lastName">Apellido</label>
            {errors.lastName && <p role="alert" className="text-red-600 text-xs">{errors.lastName}</p>}
            <input id="lastName" name="lastName" aria-invalid={!!errors.lastName} className={`block w-full p-3 bg-slate-100 rounded ${errors.lastName ? 'border border-red-600' : 'border border-transparent'}`} disabled={loading} onInput={() => { if (errors.lastName) setErrors(prev=>{ const c={...prev}; delete c.lastName; return c }) }} />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-slate-800" htmlFor="identifier">Número de identificación</label>
            <span className="text-xs text-slate-500">{role === 'TEACHER' ? 'Número de empleado' : 'Matrícula'}</span>
          </div>
          {errors.identifier && <p role="alert" className="text-red-600 text-xs">{errors.identifier}</p>}
          <input id="identifier" name="identifier" inputMode="numeric" pattern="[0-9]*" aria-invalid={!!errors.identifier} className={`block w-full p-3 bg-slate-100 rounded ${errors.identifier ? 'border border-red-600' : 'border border-transparent'}`} placeholder={role === 'TEACHER' ? 'Número de empleado' : 'Matrícula'} disabled={loading} onInput={handleIdentifierInput} />
          <p className="text-xs text-slate-500">Usa sólo números. Esto ayuda a verificar tu cuenta.</p>
        </div>

        <div className="space-y-2">
          <label className="text-slate-800" htmlFor="email">Correo institucional</label>
          {errors.email && <p role="alert" className="text-red-600 text-xs">{errors.email}</p>}
          <input id="email" type="email" name="email" aria-invalid={!!errors.email} className={`block w-full p-3 bg-slate-100 rounded ${errors.email ? 'border border-red-600' : 'border border-transparent'}`} placeholder="usuario@uabc.edu.mx" disabled={loading} onInput={() => { if (errors.email) setErrors(prev=>{ const c={...prev}; delete c.email; return c }) }} />
          <p className="text-xs text-slate-500">Debes registrarte con tu correo institucional para que el administrador pueda validarlo.</p>
        </div>

        <div>
          <label className="text-slate-800 block mb-2">Rol</label>
          <div className="inline-flex rounded-md bg-slate-100 p-1" role="tablist" aria-label="Seleccionar rol">
            <button type="button" role="tab" aria-selected={role === 'STUDENT'} onClick={() => setRole('STUDENT')} className={`px-4 py-2 rounded-md ${role === 'STUDENT' ? 'bg-white shadow-sm font-medium' : 'text-slate-700'}`}>Estudiante</button>
            <button type="button" role="tab" aria-selected={role === 'TEACHER'} onClick={() => setRole('TEACHER')} className={`ml-1 px-4 py-2 rounded-md ${role === 'TEACHER' ? 'bg-white shadow-sm font-medium' : 'text-slate-700'}`}>Maestro</button>
          </div>
          <input type="hidden" name="role" value={role} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2 relative">
            <label className="text-slate-800" htmlFor="password">Contraseña</label>
            {errors.password && <p role="alert" className="text-red-600 text-xs">{errors.password}</p>}
            <div className="relative">
              <input id="password" type={showPassword ? 'text' : 'password'} name="password" aria-invalid={!!errors.password} className={`block w-full p-3 bg-slate-100 rounded ${errors.password ? 'border border-red-600' : 'border border-transparent'}`} disabled={loading} onInput={(e) => { if (errors.password) setErrors(prev=>{ const c={...prev}; delete c.password; return c }); setPasswordValue((e.target as HTMLInputElement).value) }} />
              <button type="button" onClick={() => setShowPassword(s => !s)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-600 text-sm">{showPassword ? 'Ocultar' : 'Mostrar'}</button>
            </div>
            <div className="mt-2">
              <div className="h-1 w-full bg-slate-100 rounded overflow-hidden">
                <div className={`h-full ${pwScore <= 1 ? 'bg-rose-400' : pwScore === 2 ? 'bg-amber-400' : 'bg-emerald-500'}`} style={{ width: `${(pwScore/4)*100}%` }} />
              </div>
              <p className="text-xs text-slate-500 mt-1">{pwLabel}. Usa al menos 8 caracteres con números y símbolos para mayor seguridad.</p>
            </div>
          </div>

          <div className="space-y-2 relative">
            <label className="text-slate-800" htmlFor="confirmPassword">Confirmar contraseña</label>
            {errors.confirmPassword && <p role="alert" className="text-red-600 text-xs">{errors.confirmPassword}</p>}
            <div className="relative">
              <input id="confirmPassword" type={showConfirm ? 'text' : 'password'} name="confirmPassword" aria-invalid={!!errors.confirmPassword} className={`block w-full p-3 bg-slate-100 rounded ${errors.confirmPassword ? 'border border-red-600' : 'border border-transparent'}`} disabled={loading} onInput={() => { if (errors.confirmPassword) setErrors(prev=>{ const c={...prev}; delete c.confirmPassword; return c }) }} />
              <button type="button" onClick={() => setShowConfirm(s => !s)} aria-label={showConfirm ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-600 text-sm">{showConfirm ? 'Ocultar' : 'Mostrar'}</button>
            </div>
          </div>
        </div>

        <div>
          <input type="submit" disabled={loading} className="bg-amber-500 hover:bg-amber-600 text-white w-full p-3 font-semibold rounded disabled:opacity-50" value={loading ? 'Creando cuenta...' : 'Crear cuenta'} />
        </div>
      </form>
    </div>
  )
}
