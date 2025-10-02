'use server'

import { prisma } from "@/src/lib/prisma"
import { StatusOrder } from "@prisma/client"
import { OrderSchema } from "@/src/schema"
import { getSession } from "@/src/lib/auth"
import { hasActivePenalties } from './create-penalty-action'

export const handleCreateOrder = async (data: unknown) => {

    const result = OrderSchema.safeParse(data)
    if (!result.success) {
        return {
            errors: result.error.errors
        }
    }

    // Resolve user from session
    const session = await getSession()
    const resolvedUserId = session?.id
    if (!resolvedUserId) {
        return { errors: [{ message: 'Debes iniciar sesión para crear un pedido' }] }
    }

    try {
        // Block if user has active penalties
        if (await hasActivePenalties(resolvedUserId)) {
            return { errors: [{ message: 'No puedes crear un préstamo mientras tengas una penalización activa.' }] }
        }
        const payloadItems = result.data.order.map(p => ({ productId: Number(p.id), quantity: p.quantity }))

        await prisma.$transaction(async (tx) => {
            // Check for an existing pending order for this user
            const pending = await tx.order.findFirst({
                where: { userId: resolvedUserId, status: StatusOrder.PENDING },
                select: { id: true, total: true }
            })

            if (pending) {
                // Merge items: increment existing quantities or create new lines
                for (const item of payloadItems) {
                    const existingLine = await tx.orderProducts.findFirst({
                        where: {
                            orderId: pending.id,
                            productId: item.productId,
                        },
                        select: { id: true, quantity: true }
                    })

                    if (existingLine) {
                        await tx.orderProducts.update({
                            where: { id: existingLine.id },
                            data: { quantity: existingLine.quantity + item.quantity },
                        })
                    } else {
                        await tx.orderProducts.create({
                            data: {
                                orderId: pending.id,
                                productId: item.productId,
                                quantity: item.quantity,
                            }
                        })
                    }
                }

                // Increment order total by the new total count
        await tx.order.update({
                    where: { id: pending.id },
                    data: { total: pending.total + result.data.total },
                })
            } else {
                // Create a fresh order
                await tx.order.create({
                    data: {
                        name: session!.name,
                        total: result.data.total,
            status: StatusOrder.PENDING,
                        user: { connect: { id: resolvedUserId } },
                        orderProducts: {
                            create: payloadItems.map(item => ({
                                productId: item.productId,
                                quantity: item.quantity,
                            }))
                        }
                    }
                })
            }
        })

        return { success: true }
    } catch (error) {
        console.log(error)
        return {
            errors: [{ message: 'No se pudo crear la orden' }]
        }
    }

}