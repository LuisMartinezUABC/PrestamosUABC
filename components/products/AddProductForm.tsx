'use client'

import { createProduct } from "@/actions/create-product-action"
import { ProductSchema } from "@/src/schema"
import { useRouter } from "next/navigation"
import { toast } from "react-toastify"
import { Button } from '@/components/ui/Button'

const AddProductForm = ({ children }: { children: React.ReactNode }) => {

    const router = useRouter()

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

        const response = await createProduct(result.data)
        if (response?.errors) {
            response.errors.forEach(error => {
                toast.error(error.message)
            })
            return;
        }
    toast.success('Producto creado')
        router.push('/admin/products')
    }
    return (
        <div className="mt-8 max-w-6xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white rounded-md shadow p-6">
                    <form action={handleSubmit} className="space-y-6">
                        {children}

                        <div className="flex gap-3 mt-4">
                            <Button type="button" variant="secondary" size="md" className="">Cancelar</Button>
                            <Button type="submit" className="ml-auto">Crear producto</Button>
                        </div>
                    </form>
                </div>

                
            </div>
        </div>
    )
}

export default AddProductForm