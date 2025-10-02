"use client"

import React, { useEffect, useMemo, useState } from 'react'
import ProductCard from './ProductCard'
import useSWR from 'swr'

export default function ProductsGridClient({ products }: { products: any[] }) {
  const ids = useMemo(() => products.map(p => p.id).join(','), [products])
  const { data } = useSWR<{ stocks: Record<number, number> }>(ids ? `/api/products/stock?ids=${ids}` : null, (u) => fetch(u).then(r => r.json()), { refreshInterval: 5000 })
  const stocks = data?.stocks ?? {}

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 items-start">
      {products.map(p => (
        <ProductCard key={p.id} product={p} externalStock={stocks[p.id]} />
      ))}
    </div>
  )
}
