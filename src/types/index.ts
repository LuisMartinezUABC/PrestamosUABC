import { Order, OrderProducts, Product, Role } from "@prisma/client";


export type OrderItem = Pick<Product, 'id' | 'name' | 'description' | 'stock'> & {
    quantity: number
}

export type OrderWithProducts = Order & {
    orderProducts: (OrderProducts & {
        product: Product
    })[],
    user?: {
        id: number
        name: string
        identifier: string
        role: Role
    }
}