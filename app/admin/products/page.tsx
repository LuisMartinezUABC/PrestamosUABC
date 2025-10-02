import ProductPagination from "@/components/products/ProductPagination"
import ProductSearch from "@/components/products/ProductSearch"
import ProductTable from "@/components/products/ProductTable"
import Heading from "@/components/ui/Heading"
import { prisma } from "@/src/lib/prisma"
import Link from "next/link"
import { redirect } from 'next/navigation'
import ProductCategoryFilter from "@/components/products/ProductCategoryFilter"
import ProductStatusFilter from "@/components/products/ProductStatusFilter"



const productCount = async (categoryId?: number, status?: string, search?: string) => {
    return await prisma.product.count({
        where: {
            ...(categoryId ? { categoryId } : {}),
            ...(status ? { status: status as any } : {}),
            ...(search ? { name: { contains: search, mode: 'insensitive' } } : {})
        }
    })
}

const getProducts = async (page: number, pageSize: number, categoryId?: number, status?: string, search?: string) => {
    const skip = (page - 1) * pageSize
    const products = await prisma.product.findMany({
        take: pageSize,
        skip,
        where: {
            ...(categoryId ? { categoryId } : {}),
            ...(status ? { status: status as any } : {}),
            ...(search ? { name: { contains: search, mode: 'insensitive' } } : {})
        },
        include: {
            category: true
        }
    })
    return products
}

export type ProductsWithCategory = Awaited<ReturnType<typeof getProducts>>

const ProductsPage = async ({ searchParams }: { searchParams: Promise<{ page?: string, category?: string, status?: string, search?: string }> }) => {
    const { page, category, status, search } = await searchParams
    const pageIn = page ? Number(page) || 1 : 1
    const categoryId = category ? Number(category) : undefined
    if (pageIn < 0) redirect('/admin/products')
    const pageSize = 10
    const searchTerm = (search?.trim() || '') || undefined
    const productsData = getProducts(pageIn, pageSize, categoryId, status, searchTerm)
    const totalProductsData = productCount(categoryId, status, searchTerm)
    const categoriesData = prisma.category.findMany({ select: { id: true, name: true } })
    const [products, totalProducts, categories] = await Promise.all([productsData, totalProductsData, categoriesData])

    const totalPages = Math.ceil(totalProducts / pageSize)

    // If there are zero products, show an empty state instead of redirecting
    if (totalProducts === 0) {
        return (
            <div>
                <div className="flex items-start justify-between gap-6 flex-col md:flex-row">
                    <div>
                        <Heading>Administrar productos</Heading>
                        <p className="text-sm text-slate-500 mt-1 max-w-xl">Gestiona el inventario, estado y categoría de cada producto. Usa los filtros para refinar la vista.</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto md:items-center md:justify-end">
                        <ProductCategoryFilter categories={categories} />
                        <ProductStatusFilter />
                        <ProductSearch />
                        <Link
                            href="/admin/products/new"
                            className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-md shadow-sm transition">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                            Agregar
                        </Link>
                    </div>
                </div>
                <div className="mt-10 bg-white border border-dashed rounded-lg p-12 text-center">
                    <h3 className="text-lg font-medium text-slate-800">No hay productos registrados</h3>
                    <p className="text-sm text-slate-500 mt-2">Comienza agregando el primer producto al catálogo.</p>
                    <div className="mt-6">
                        <Link href="/admin/products/new" className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-5 py-2 rounded-md">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                            Crear producto
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    if (pageIn > totalPages) redirect('/admin/products')

    return (
        <div>
            <div className="flex items-start justify-between gap-6 flex-col md:flex-row">
                <div>
                    <Heading>Administrar productos</Heading>
                    <p className="text-sm text-slate-500 mt-1 max-w-xl">Visualiza y administra el catálogo. Usa filtros combinados para encontrar rápidamente productos.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto md:items-center md:justify-end">
                    <ProductCategoryFilter categories={categories} />
                    <ProductStatusFilter />
                    <ProductSearch />
                    <Link
                        href="/admin/products/new"
                        className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold px-4 py-2 rounded-md shadow-sm transition">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                        Agregar
                    </Link>
                </div>
            </div>

            <div className="mt-8">
                <ProductTable products={products} />
            </div>

            <ProductPagination page={pageIn} totalPages={totalPages} />
        </div>
    )
}

export default ProductsPage 