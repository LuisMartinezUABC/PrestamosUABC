"use client"

import { useState, useEffect, useTransition } from 'react'
import { searchUsers, getUserLatestOrder, createPenalty, getActivePenalties, revokePenalty, listPenalties } from '@/actions/create-penalty-action'
import { PenaltySchema } from '@/src/schema'
import { toast } from 'react-toastify'

interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  identifier: string
}

interface OrderProduct {
  id: number
  quantity: number
  product: { id: number; name: string }
}
interface Order {
  id: number
  createdAt: string
  status: string
  orderProducts: OrderProduct[]
}

interface Penalty {
  id: number
  reason: string
  createdAt: string
  durationDays?: number | null
  expiresAt?: string | null
  unlimited: boolean
  revokedAt?: string | null
}

export default function PenaltiesPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<User[]>([])
  const [loadingSearch, setLoadingSearch] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [latestOrder, setLatestOrder] = useState<Order | null>(null)
  const [penalties, setPenalties] = useState<Penalty[]>([])
  const [history, setHistory] = useState<Penalty[]>([])
  const [historyPage, setHistoryPage] = useState(1)
  const [historyPages, setHistoryPages] = useState(1)
  const [historyFilter, setHistoryFilter] = useState<'active' | 'expired' | 'all'>('active')
  const [mode, setMode] = useState<'DAYS' | 'UNLIMITED'>('DAYS')
  const [days, setDays] = useState<number>(1)
  const [reason, setReason] = useState('')
  const [isPending, startTransition] = useTransition()

  // Debounced search
  useEffect(() => {
    const t = setTimeout(async () => {
      if (!query.trim()) { setResults([]); return }
      setLoadingSearch(true)
      try {
        const r = await searchUsers(query)
        setResults(r as any)
      } finally {
        setLoadingSearch(false)
      }
    }, 400)
    return () => clearTimeout(t)
  }, [query])

  // Load latest order + active penalties when selecting user
  useEffect(() => {
    if (!selectedUser) return
    ;(async () => {
      const [order, activePen, hist] = await Promise.all([
        getUserLatestOrder(selectedUser.id),
        getActivePenalties(selectedUser.id),
        listPenalties(selectedUser.id, { page: 1, pageSize: 10, filter: 'all' })
      ])
      setLatestOrder(order as any)
      setPenalties(activePen as any)
      const h:any = hist
      setHistory(h.rows)
      setHistoryPage(h.page)
      setHistoryPages(h.pages)
    })()
  }, [selectedUser])

  const reloadHistory = async (page = 1, filter = historyFilter) => {
    if (!selectedUser) return
    const hist:any = await listPenalties(selectedUser.id, { page, pageSize: 10, filter })
    setHistory(hist.rows)
    setHistoryPage(hist.page)
    setHistoryPages(hist.pages)
  }

  const submit = () => {
  if (!reason.trim()) { toast.error('La razón es obligatoria'); return }
  const data = { userId: selectedUser?.id, reason: reason.trim(), mode, days: mode === 'DAYS' ? days : undefined }
    const parsed = PenaltySchema.safeParse(data)
    if (!parsed.success) {
      parsed.error.issues.forEach(i => toast.error(i.message))
      return
    }
    startTransition(async () => {
      const res = await createPenalty(parsed.data)
      if ((res as any)?.errors) {
        ;(res as any).errors.forEach((e: any) => toast.error(e.message))
        return
      }
      toast.success('Penalización creada')
      setReason('')
      setDays(1)
      // refresh active penalties
      const activePen = await getActivePenalties(selectedUser!.id)
      setPenalties(activePen as any)
      reloadHistory(1, 'all')
    })
  }

  return (
    <div className="p-6 space-y-8">
      <h1 className="text-xl font-semibold text-slate-700">Penalizaciones</h1>
      <section className="bg-white rounded-md shadow-sm p-5 space-y-4 border border-slate-200/70">
        <div>
          <label className="text-sm font-medium text-slate-600">Buscar usuario</label>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Nombre, correo o matrícula"
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          {loadingSearch && <p className="text-xs text-slate-400 mt-1">Buscando...</p>}
          {results.length > 0 && (
            <ul className="mt-2 border rounded-md max-h-56 overflow-y-auto divide-y">
              {results.map(u => (
                <li key={u.id}>
                  <button
                    onClick={() => { setSelectedUser(u); setResults([]); setQuery(`${u.firstName} ${u.lastName}`) }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-amber-50 ${selectedUser?.id===u.id? 'bg-amber-100':''}`}
                  >
                    <span className="font-medium">{u.firstName} {u.lastName}</span>
                    <span className="block text-xs text-slate-500">{u.email} · {u.identifier}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {selectedUser && (
        <section className="grid md:grid-cols-2 gap-6 items-start">
          <div className="space-y-6">
            <div className="bg-white rounded-md shadow-sm p-5 border border-slate-200/70">
              <h2 className="font-medium text-slate-700 text-sm mb-4">Nuevo castigo</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-500">Usuario</label>
                  <p className="text-sm font-semibold text-slate-700">{selectedUser.firstName} {selectedUser.lastName}</p>
                  <p className="text-xs text-slate-500">{selectedUser.email}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">Razón</label>
                  <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3} placeholder="Describe la razón" className="w-full text-sm border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500" />
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <input type="radio" name="mode" value="DAYS" checked={mode==='DAYS'} onChange={()=>setMode('DAYS')} />
                    <span className="text-sm">Días</span>
                    {mode==='DAYS' && (
                      <select value={days} onChange={e => setDays(Number(e.target.value))} className="border rounded px-2 py-1 text-sm">
                        {Array.from({length:7}).map((_,i)=>(<option key={i+1} value={i+1}>{i+1}</option>))}
                      </select>
                    )}
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="mode" value="UNLIMITED" checked={mode==='UNLIMITED'} onChange={()=>setMode('UNLIMITED')} />
                    <span>Ilimitado</span>
                  </label>
                </div>
                <button
                  disabled={isPending}
                  onClick={submit}
                  className="inline-flex items-center justify-center gap-2 text-sm font-medium rounded-md bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPending ? 'Guardando...' : 'Aplicar penalización'}
                </button>
              </div>
            </div>
            <div className="bg-white rounded-md shadow-sm p-5 border border-slate-200/70">
              <h2 className="font-medium text-slate-700 text-sm mb-4">Penalizaciones activas</h2>
              {penalties.length === 0 && <p className="text-xs text-slate-500">Sin penalizaciones activas</p>}
              <ul className="space-y-3">
                {penalties.map(p => {
                  const exp = p.unlimited ? 'Ilimitada' : (p.expiresAt ? new Date(p.expiresAt).toLocaleDateString() : '-')
                  return (
                    <li key={p.id} className="border rounded-md p-3 text-xs space-y-1 bg-amber-50/30">
                      <p className="font-medium text-slate-700 line-clamp-2">{p.reason}</p>
                      <p className="text-slate-500">{p.unlimited ? 'Ilimitada' : `${p.durationDays} día(s)`} · Expira: {exp}</p>
                      <p className="text-slate-400">{new Date(p.createdAt).toLocaleString()}</p>
                      <button onClick={async ()=>{ await revokePenalty(p.id); toast.success('Penalización revocada'); const activePen = await getActivePenalties(selectedUser!.id); setPenalties(activePen as any); reloadHistory(historyPage, historyFilter) }} className="mt-1 inline-flex items-center text-[10px] px-2 py-1 rounded bg-rose-100 text-rose-700 hover:bg-rose-200">Levantar</button>
                    </li>
                  )
                })}
              </ul>
            </div>
            <div className="bg-white rounded-md shadow-sm p-5 border border-slate-200/70">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-medium text-slate-700 text-sm">Historial</h2>
                <select value={historyFilter} onChange={e=>{ const f = e.target.value as any; setHistoryFilter(f); reloadHistory(1, f) }} className="text-xs border rounded px-2 py-1">
                  <option value="all">Todos</option>
                  <option value="active">Activos</option>
                  <option value="expired">Expirados</option>
                </select>
              </div>
              {history.length === 0 && <p className="text-xs text-slate-500">Sin registros</p>}
              <ul className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {history.map(h => {
                  const isActive = h.unlimited || (h.expiresAt && new Date(h.expiresAt) > new Date())
                  const status = h.revokedAt ? 'Revocada' : isActive ? 'Activa' : 'Expirada'
                  return (
                    <li key={h.id} className="border rounded p-2 text-[11px] bg-white">
                      <p className="font-medium text-slate-700 truncate" title={h.reason}>{h.reason}</p>
                      <p className="text-slate-500">{status} · {h.unlimited ? 'Ilimitada' : `${h.durationDays}d`} · Creada {new Date(h.createdAt).toLocaleDateString()}</p>
                      {h.expiresAt && <p className="text-slate-400">Expira: {new Date(h.expiresAt).toLocaleDateString()}</p>}
                      {h.revokedAt && <p className="text-rose-500">Revocada: {new Date(h.revokedAt).toLocaleDateString()}</p>}
                    </li>
                  )
                })}
              </ul>
              {historyPages > 1 && (
                <div className="flex justify-center gap-2 mt-3">
                  <button disabled={historyPage===1} onClick={()=>{ const p = historyPage-1; setHistoryPage(p); reloadHistory(p) }} className="text-xs px-2 py-1 border rounded disabled:opacity-40">Prev</button>
                  <span className="text-[11px] text-slate-600">{historyPage}/{historyPages}</span>
                  <button disabled={historyPage===historyPages} onClick={()=>{ const p = historyPage+1; setHistoryPage(p); reloadHistory(p) }} className="text-xs px-2 py-1 border rounded disabled:opacity-40">Next</button>
                </div>
              )}
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-white rounded-md shadow-sm p-5 border border-slate-200/70">
              <h2 className="font-medium text-slate-700 text-sm mb-4">Último préstamo</h2>
              {!latestOrder && <p className="text-xs text-slate-500">Sin préstamos previos</p>}
              {latestOrder && (
                <div className="text-xs space-y-2">
                  <p className="text-slate-600">ID: {latestOrder.id}</p>
                  <p className="text-slate-500">Estado: {latestOrder.status}</p>
                  <p className="text-slate-400">Creado: {new Date(latestOrder.createdAt).toLocaleString()}</p>
                  <div className="mt-2 border-t pt-2 space-y-1">
                    {latestOrder.orderProducts.map(op => (
                      <div key={op.id} className="flex justify-between">
                        <span>{op.product.name}</span>
                        <span className="font-medium">x{op.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="bg-white rounded-md shadow-sm p-5 border border-slate-200/70">
              <h2 className="font-medium text-slate-700 text-sm mb-4">Resumen</h2>
              <ul className="text-xs space-y-1 text-slate-600">
                <li><strong>Modo:</strong> {mode === 'UNLIMITED' ? 'Ilimitado' : `${days} día(s)`}</li>
                <li><strong>Razón:</strong> {reason || '—'}</li>
                {mode === 'DAYS' && <li><strong>Expiraría:</strong> {new Date(Date.now() + days*24*60*60*1000).toLocaleDateString()}</li>}
              </ul>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
