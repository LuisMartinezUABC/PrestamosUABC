"use client"

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

interface Props {
  page: number
  totalPages: number
}

const ProductPagination = ({ page, totalPages }: Props) => {
  const params = useSearchParams()
  const base = '/admin/products'
  const buildHref = (p: number) => {
    const qp = new URLSearchParams()
    qp.set('page', String(p))
    const category = params.get('category')
    const status = params.get('status')
    const search = params.get('search')
    if (category) qp.set('category', category)
    if (status) qp.set('status', status)
    if (search) qp.set('search', search)
    const qs = qp.toString()
    return qs ? `${base}?${qs}` : base
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <nav className='flex justify-center py-10'>
      <div className='inline-flex items-center gap-1 bg-white border border-slate-200 rounded-md p-1 shadow-sm'>
        {page > 1 && (
          <Link
            href={buildHref(page - 1)}
            className='px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded'
            aria-label='Página anterior'
          >
            &laquo;
          </Link>
        )}
        {pages.map(p => (
          <Link
            key={p}
            href={buildHref(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`px-3 py-2 text-xs font-medium rounded transition-colors ${p === page ? 'bg-amber-500 text-white shadow hover:bg-amber-600' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
          >
            {p}
          </Link>
        ))}
        {page < totalPages && (
          <Link
            href={buildHref(page + 1)}
            className='px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded'
            aria-label='Página siguiente'
          >
            &raquo;
          </Link>
        )}
      </div>
    </nav>
  )
}

export default ProductPagination