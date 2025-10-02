'use client'
import { updateProduct } from "@/actions/update-product-actions"
import { ProductSchema } from "@/src/schema"
import { useParams, useRouter } from "next/navigation"
import { toast } from "react-toastify"
import { Button } from '@/components/ui/Button'
import type { Product } from '@prisma/client'

const EditProductForm = ({ children, product }: { children: React.ReactNode, product?: Product }) => {

    const router = useRouter()
    const params = useParams()
    const id = Array.isArray(params.id) ? params.id[0] : params.id!;
    const handleSubmit = async (formData: FormData) => {
        const data = {
            name: formData.get('name'),
            code: formData.get('code') || undefined,
            description: formData.get('description'),
            stock: formData.get('stock'),
            status: formData.get('status'),
            categoryId: formData.get('categoryId'),
            image: formData.get('image') || undefined
        }

        const result = ProductSchema.safeParse(data)
        if (!result.success) {
            result.error.issues.forEach(issue => {
                toast.error(issue.message)
            })
            return;
        }

        const response = await updateProduct(result.data, id)
        if (response?.errors) {
            response.errors.forEach(error => {
                toast.error(error.message)
            })
            return;
        }
        toast.success('Producto actualizado correctamente')
        router.push('/admin/products')
    }
    return (
        <div className="mt-8 max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white rounded-md shadow p-6">
                    <form action={handleSubmit} className="space-y-6">

                        {/* Permite renderizar componente de servidor o de cliente */}
                        {children}

                        <div className="flex gap-3 mt-4">
                            <Button type="button" variant="secondary" size="md" onClick={() => router.push('/admin/products')}>Cancelar</Button>
                            <Button type="submit" className="ml-auto">Guardar cambios</Button>
                        </div>
                    </form>
                </div>

                <aside className="hidden lg:block">
                    <div className="bg-white rounded-md shadow p-4">
                        {product?.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={product.image} alt={product.name} className="w-full h-48 object-cover rounded" />
                        ) : (
                            <div className="w-full h-48 bg-slate-100 rounded flex items-center justify-center text-slate-400">No hay imagen</div>
                        )}

                        <div className="mt-4">
                            <h3 className="text-sm font-semibold text-slate-700">{product?.name}</h3>
                            <p className="text-xs text-slate-500 mt-1">Código: {product?.code ?? '—'}</p>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    )
}

export default EditProductForm;