'use server'

import { prisma } from "@/src/lib/prisma"
import { ProductSchema } from "@/src/schema"
import { revalidatePath } from "next/cache"

export const deleteProduct = async (id: number) => {
    await prisma.product.delete({ where: { id } })
    revalidatePath('/admin/products')
}

export const updateProduct = async (data: unknown, id: string) => {

    const result = ProductSchema.safeParse(data)
    if (!result.success) {
        return {
            errors: result.error.issues
        }
    }
    const productId = Number(id)
    const current = await prisma.product.findUnique({ where: { id: productId } })
    if (!current) {
        return { errors: [{ message: 'Producto no encontrado' }] }
    }

    const incoming = result.data

    // Si el estatus no cambia, actualiza normalmente
    if (incoming.status === (current.status as any)) {
        await prisma.product.update({
            where: { id: productId },
            data: incoming
        })
        revalidatePath('/admin/products')
        return
    }

    // El estatus cambia: interpretamos "stock" como cantidad a mover al nuevo estatus
    const movedQty = incoming.stock
    if (movedQty < 1) {
        return { errors: [{ message: 'Debes mover al menos 1 unidad.' }] }
    }
    if (movedQty > current.stock) {
        return { errors: [{ message: `No puedes mover más de ${current.stock} unidades disponibles.` }] }
    }

    // Si mueve todo el stock
    if (movedQty === current.stock) {
        // Caso especial: si el destino es AVAILABLE, intenta mergear al AVAILABLE existente
        if ((incoming.status as any) === 'AVAILABLE') {
            const existingAvailable = await prisma.product.findFirst({
                where: {
                    id: { not: productId },
                    name: incoming.name,
                    categoryId: incoming.categoryId,
                    status: 'AVAILABLE'
                }
            })
            if (existingAvailable) {
                await prisma.$transaction(async (tx) => {
                    await tx.product.update({
                        where: { id: existingAvailable.id },
                        data: { stock: { increment: movedQty } }
                    })
                    await tx.product.delete({ where: { id: productId } })
                })
                revalidatePath('/admin/products')
                return
            }
        }
        // Si no hay merge, actualiza el producto en sitio
        await prisma.product.update({
            where: { id: productId },
            data: {
                // Aplica todos los cambios entrantes, incluido el nuevo estatus
                ...incoming
            }
        })
        revalidatePath('/admin/products')
        return
    }

    // Movimiento parcial: divide el stock entre el producto original (mantiene estatus actual)
    // y un nuevo producto (o mergea si se trata de AVAILABLE existente).
    const remaining = current.stock - movedQty

    await prisma.$transaction(async (tx) => {
        // 1) Actualiza el producto original: conserva estatus anterior, ajusta stock y aplica demás cambios (excepto status)
        await tx.product.update({
            where: { id: productId },
            data: {
                name: incoming.name,
                code: incoming.code ?? current.code, // conserva el code entrante (puede ser undefined)
                description: incoming.description,
                image: incoming.image,
                categoryId: incoming.categoryId,
                stock: remaining,
                status: current.status // mantiene el estatus original
            }
        })

        // 2) Crea o mergea el producto destino con el nuevo estatus
        const targetStatus = incoming.status as any

        // Regla especial: si el destino es AVAILABLE, intenta regresar unidades al producto AVAILABLE existente
        if (targetStatus === 'AVAILABLE') {
            const existingAvailable = await tx.product.findFirst({
                where: {
                    id: { not: productId },
                    name: incoming.name,
                    categoryId: incoming.categoryId,
                    status: 'AVAILABLE'
                }
            })
            if (existingAvailable) {
                await tx.product.update({
                    where: { id: existingAvailable.id },
                    data: { stock: { increment: movedQty } }
                })
                return
            }
        }

        // Si no hay merge (o no es AVAILABLE), crea un nuevo producto con mismas características
        // Evita colisión de código único: si había code, lo omitimos en el nuevo duplicado
        await tx.product.create({
            data: {
                name: incoming.name,
                code: incoming.code ? undefined : undefined, // forzar omitir code en duplicado
                description: incoming.description,
                image: incoming.image,
                categoryId: incoming.categoryId,
                stock: movedQty,
                status: targetStatus
            }
        })
    })

    revalidatePath('/admin/products')
}