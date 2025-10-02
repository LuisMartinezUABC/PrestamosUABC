"use client"

import { useStore } from "@/src/store/store"
import ProductDetails from "./ProductDetails"
import { useEffect, useMemo, useRef, useState } from "react"
import { handleCreateOrder } from "@/actions/create-order-action"
import { OrderSchema } from "@/src/schema"
import { toast } from "react-toastify"
import { mutate } from "swr"
import { orderChannel } from "@/src/utils/orderChannel"

const OrderSummary = () => {
    const order = useStore((state) => state.order)
    const cleanOrder = useStore((state) => state.cleanOrder)

    const [collapsed, setCollapsed] = useState(true)
    const toggle = () => setCollapsed((v) => !v)
        // Avoid double-submit: lock submit after sending until a new item is added
        const [isSubmitting, setIsSubmitting] = useState(false)
        const [locked, setLocked] = useState(false)
    // Synchronous guard to prevent rapid double-clicks from re-entering createOrder
    const submitGuardRef = useRef(false)

    const totalQty = useMemo(() => order.reduce((sum, i) => sum + (i.quantity ?? 0), 0), [order])
    const hasItems = totalQty > 0

        useEffect(() => {
            // If we locked after a successful order, unlock when a new item is added
            if (locked && order.length > 0 && !isSubmitting) {
                setLocked(false)
                submitGuardRef.current = false
            }
            // If order is cleared, also reset the guard
            if (order.length === 0 && !isSubmitting) {
                submitGuardRef.current = false
            }
        }, [order.length, locked, isSubmitting])

        const createOrder = async (formData: FormData) => {
            // Synchronous early-exit to prevent duplicate submissions
            if (submitGuardRef.current) return
            submitGuardRef.current = true
            setIsSubmitting(true)
            setLocked(true)
        // Compute total items as a simple total for validation (or replace with pricing if needed)
        const total = order.reduce((sum, item) => sum + item.quantity, 0)
        const payload = {
            total,
            order: order.map(i => ({ id: i.id, quantity: i.quantity }))
        }

        const result = OrderSchema.safeParse(payload)
        if (!result.success) {
            setIsSubmitting(false)
            setLocked(false)
            submitGuardRef.current = false
            return result.error.issues.forEach((issue) => {
                toast.error(issue.message)
            })
        }

        const response = await handleCreateOrder(payload as any)
        if (response?.errors) {
            setIsSubmitting(false)
            setLocked(false)
            submitGuardRef.current = false
            response.errors.forEach((issue: any) => toast.error(issue.message))
            return
        }
        toast.success("Pedido realizado con éxito")
        mutate("/admin/orders/api")
        orderChannel.postMessage("update-orders")
        cleanOrder()
        setIsSubmitting(false)
        // Keep locked until a new product is added; allow new submissions after list changes
    }

    return (
        <>
            {/* Floating toggle button: hidden while panel is open */}
                    {collapsed && (
                        <button
                    type="button"
                    onClick={toggle}
                    aria-expanded={!collapsed}
                    aria-label={collapsed ? "Mostrar pedido" : "Ocultar pedido"}
                            className={`fixed right-4 bottom-4 md:right-6 md:bottom-6 z-40 rounded-full bg-amber-500 hover:bg-amber-600 text-white shadow-lg px-3 py-2 md:px-4 md:py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 flex items-center gap-1.5 md:gap-2 text-sm md:text-base ${hasItems ? "ring-2 md:ring-4 ring-amber-300 ring-offset-1 md:ring-offset-2 animate-pulse" : ""}`}
                    title={collapsed ? "Mostrar pedido" : "Ocultar pedido"}
                >
                    <span className="font-semibold hidden sm:inline">Mi pedido</span>
                    <span className="grid place-items-center w-5 h-5 md:w-6 md:h-6 rounded-full text-[11px] md:text-xs font-bold bg-white text-amber-600 px-1.5 md:px-2">
                        {totalQty}
                    </span>
                </button>
            )}

            {/* Backdrop to close when clicking outside */}
            {!collapsed && (
                <div
                    className="fixed inset-0 bg-black/30 z-30"
                    aria-hidden="true"
                    onClick={() => setCollapsed(true)}
                />
            )}

            <aside
                className={`fixed right-0 top-0 h-screen overflow-y-auto bg-white shadow-2xl border-l transform-gpu transition-all duration-200 ease-out flex-none z-40 ${collapsed ? "w-0 p-0 opacity-0 pointer-events-none" : "w-80 md:w-96 p-5 opacity-100"}`}
            >
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl md:text-4xl font-extrabold">Mi pedido</h1>
                    <button
                        type="button"
                        onClick={() => setCollapsed(true)}
                        aria-label="Ocultar pedido"
                        className="rounded-full px-3 py-1.5 text-sm md:text-base bg-green-100 hover:bg-green-200 text-gray-700"
                    >
                        Ocultar
                    </button>
                </div>

                {order.length < 1 ? (
                    <p className="mt-5 text-gray-500">No hay productos en tu pedido</p>
                ) : (
                    <ul className="mt-5 space-y-3">
                        {order.map((item) => (
                            <ProductDetails key={item.id} item={item} />
                        ))}

                        <form action={createOrder} className="w-full mt-10 space-y-5">
                            <input
                                type="submit"
                                disabled={isSubmitting || locked || order.length < 1}
                                className={`${(isSubmitting || locked || order.length < 1) ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 active:bg-green-800 text-white'} py-2 rounded-sm uppercase w-full text-center`}
                                value={isSubmitting ? "Procesando..." : "Confirmar pedido"}
                            />
                        </form>
                    </ul>
                )}
            </aside>
        </>
    )
}

export default OrderSummary