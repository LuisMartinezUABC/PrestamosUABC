import { ProductsWithCategory } from '@/app/admin/products/page'
import Link from 'next/link'
import ProductActions from './ProductActions'
import React from 'react'

interface ProductTableProps {
    // products: ({
    //     category: Category;
    // } & Product)[]
    products: ProductsWithCategory
}

const ProductTable = ({ products }: ProductTableProps) => {
    const statusLabels: Record<string, string> = {
        AVAILABLE: 'Disponible',
        OUT_OF_STOCK: 'Agotado',
        MAINTENANCE: 'Mantenimiento',
        OUT_OF_SERVICE: 'Fuera de servicio'
    }
    const statusStyles: Record<string, string> = {
        AVAILABLE: 'bg-green-100 text-green-800 ring-green-600/20',
        OUT_OF_STOCK: 'bg-gray-100 text-gray-800 ring-gray-600/20',
        MAINTENANCE: 'bg-amber-100 text-amber-800 ring-amber-600/20',
        OUT_OF_SERVICE: 'bg-red-100 text-red-800 ring-red-600/20'
    }
    return (
        <div className="bg-white border rounded-md shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                    <thead className="bg-slate-50 border-b">
                        <tr>
                            <th scope="col" className="py-3.5 pl-6 pr-3 text-left font-semibold text-slate-700">Producto</th>
                            <th scope="col" className="px-4 py-3.5 text-left font-semibold text-slate-700">Stock</th>
                            <th scope="col" className="px-4 py-3.5 text-left font-semibold text-slate-700">Estado</th>
                            <th scope="col" className="px-4 py-3.5 text-left font-semibold text-slate-700">Categoría</th>
                            <th scope="col" className="py-3.5 pl-3 pr-6 text-right font-semibold text-slate-700">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {products.map(product => (
                            <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                                <td className="pl-6 pr-3 py-4 font-medium text-slate-900">{product.name}</td>
                                <td className="px-4 py-4 text-slate-600">{product.stock}</td>
                                <td className="px-4 py-4">
                                    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[product.status] ?? 'bg-slate-100 text-slate-800 ring-slate-600/20'}`}>{statusLabels[product.status] ?? product.status}</span>
                                </td>
                                <td className="px-4 py-4 text-slate-600">{product.category.name}</td>
                                <td className="px-6 py-4 text-right">
                                    <ProductActions id={product.id} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default ProductTable