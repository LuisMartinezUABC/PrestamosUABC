"use client"

import { useMemo, useState } from 'react'
import type { Category } from '@prisma/client'
import CategoryIcon from '../ui/CategoryIcon'

interface Props {
  categories: Category[]
}

export default function CategoryFilterClient({ categories }: Props) {
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return categories
    return categories.filter(c => c.name.toLowerCase().includes(s) || c.slug.toLowerCase().includes(s))
  }, [categories, q])

  return (
    <div className="px-3 py-4">
      <div className="mb-3">
        <label className="sr-only">Buscar categorías</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"/></svg>
          </span>
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Buscar categorías..."
            className="block w-full pl-10 pr-3 py-2 rounded-md border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>
      </div>

      <nav className="space-y-1">
        {filtered.map(category => (
          <div key={category.id} className="transform transition duration-200 ease-out hover:scale-105">
            <CategoryIcon category={category} />
          </div>
        ))}
      </nav>
    </div>
  )
}
