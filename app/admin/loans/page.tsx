'use client'

import useSWR from 'swr'
import { useState, useMemo } from 'react'
import LoanCard from '@/components/order/LoanCard'
import Heading from '@/components/ui/Heading'
import { OrderWithProducts } from '@/src/types'
import { StatusOrder } from '@prisma/client'

const LoansPage = () => {
  const url = '/admin/loans/api'
  const fetcher = () => fetch(url).then(res => res.json())
  const { data, error, isLoading } = useSWR<OrderWithProducts[]>(url, fetcher, {
    refreshInterval: 600000,
    revalidateOnFocus: false
  })

  const [searchName, setSearchName] = useState('')
  const [searchIdentifier, setSearchIdentifier] = useState('')
  const [statusFilters, setStatusFilters] = useState<StatusOrder[]>([StatusOrder.READY, StatusOrder.BORROWED, StatusOrder.LATE])

  const toggleStatus = (s: StatusOrder) => {
    setStatusFilters(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
  }

  const filtered = useMemo(() => {
    if (!data) return []
    const nameQ = searchName.trim().toLowerCase()
    const idQ = searchIdentifier.trim().toLowerCase()
    return data.filter(order => {
      const nameMatch = !nameQ || order.name.toLowerCase().includes(nameQ)
      const identifier = order.user?.identifier || ''
      const idMatch = !idQ || identifier.toLowerCase().includes(idQ)
      const statusMatch = statusFilters.includes(order.status as StatusOrder)
      return nameMatch && idMatch && statusMatch
    })
  }, [data, searchName, searchIdentifier, statusFilters])

  if (isLoading) return <p>Cargando...</p>
  if (error) return <p>Hubo un error</p>

  return (
    <>
      <div className="flex items-start justify-between gap-8 mb-6">
        <Heading>Préstamos</Heading>
        <div className='flex flex-col gap-5 items-end min-w-[420px]'>
          <div className='bg-white/70 backdrop-blur px-5 py-4 rounded-lg shadow-fim border border-fim-green/30 w-full'>
            <p className='text-[11px] font-semibold tracking-wide text-fim-green mb-2 text-right uppercase'>Estatus</p>
            <div className='flex flex-wrap gap-2 justify-end'>
              {[
                { key: StatusOrder.READY, label: 'LISTO' },
                { key: StatusOrder.BORROWED, label: 'EN PRESTAMO' },
                { key: StatusOrder.LATE, label: 'ATRASADO' }
              ].map(s => {
                const active = statusFilters.includes(s.key)
                return (
                  <button
                    key={s.key}
                    onClick={() => toggleStatus(s.key)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors duration-150 shadow-sm
                      ${active
                        ? 'bg-green-700 border-green-700 text-white hover:bg-green-900'
                        : 'bg-white border-green-700 text-green-700 hover:bg-green-100'}
                    `}
                    type='button'
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>
          </div>
          <div className='bg-white/70 backdrop-blur px-5 py-4 rounded-lg shadow-fim border border-fim-green/30 w-full space-y-4'>
            {/*<div className='flex flex-col'>
              <label className='text-xs font-medium text-fim-green text-right mb-1'>Buscar por nombre</label>
              <input
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder='Nombre del préstamo'
                className='border-fim-green/40 focus:border-fim-green focus:ring-0 border rounded px-2 py-1 text-sm bg-white'
              />
            </div>*/}
            <div className='flex flex-col'>
              <label className='text-xs font-medium text-fim-green text-right mb-1'>Buscar por ID</label>
              <input
                value={searchIdentifier}
                onChange={(e) => setSearchIdentifier(e.target.value)}
                placeholder='Matrícula / Num empleado'
                className='border-fim-green/40 focus:border-fim-green focus:ring-0 border rounded-lg px-2 py-1 text-sm bg-white'
              />
            </div>
          </div>
        </div>
      </div>
      <div className='text-[11px] text-fim-green/80 text-right'>
              {filtered.length} / {data?.length || 0} resultados
            </div>
      {filtered.length ? (
        <div className="flex flex-wrap gap-6 items-start">
          {filtered.map((order) => (
            <div key={order.id} className='shadow-fim bg-white rounded-lg border border-fim-green/20 hover:border-fim-green/40 transition'>
              <LoanCard order={order} />
            </div>
          ))}
        </div>
      ) : (
        <p className='text-center text-fim-green font-medium'>No hay préstamos</p>
      )}
    </>
  )
}

export default LoansPage
