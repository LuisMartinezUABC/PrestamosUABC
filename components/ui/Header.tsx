"use client"

import React, { useState, useEffect } from 'react'
import Logo from './Logo'
import LogoutButton from '@/components/auth/LogoutButton'
import Link from 'next/link'
import { formatRole } from '@/src/utils/roles'

type Session = { name?: string; role?: string } | null

const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="text-sm text-slate-700 hover:text-slate-900 px-2 py-1 rounded-md">{children}</Link>
)

const Header = ({ session }: { session: Session }) => {
  const [open, setOpen] = useState(false)

  const initials = session?.name?.split(' ').map(s => s[0]).slice(0,2).join('') ?? ''
  const roleLabel = formatRole(session?.role)

  const [penalty, setPenalty] = useState<any>(null)
  useEffect(() => {
    if (!session) { setPenalty(null); return }
    let ignore = false
    fetch('/api/penalties/active')
      .then(r => r.json())
      .then(d => {
        if (ignore) return
        if (d && d.id && !d.revokedAt) {
          setPenalty(d)
        } else {
          setPenalty(null)
        }
      })
      .catch(() => { if(!ignore) setPenalty(null) })
    return () => { ignore = true }
  }, [session])

  return (
    <header className="bg-white w-full border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <Logo />
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-2">
            <NavLink href="/">Inicio</NavLink>
            <NavLink href="/orders">Mis ordenes</NavLink>
            {session?.role === 'ADMIN' && <NavLink href="/admin">Administracion</NavLink>}
          </nav>

          <div className="flex items-center gap-3">
            {/* user area */}
            {session ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col text-right mr-2">
                  <span className="text-sm font-medium text-slate-800">{session.name}</span>
                  <span className="text-xs text-slate-500">{roleLabel}</span>
                  {penalty && (
                    <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-amber-100 text-amber-700 border border-amber-200" title={penalty.reason}>
                      Penalizado{penalty.unlimited ? '' : penalty.expiresAt ? ` hasta ${new Date(penalty.expiresAt).toLocaleDateString()}` : ''}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-full bg-amber-400 text-white flex items-center justify-center font-semibold">{initials}</div>
                  <LogoutButton />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="text-sm text-slate-700 hover:text-slate-900">Entrar</Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button onClick={() => setOpen(v=>!v)} aria-label="Abrir menú" className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-slate-700 hover:bg-slate-100">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 5h14a1 1 0 010 2H3a1 1 0 110-2zm0 4h14a1 1 0 010 2H3a1 1 0 110-2zm0 4h14a1 1 0 010 2H3a1 1 0 110-2z" clipRule="evenodd"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu panel */}
      {open && (
        <div className="md:hidden border-t border-gray-100 bg-white">
          <div className="px-4 py-3 space-y-2">
            <Link href="/" className="block text-slate-700 py-2">Inicio</Link>
            <Link href="/orders" className="block text-slate-700 py-2">Mis ordenes</Link>
            {session?.role === 'ADMIN' && <Link href="/admin" className="block text-slate-700 py-2">Administracion</Link>}
            {session ? (
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-slate-800">{session.name}</div>
                    <div className="text-xs text-slate-500">{roleLabel}</div>
                  </div>
                  <LogoutButton />
                </div>
              </div>
            ) : (
              <Link href="/login" className="block text-slate-700 py-2">Entrar</Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default Header
