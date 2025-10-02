import { prisma } from "@/src/lib/prisma"
import ImageUpload from "./ImageUpload"
import { Product, StatusOptions } from "@prisma/client"

const getCategories = async () => {
    return await prisma.category.findMany()
}


interface ProductFormProps {
    product?: Product
}

const ProductForm = async ({ product }: ProductFormProps) => {

    const categories = await getCategories()

    return (
        <>
            <div className="space-y-3">
                <label className="text-sm font-medium text-slate-700" htmlFor="name">Nombre</label>
                <input
                    id="name"
                    type="text"
                    name="name"
                    className="block w-full p-3 rounded-md border border-slate-200 bg-white"
                    placeholder="Nombre del producto"
                    defaultValue={product?.name}
                    required
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                    <label className="text-sm font-medium text-slate-700">Código (opcional)</label>
                    <input id="code" name="code" type="text" className="block w-full p-3 rounded-md border border-slate-200 bg-white" placeholder="Código o SKU" defaultValue={product?.code ?? ''} />
                </div>

                <div className="space-y-3">
                    <label className="text-sm font-medium text-slate-700">Stock</label>
                    <input id="stock" name="stock" type="number" min={0} className="block w-full p-3 rounded-md border border-slate-200 bg-white" placeholder="Cantidad en inventario" defaultValue={product?.stock ?? 1} />
                </div>
            </div>

            <div className="space-y-3">
                <label className="text-sm font-medium text-slate-700">Descripción</label>
                <textarea id="description" name="description" className="block w-full p-3 rounded-md border border-slate-200 bg-white min-h-28" placeholder="Describe el producto" defaultValue={product?.description ?? ''} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                    <label className="text-sm font-medium text-slate-700">Estado</label>
                    <select id="status" name="status" className="block w-full p-3 rounded-md border border-slate-200 bg-white" defaultValue={product?.status ?? ("AVAILABLE" as StatusOptions)}>
                        <option value="AVAILABLE">Disponible</option>
                        <option value="OUT_OF_STOCK">Agotado</option>
                        <option value="MAINTENANCE">Mantenimiento</option>
                        <option value="OUT_OF_SERVICE">Fuera de servicio</option>
                    </select>
                </div>

                <div className="space-y-3">
                    <label className="text-sm font-medium text-slate-700">Categoría</label>
                    <select className="block w-full p-3 rounded-md border border-slate-200 bg-white" id="categoryId" name="categoryId" defaultValue={product?.categoryId?.toString()}> 
                        <option value="">-- Seleccione --</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>{category.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="mt-3">
                <ImageUpload image={product?.image ?? undefined} />
            </div>

        </>
    )
}

export default ProductForm