import { prisma } from "@/src/lib/prisma"
import CategoryFilterClient from './CategoryFilterClient'

const getCategories = async () => {
    return await prisma.category.findMany({ orderBy: { name: 'asc' } })
}

const OrderSidebar = async () => {
        const categories = await getCategories()
        const safeCategories = categories.map(({ id, name, slug, image }) => ({ id, name, slug, image }))

        return (
        <aside id="order-sidebar" className="md:w-72 md:h-screen lg:h-screen bg-white overflow-y-auto border-r shadow-sm">
            <div className="sticky top-0 z-10 bg-white border-b">
                <h3 className="text-center text-lg md:text-2xl font-semibold bg-gradient-to-r from-amber-500 to-amber-400 text-white py-3">
                    Categorías
                </h3>
            </div>

            {/* Client-side searchable, animated list */}
            <CategoryFilterClient categories={safeCategories} />
        </aside>
    )
}

export default OrderSidebar