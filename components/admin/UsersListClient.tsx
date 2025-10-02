"use client"

import { useEffect, useMemo, useState } from 'react'
import { User } from '@prisma/client'
import { toast } from 'react-toastify'
import { Button, ButtonLink } from '@/components/ui/Button'
import ConfirmModal from '@/components/ui/ConfirmModal'
import { format } from 'date-fns'
import { es } from 'date-fns/locale/es'
import { formatOrderStatus } from '@/src/utils/status'
import { formatRole } from '@/src/utils/roles'

type MovementItem = { id: number; name: string; code?: string | null; quantity: number }
type MovementEntry = {
  id: number
  borrowerName: string
  userName?: string
  userIdentifier?: string
  status: string
  createdAt?: string
  dueDate?: string | null
  returnedAt?: string | null
  orderReadyAt?: string | null
  total?: number
  returnedByName?: string
  returnedByIdentifier?: string
  items?: MovementItem[]
}

export default function UsersListClient({ initialUsers }: { initialUsers: User[] }) {
  const [users, setUsers] = useState<User[]>(initialUsers || [])
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'STUDENT' | 'TEACHER' | 'ADMIN'>('ALL')
  const [loadingIds, setLoadingIds] = useState<number[]>([])
  const [showConfirmId, setShowConfirmId] = useState<number | null>(null)

  // Movements state
  const [openMovements, setOpenMovements] = useState<Record<number, boolean>>({})
  const [movementsMap, setMovementsMap] = useState<Record<number, MovementEntry[]>>({})
  const [loadingMovements, setLoadingMovements] = useState<Record<number, boolean>>({})

  useEffect(() => setUsers(initialUsers || []), [initialUsers])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter(u => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false
      if (!q) return true
      return [u.name, u.email, u.identifier || ''].some(s => (s || '').toLowerCase().includes(q))
    })
  }, [users, query, roleFilter])

  async function toggleApprove(u: User) {
    setLoadingIds(s => [...s, u.id])
    try {
      const res = await fetch(`/api/admin/users/${u.id}`, { method: 'PATCH', body: JSON.stringify({ isApproved: !u.isApproved }) })
      if (!res.ok) throw new Error('Error')
      setUsers(prev => prev.map(p => p.id === u.id ? { ...p, isApproved: !p.isApproved } : p))
      toast.success(u.isApproved ? 'Usuario des-aprobado' : 'Usuario aprobado')
    } catch {
      toast.error('No se pudo actualizar')
    } finally {
      setLoadingIds(s => s.filter(id => id !== u.id))
    }
  }

  function requestDelete(u: User) {
    setShowConfirmId(u.id)
  }

  async function handleConfirmDelete() {
    const id = showConfirmId
    if (!id) return
    setLoadingIds(s => [...s, id])
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Error')
      setUsers(prev => prev.filter(p => p.id !== id))
      toast.success('Usuario eliminado')
    } catch {
      toast.error('No se pudo eliminar')
    } finally {
      setLoadingIds(s => s.filter(i => i !== id))
      setShowConfirmId(null)
    }
  }

  async function loadMovementsForUser(u: User) {
    const already = movementsMap[u.id]
    setOpenMovements(s => ({ ...s, [u.id]: !s[u.id] }))
    if (already) return

    const idq = u.identifier || ''
    const q = idq ? `?identifier=${encodeURIComponent(idq)}` : `?name=${encodeURIComponent(u.name)}`
    setLoadingMovements(s => ({ ...s, [u.id]: true }))
    try {
      const res = await fetch(`/admin/bitacora/api${q}`)
      if (!res.ok) throw new Error('Failed')
      const data = await res.json() as MovementEntry[]
      setMovementsMap(m => ({ ...m, [u.id]: data }))
    } catch {
      setMovementsMap(m => ({ ...m, [u.id]: [] }))
    } finally {
      setLoadingMovements(s => ({ ...s, [u.id]: false }))
    }
  }

  const formatDate = (d?: string | null) => {
    if (!d) return '-'
    try { return format(new Date(d), "dd MMM yyyy HH:mm", { locale: es }) } catch { return '-' }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <span className='pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400'>
              <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z'/></svg>
            </span>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar por nombre, correo o ID" className="block w-full md:w-80 pl-10 pr-3 py-2 rounded-md border border-slate-200 bg-white text-sm" />
          </div>

          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value as 'ALL' | 'STUDENT' | 'TEACHER' | 'ADMIN')} className="px-3 py-2 rounded-md border border-slate-200 bg-white text-sm">
            <option value="ALL">Todos los roles</option>
            <option value="STUDENT">{formatRole('STUDENT')}</option>
            <option value="TEACHER">{formatRole('TEACHER')}</option>
            <option value="ADMIN">{formatRole('ADMIN')}</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-sm text-slate-600">Total: <span className="font-medium text-slate-900">{filtered.length}</span></div>
          <ButtonLink href="/admin/users/new" variant="primary" size="md" className="shadow-sm">Nuevo administrador</ButtonLink>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(u => (
          <div key={u.id} className="bg-white rounded-md border border-slate-100 shadow-sm p-4 flex flex-col">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 truncate">{u.name}</h3>
                  <span className="text-xs text-slate-500">{formatRole(u.role)}</span>
                </div>
                <p className="text-xs text-slate-600 truncate">{u.email}</p>
                <p className="text-xs text-slate-600">ID: {u.identifier ?? '-'}</p>
                <p className="text-xs mt-2">
                  {u.isApproved ? <span className="inline-block text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-xs">Aprobado</span> : <span className="inline-block text-amber-800 bg-amber-100 px-2 py-0.5 rounded text-xs">Pendiente</span>}
                </p>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <ButtonLink href={`/admin/users/${u.id}/edit`} variant="secondary" size="sm" className="!h-auto py-1 px-2 text-[11px]">Editar</ButtonLink>
              <Button onClick={() => toggleApprove(u)} disabled={loadingIds.includes(u.id)} size="sm" variant={u.isApproved ? 'subtle' : 'primary'} className="!h-auto py-1 px-2 text-[11px]">{u.isApproved ? 'Revocar' : 'Aprobar'}</Button>
              <Button onClick={() => requestDelete(u)} disabled={loadingIds.includes(u.id)} variant="danger" size="sm" className="ml-auto !h-auto py-1 px-2 text-[11px]">Eliminar</Button>
            </div>

            <div className="mt-3">
              <button className="text-sm text-amber-600 hover:underline" onClick={() => loadMovementsForUser(u)}>
                {openMovements[u.id] ? 'Ocultar movimientos' : 'Ver movimientos'}
              </button>

              {openMovements[u.id] && (
                <div className="mt-2 border-t pt-2">
                  {loadingMovements[u.id] ? (
                    <div className="text-sm text-slate-500">Cargando movimientos...</div>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {(movementsMap[u.id] || []).length === 0 ? (
                        <div className="text-slate-500">Sin movimientos recientes</div>
                      ) : (
                        (movementsMap[u.id] || []).slice(0,5).map((m) => (
                          <div key={m.id} className="bg-slate-50 p-2 rounded">
                            <div className="flex items-center justify-between">
                              <div className="font-medium text-slate-800">{m.borrowerName}</div>
                              <div className="text-[11px] text-slate-500">{formatOrderStatus(m.status)}</div>
                            </div>                            
                            {/* Movement date: prefer returnedAt for RETURNED, then orderReadyAt, else createdAt */}
                            <div className="text-[11px] text-slate-500">Fecha movimiento: { (m.status === 'RETURNED' && m.returnedAt) ? formatDate(m.returnedAt) : (m.orderReadyAt ? formatDate(m.orderReadyAt) : formatDate(m.createdAt)) }</div>
                            <div className="text-[11px] text-slate-600">Recibio Devolucion: {m.returnedByName ?? '-' } {m.returnedByIdentifier ? `• ID: ${m.returnedByIdentifier}` : ''}</div>
                            <div className="text-[11px] text-slate-500 mt-1">{(m.items || []).map((it) => `${it.name} x${it.quantity}`).join(', ')}</div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-10 text-sm text-slate-500">No se encontraron usuarios</div>
      )}

      <ConfirmModal
        open={!!showConfirmId}
        title="Confirmar eliminación"
        message="¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer."
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        variant="danger"
        onCancel={() => setShowConfirmId(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
