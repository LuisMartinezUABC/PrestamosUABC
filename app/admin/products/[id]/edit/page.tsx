import { prisma } from '@/src/lib/prisma'
import { notFound } from 'next/navigation'
import Heading from '@/components/ui/Heading'
import EditProductForm from '@/components/products/EditProductForm'
import ProductForm from '@/components/products/ProductForm'
import GoBackButton from '@/components/ui/GoBackButton'

const getProductById = async (id: number) => {
    const product = await prisma.product.findUnique({
        where: {
            id
        }
    })
    return product
}

const EditProduct = async ({ params }: { params: Promise<{ id: string }> }) => {
    const { id: idParam } = await params
    const id = Number(idParam)
    if (Number.isNaN(id)) {
        notFound()
    }
    const product = await getProductById(id)
    if (!product) {
        notFound()
    }

    return (
        <div>
            <Heading>Editar producto: {product.name}</Heading>
            <EditProductForm product={product}>
                <ProductForm product={product} />
            </EditProductForm>

        </div>
    )
}

export default EditProduct