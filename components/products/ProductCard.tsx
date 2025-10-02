"use client"
import Image from 'next/image'
import { Product } from '@prisma/client'
import { getImagePath } from '@/src/utils'
import AddToOrderButton from '../order/Button'
import useSWR from 'swr'
import { useEffect, useState } from 'react'

interface ProductCardProps { product: Product; externalStock?: number }

export default function ProductCard({ product, externalStock }: ProductCardProps) {
    // If a parent provided an externalStock map, use that and avoid per-card requests.
    const useExternal = typeof externalStock === 'number'
    const [displayStock, setDisplayStock] = useState<number>(useExternal ? externalStock! : product.stock)

    // Always call SWR and hooks in a stable order. When an external stock
    // is provided we pass `null` as the key so SWR is disabled for this
    // component instance (it won't call the fetcher).
    const swrKey = useExternal ? null : `/api/products/stock?ids=${product.id}`
    const { data } = useSWR<{ stocks: Record<number, number> }>(swrKey, (u: string | null) => fetch(u!).then(r => r.json()), {
        refreshInterval: 5000,
        revalidateOnFocus: true,
        fallbackData: { stocks: { [product.id]: product.stock } }
    })

    const effectiveStock = useExternal ? externalStock! : (data?.stocks[product.id] ?? product.stock)

    // Single effect to keep displayStock in sync with the effective stock
    useEffect(() => { setDisplayStock(effectiveStock) }, [effectiveStock])

    const imagePath = getImagePath(product.image)
    const inStock = displayStock > 0
    const summary = product.description ? (product.description.length > 100 ? product.description.slice(0, 100).trim() + '…' : product.description) : ''

    return (
        <article className="mx-auto h-full">
            <div className="group rounded-xl bg-white ring-1 ring-gray-200 shadow-sm hover:shadow-md hover:ring-amber-300 focus-within:outline-none focus-within:ring-2 focus-within:ring-amber-500 transition duration-150 p-4 flex flex-col min-h-[18rem] md:h-80">
                <div className="relative mx-auto h-20 w-20 md:h-24 md:w-24">
                    <Image
                        fill
                        sizes="(max-width: 640px) 80px, 96px"
                        src={imagePath}
                        alt={product.name}
                        className="object-contain transition-transform duration-150 group-hover:scale-105"
                    />
                </div>

                <div className="mt-3 text-center">
                    <p className="text-sm font-semibold text-gray-900 capitalize truncate">{product.name}</p>
                    {summary ? (
                        <p title={product.description ?? ''} className="mt-1 text-xs text-slate-600" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{summary}</p>
                    ) : null}
                </div>

                <div className="flex-1" />

                <div className="mt-3 flex items-center gap-3 justify-between flex-wrap">
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${inStock ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {inStock ? `Disponible (${displayStock})` : 'Agotado'}
                    </span>

                    <div className="flex-none mt-2 sm:mt-0">
                        <div className="w-full sm:w-auto">
                            <AddToOrderButton product={{ ...product, stock: displayStock }} />
                        </div>
                    </div>
                </div>
            </div>
        </article>
    )
}