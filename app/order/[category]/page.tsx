import Heading from "@/components/ui/Heading"
import { prisma } from "@/src/lib/prisma"
import Link from 'next/link'
import SortSelect from '@/components/products/SortSelect'
import ProductsGridClient from '@/components/products/ProductsGridClient'

const getProductsByCategory = async (category: string, sort: string | null = null) => {
    // Product model doesn't have createdAt in schema; use id desc as a proxy for "recent"
    const orderBy = sort === 'stock' ? { stock: 'desc' as const } : sort === 'recent' ? { id: 'desc' as const } : { name: 'asc' as const }
    return await prisma.product.findMany({
        where: {
            category: {
                slug: category
            },
            status: 'AVAILABLE'
        },
        orderBy
    })
}

const CategoryPage = async ({ params, searchParams }: { params: { category: string }, searchParams?: { sort?: string } }) => {
    const { category } = params
    const sort = searchParams?.sort ?? null
    const products = await getProductsByCategory(category, sort)
    const categoryLabel = category.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <Heading>{categoryLabel}</Heading>
                    <p className="text-sm text-slate-600 mt-1">Explora esta categoría y selecciona los artículos que necesites.</p>
                    <div className="mt-2 text-sm text-slate-500">Mostrando <span className="font-medium text-slate-900">{products.length}</span> productos</div>
                </div>

                <div className="flex items-center gap-3">
                    <label className="text-sm text-slate-500">Ordenar:</label>
                    {/* SortSelect is a client component that updates the URL search param */}
                    <SortSelect />
                </div>
            </div>

            <div className="mt-6">
                {products.length > 0 ? (
                    // ProductsGridClient will batch stock requests for all visible products
                    <div>
                        {/* @ts-ignore server -> client */}
                        <ProductsGridClient products={products} />
                    </div>
                ) : (
                    <div className="rounded-lg bg-white p-8 text-center shadow-sm">
                        <h3 className="text-lg font-semibold text-slate-900">No se encontraron productos</h3>
                        <p className="text-sm text-slate-500 mt-2">Lo sentimos — actualmente no hay artículos disponibles en esta categoría.</p>
                        <div className="mt-4">
                            <Link href="/order" className="inline-flex items-center px-4 py-2 bg-amber-500 text-white rounded hover:bg-amber-600">Ver otras categorías</Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default CategoryPage