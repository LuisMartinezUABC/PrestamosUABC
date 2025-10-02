"use client"

import { useMemo, useState } from 'react'
import Link from 'next/link'
import CategoryActions from '@/components/admin/CategoryActions'

type Category = {
  id: number
  name: string
  _count: { Products: number }
}

export default function CategoriesClient({ categories }: { categories: Category[] }) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return categories
    return categories.filter(c => c.name.toLowerCase().includes(q) || String(c.id).includes(q))
  }, [query, categories])

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex-1">
          <div className="flex items-center bg-white border rounded-md px-3 py-2 shadow-sm w-full sm:w-80">
            <svg className="w-4 h-4 text-slate-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"></path></svg>
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              aria-label="Buscar categorías"
              placeholder="Buscar categorías por nombre o id"
              className="w-full outline-none text-sm text-slate-600"
            />
          </div>
        </div>

        <div>
          <Link href="/admin/categories/new" className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 rounded-md font-semibold">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
            Agregar categoría
          </Link>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed p-8 text-center text-slate-600 bg-white">
          <h3 className="text-lg font-medium text-slate-900">No se encontraron categorías</h3>
          <p className="mt-2 text-sm">Ajusta tu búsqueda o crea una nueva categoría.</p>
          <div className="mt-4">
            <Link href="/admin/categories/new" className="inline-block bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-md">Crear categoría</Link>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-md shadow">
          <table className="min-w-full table-auto">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-semibold text-slate-700">Nombre</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700 hidden sm:table-cell">Descripción</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-700">Productos</th>
                <th className="px-4 py-3 text-sm font-semibold text-slate-700 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(category => (
                <tr key={category.id} className="border-t hover:bg-slate-50">
                  <td className="px-6 py-4 align-middle">
                    <div className="text-sm font-medium text-slate-900">{category.name}</div>                    
                  </td>
                  <td className="px-4 py-4 align-middle hidden sm:table-cell text-sm text-slate-500">{category.name} — categoría para productos relacionados</td>
                  <td className="px-4 py-4 align-middle">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-800 font-medium">{category._count.Products}</span>
                  </td>
                  <td className="px-4 py-4 align-middle text-right">
                    <CategoryActions id={category.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
