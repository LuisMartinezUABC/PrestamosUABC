"use client"

import ApproverCard from './ApproverCard'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'

export default function ApprovalsList({ initial }: any) {
  const [users, setUsers] = useState(initial || [])
  const [qName, setQName] = useState('')
  const [qId, setQId] = useState('')

  useEffect(() => {
    setUsers(initial || [])
  }, [initial])

  const filtered = users.filter((u: any) => {
    const nameMatch = qName.trim() === '' || u.name.toLowerCase().includes(qName.toLowerCase())
    const idMatch = qId.trim() === '' || String(u.identifier || '').includes(qId)
    return nameMatch && idMatch
  })

  const refresh = async () => {
    const res = await fetch('/api/admin/pending')
    if (res.ok) setUsers(await res.json())
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div className="flex gap-3 items-center w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <span className='pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400'>
              <svg className='w-4 h-4' fill='none' stroke='currentColor' viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'><path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z'/></svg>
            </span>
            <input aria-label="Buscar por nombre" placeholder="Buscar por nombre" value={qName} onChange={e => setQName(e.target.value)} className="block w-full md:w-64 pl-10 pr-3 py-2 rounded-md border border-slate-200 bg-white text-sm" />
          </div>

          <div className="relative">
            <input aria-label="Buscar por identificador" placeholder="Identificador" value={qId} onChange={e => setQId(e.target.value.replace(/\D/g, ''))} className="pl-3 pr-3 py-2 rounded-md border border-slate-200 bg-white text-sm w-40" />
          </div>

          <Button variant="subtle" size="md" onClick={() => { setQName(''); setQId('') }}>Limpiar</Button>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-sm text-slate-600">Pendientes: <span className="font-medium text-slate-900">{filtered.length}</span></div>
          <Button onClick={refresh}>Refrescar</Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <p className="mb-2">No hay solicitudes pendientes que coincidan.</p>
          <p className="text-xs">Intenta quitar los filtros o presiona <strong>Refrescar</strong>.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((u: any) => <ApproverCard key={u.id} user={u} onChange={refresh} />)}
        </div>
      )}
    </div>
  )
}
