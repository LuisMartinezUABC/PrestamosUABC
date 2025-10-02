'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import useSWR from 'swr'
import Heading from '@/components/ui/Heading'
import { format } from 'date-fns'
import { es } from 'date-fns/locale/es'
import { formatOrderStatus } from '@/src/utils/status'

interface LogEntryItem { id: number; name: string; code: string | null; quantity: number }
interface LogEntry {
  id: number
  borrowerName: string
  userName?: string
  userIdentifier?: string
  status: string
  createdAt: string
  dueDate?: string | null
  returnedAt?: string | null
  orderReadyAt?: string | null
  total: number
  items: LogEntryItem[]
  returnedByName?: string
  returnedByIdentifier?: string
}

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function BitacoraPage() {
  const [identifier, setIdentifier] = useState('')
  const [name, setName] = useState('')
  const [debouncedIdentifier, setDebouncedIdentifier] = useState('')
  const [debouncedName, setDebouncedName] = useState('')

  // Debounce
  useEffect(() => {
    const h = setTimeout(() => setDebouncedIdentifier(identifier), 400)
    return () => clearTimeout(h)
  }, [identifier])
  useEffect(() => {
    const h = setTimeout(() => setDebouncedName(name), 400)
    return () => clearTimeout(h)
  }, [name])

  const qs = useMemo(() => {
    const p = new URLSearchParams()
    if (debouncedIdentifier) p.set('identifier', debouncedIdentifier)
    if (debouncedName) p.set('name', debouncedName)
    return p.toString()
  }, [debouncedIdentifier, debouncedName])

  const url = '/admin/bitacora/api' + (qs ? `?${qs}` : '')
  const { data, error, isLoading, mutate } = useSWR<LogEntry[]>(url, fetcher, { refreshInterval: 60000 })

  const formatDate = useCallback((d?: string | null) => {
    if (!d) return '-'
    try { return format(new Date(d), "dd MMM yyyy HH:mm", { locale: es }) } catch { return '-' }
  }, [])

  return (
    <div>
      <Heading>Bitácora de Préstamos</Heading>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col">
          <label className="text-xs font-medium text-slate-600 mb-1">Identificación</label>
          <input
            value={identifier}
            onChange={e => setIdentifier(e.target.value)}
            placeholder="Buscar por identificación"
            className="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs font-medium text-slate-600 mb-1">Nombre Usuario</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Buscar por nombre"
              className="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
        </div>
        <div className="flex items-end gap-2">
          <button onClick={() => { setIdentifier(''); setName(''); mutate() }} className="h-10 inline-flex items-center justify-center rounded-md border px-3 text-sm font-medium bg-white hover:bg-slate-50">Limpiar</button>
          <button onClick={() => mutate()} className="h-10 inline-flex items-center justify-center rounded-md bg-amber-500 text-white px-3 text-sm font-medium hover:bg-amber-600">Refrescar</button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg ring-1 ring-slate-200 shadow-sm bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-2 text-left font-semibold text-slate-700 whitespace-nowrap">#</th>
              <th className="px-3 py-2 text-left font-semibold text-slate-700 whitespace-nowrap">Usuario</th>
              <th className="px-3 py-2 text-left font-semibold text-slate-700 whitespace-nowrap">Identificación</th>
              <th className="px-3 py-2 text-left font-semibold text-slate-700 whitespace-nowrap">Atendió</th>
              <th className="px-3 py-2 text-left font-semibold text-slate-700 whitespace-nowrap">Estado</th>
              <th className="px-3 py-2 text-left font-semibold text-slate-700 whitespace-nowrap">Fecha movimiento</th>
              <th className="px-3 py-2 text-left font-semibold text-slate-700 whitespace-nowrap">Artículos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && (
              <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-500">Cargando...</td></tr>
            )}
            {error && (
              <tr><td colSpan={7} className="px-3 py-6 text-center text-rose-600">Error al cargar</td></tr>
            )}
            {data && !data.length && !isLoading && (
              <tr><td colSpan={7} className="px-3 py-6 text-center text-slate-500">Sin resultados</td></tr>
            )}
            {data?.map((row, idx) => (
              <tr key={row.id} className="hover:bg-amber-50/40 transition">
                <td className="px-3 py-2 align-top text-slate-500">{idx + 1}</td>
                <td className="px-3 py-2 align-top">
                  <div className="font-medium text-slate-900">{row.userName || '-'}</div>
                  <div className="text-[11px] text-slate-500">ID: {row.userIdentifier || '-'}</div>
                </td>
                <td className="px-3 py-2 align-top">{row.userIdentifier || '-'}</td>
                <td className="px-3 py-2 align-top text-xs">
                  {row.returnedByName ? (
                    <div>
                      <p className="font-medium text-slate-800">{row.returnedByName}</p>
                      {row.returnedByIdentifier && <p className="text-[10px] text-slate-500">{row.returnedByIdentifier}</p>}
                    </div>
                  ) : <span className="text-slate-400">-</span>}
                </td>
                <td className="px-3 py-2 align-top">
                  <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">{formatOrderStatus(row.status)}</span>
                </td>
                <td className="px-3 py-2 align-top text-xs">
                  { /* Fecha movimiento: prefer returnedAt, luego orderReadyAt, luego createdAt */ }
                  {row.returnedAt ? formatDate(row.returnedAt) : row.orderReadyAt ? formatDate(row.orderReadyAt) : formatDate(row.createdAt)}
                </td>
                <td className="px-3 py-2 align-top">
                  <ul className="space-y-1">
                    {row.items.map(it => (
                      <li key={it.id} className="flex items-center gap-2 text-xs text-slate-700">
                        <span className="font-medium">{it.name}</span>
                        <span className="text-slate-400">x{it.quantity}</span>
                        {it.code && <span className="text-[10px] bg-slate-100 rounded px-1">{it.code}</span>}
                      </li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
