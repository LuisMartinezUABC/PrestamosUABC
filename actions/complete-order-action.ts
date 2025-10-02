'use server';
import { revalidatePath } from "next/cache";
import { prisma } from "@/src/lib/prisma";
import { StatusOrder } from "@prisma/client";
import { OrderIdSchema } from "@/src/schema";

// Si es una accion hay que definirle que es server

export const completeOrder = async (formData: FormData) => {
    console.log(formData.get('order_id'))
    const data = {
        orderId: formData.get('order_id')!
    }

    const result = OrderIdSchema.safeParse(data)
    if (result.success) {
        try {
        const borrowAt = new Date()
        const dueAt = new Date(borrowAt)
        dueAt.setHours(22, 0, 0, 0) // misma fecha que createdAt, a las 10pm

        await prisma.order.update({
                where: {
                    id: Number(result.data.orderId)
                },
                data: {
            status: StatusOrder.BORROWED,
            createdAt: borrowAt,
            orderReadyAt: borrowAt,
            dueDate: dueAt
                }
            })
        revalidatePath('/admin/orders')
        revalidatePath('/admin/loans')
            return { success: true }
        } catch (error) {
            console.error(error)
        }
    }
}