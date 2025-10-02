import { create } from 'zustand'
import { OrderItem } from '../types'
import { Product } from '@prisma/client'
import { toast } from 'react-toastify'


interface Store {
    order: OrderItem[]
    totalOrder: number
    addToCart: (product: Product) => void
    increaseQuantity: (id: Product['id']) => void
    decreaseQuantity: (id: Product['id']) => void
    removeItemFromCart: (id: Product['id']) => void
    cleanOrder: () => void
}

export const useStore = create<Store>((set, get) => ({

    order: [],
    totalOrder: 0,
    addToCart: (product) => {

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { categoryId, image, ...data } = product

        let order: OrderItem[]

        const existing = get().order.find(item => item.id === product.id)
        if (existing) {
            const max = (existing as any).stock ?? product.stock ?? 0
            if (max && existing.quantity >= max) {
                toast.warn('No hay más stock disponible para este producto')
                return
            }
            order = get().order.map(item => item.id === product.id ? {
                ...item,
                quantity: item.quantity + 1,
            } : item)
        } else {
            if ((product.stock ?? 0) < 1) {
                toast.warn('Producto sin stock')
                return
            }
            order = [...get().order, {
                ...data,
                quantity: 1,
            }]

        }

        set(() => ({
            order
        }))
    },

    increaseQuantity: (id) => {
        const target = get().order.find(i => i.id === id)
        if (!target) return
        const max = (target as any).stock ?? 0
        if (max && target.quantity >= max) {
            toast.warn('No puedes agregar más de lo disponible')
            return
        }
        set((state) => ({
            order: state.order.map(item => item.id === id ? {
                ...item,
                quantity: item.quantity + 1,
            } : item)
        }))
    },
    decreaseQuantity: (id) => {

        // Diferente forma de hacerlo. Si la lógica es muy grande conviene hacerlo antes del set
        const order = get().order.map(item => item.id === id ? {
            ...item,
            quantity: Math.max(1, item.quantity - 1),
        } : item)

        set(() => ({
            order
        }))
    },
    removeItemFromCart: (id) => {
        set(() => ({
            order: get().order.filter(item => item.id !== id)
        }))
    },
    cleanOrder: () => {
        set(() => ({
            order: [],
        }))
    }

}))