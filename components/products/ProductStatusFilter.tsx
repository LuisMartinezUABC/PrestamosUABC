'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

const STATUS = [
  { value: '', label: 'Todos' },
  { value: 'AVAILABLE', label: 'Disponible' },
  { value: 'OUT_OF_STOCK', label: 'Agotado' },
  { value: 'MAINTENANCE', label: 'Mantenimiento' },
  { value: 'OUT_OF_SERVICE', label: 'Fuera de servicio' },
]

const ProductStatusFilter = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const selected = searchParams.get('status') ?? ''

  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    const params = new URLSearchParams(searchParams.toString())
    if (!val) params.delete('status')
    else params.set('status', val)
    params.delete('page')
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname)
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="status-filter" className="text-xs font-medium text-slate-600">Estado</label>
      <select
        id="status-filter"
        value={selected}
        onChange={onChange}
        className="block rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
      >
        {STATUS.map(s => (
          <option key={s.value || 'all'} value={s.value}>{s.label}</option>
        ))}
      </select>
    </div>
  )
}

export default ProductStatusFilter
