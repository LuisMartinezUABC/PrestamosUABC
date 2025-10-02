'use client'

import { useState, FormEvent, useEffect } from 'react'
import { loginAction } from '@/actions/auth-actions'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function LoginForm() {
  const router = useRouter()
  const search = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [savedCred, setSavedCred] = useState(false)

  // localStorage key for remembered email
  const LS_KEY = 'next-prestamos.rememberedEmail'

  // Prefill email/remember from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LS_KEY)
      if (stored) {
        setEmail(stored)
        setRemember(true)
      }
      // Prefill password if previously stored (fallback)
      const storedPwd = localStorage.getItem(LS_KEY + '.pwd')
      if (storedPwd) setPassword(storedPwd)
    } catch (err) {
      // ignore (e.g., SSR or privacy mode)
    }
  }, [])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setFieldErrors({})

    // client-side validation
    const errors: typeof fieldErrors = {}
    if (!email.trim()) errors.email = 'Requerido'
    // basic email pattern
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Correo inválido'
    if (!password) errors.password = 'Requerido'

    if (Object.keys(errors).length) {
      setFieldErrors(errors)
      return
    }

    setLoading(true)
    try {
      const res = await loginAction({ email, password })
      // loginAction returns structured errors on failure
      if ((res as any)?.errors) {
        const first = (res as any).errors[0]
        // if server returns a field-specific path, map it, otherwise show general
        if (first?.path?.includes('email')) setFieldErrors({ email: first.message })
        else if (first?.path?.includes('password')) setFieldErrors({ password: first.message })
        else setError(first?.message ?? 'Error al iniciar sesión')
        return
      }

      // Save or clear remembered email according to the checkbox
      try {
        if (remember) localStorage.setItem(LS_KEY, email)
        else localStorage.removeItem(LS_KEY)
      } catch (err) {
        // ignore write errors
      }

      // Attempt to persist credentials (prefer using the browser's credential manager).
      // For reliability we always write a localStorage fallback when remember=true
      if (remember) {
        // Try the credential API, but don't rely on it exclusively.
        try {
          const nav: any = navigator
          if (nav?.credentials) {
            try {
              const PasswordCredentialCtor = (window as any).PasswordCredential
              if (PasswordCredentialCtor) {
                const cred = new PasswordCredentialCtor({ id: email, password })
                if (nav.credentials.store) await nav.credentials.store(cred)
              } else if (nav.credentials.create) {
                const created = await nav.credentials.create({ password: { id: email, password } })
                if (created && nav.credentials.store) await nav.credentials.store(created)
              }
            } catch (err) {
              // ignore credential API errors and fall through to localStorage fallback
            }
          }

          // Fallback: write password to localStorage (note: less secure). This makes the feature work
          // across browsers where the Credential Management API isn't available.
          try {
            localStorage.setItem(LS_KEY + '.pwd', password)
            setSavedCred(true)
            // hide saved indicator after 3s
            setTimeout(() => setSavedCred(false), 3000)
          } catch (err) {
            // ignore write errors
          }
        } catch (err) {
          // ignore outer errors
        }
      } else {
        try { localStorage.removeItem(LS_KEY + '.pwd') } catch {}
      }

      const next = search?.get('next') || '/home'
      router.replace(next)
    } catch (err: any) {
      setError(err?.message ?? 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold">Bienvenido</h1>
          <p className="text-sm text-gray-600">Inicia sesión con tu correo institucional para continuar</p>
        </div>
      </div>

      {error && (
        <div role="alert" aria-live="assertive" className="text-red-700 bg-red-50 border border-red-100 p-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">Correo UABC</label>
          <input
            id="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            type="email"
            aria-invalid={!!fieldErrors.email}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
            className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-300 ${fieldErrors.email ? 'border-red-500' : 'border-gray-200'}`}
            placeholder="tucorreo@uabc.edu.mx"
          />
          {fieldErrors.email && <p id="email-error" className="text-red-600 text-sm mt-1">{fieldErrors.email}</p>}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1">Contraseña</label>
          <div className="relative">
            <input
              id="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              type={showPassword ? 'text' : 'password'}
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? 'password-error' : undefined}
              className={`w-full border rounded px-3 py-2 pr-24 focus:outline-none focus:ring-2 focus:ring-amber-300 ${fieldErrors.password ? 'border-red-500' : 'border-gray-200'}`}
              placeholder="Tu contraseña"
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-transparent text-sm text-amber-600 px-2 py-1 rounded"
              aria-pressed={showPassword}
            >
              {showPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
          {fieldErrors.password && <p id="password-error" className="text-red-600 text-sm mt-1">{fieldErrors.password}</p>}
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)} className="form-checkbox h-4 w-4 text-amber-500" />
            <span>Recuérdame</span>
          </label>
          <Link href="/forgot" className="text-amber-600 hover:underline">¿Olvidaste tu contraseña?</Link>
        </div>
      </div>

      <div className="mt-6">
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white font-semibold py-2 rounded"
          aria-disabled={loading}
        >
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </div>

      <div className="mt-4 text-center text-sm text-gray-600">
        ¿No tienes cuenta? <Link href="/register" className="text-amber-600 hover:underline">Crear cuenta</Link>
      </div>
    </form>
  )
}
