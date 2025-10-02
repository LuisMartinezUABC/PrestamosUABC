"use client"

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import React from 'react'

export default function SortSelect() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const current = searchParams?.get('sort') ?? 'name'

  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value
    const params = new URLSearchParams(searchParams?.toString() ?? '')
    if (v === 'name') params.delete('sort')
    else params.set('sort', v)
    const qs = params.toString()
    router.push(`${pathname}${qs ? `?${qs}` : ''}`)
  }

  return (
    <select aria-label="Ordenar productos" className="p-2 border rounded bg-white" value={current} onChange={onChange}>
      <option value="name">Ascendente</option>
      <option value="recent">Descendente</option>      
    </select>
  )
}
