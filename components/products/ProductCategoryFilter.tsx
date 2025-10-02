'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'

type Category = { id: number; name: string }

interface Props {
  categories: Category[]
}

const ProductCategoryFilter = ({ categories }: Props) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const selected = searchParams.get('category') ?? ''

  const onChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    const params = new URLSearchParams(searchParams.toString())
    if (!val) params.delete('category')
    else params.set('category', val)
    // reset page to 1 on filter change
    params.delete('page')
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname)
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="category-filter" className="text-xs font-medium text-slate-600">Categoría</label>
      <select
        id="category-filter"
        value={selected}
        onChange={onChange}
        className="block rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
      >
        <option value="">Todas</option>
        {categories.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
    </div>
  )
}

export default ProductCategoryFilter
