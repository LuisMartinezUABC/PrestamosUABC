"use client"
import { OrderWithProducts } from '@/src/types'
import { mutate } from 'swr'
import { orderChannel } from '@/src/utils/orderChannel'
import { useState } from 'react'


interface OrderCardProps {
    order: OrderWithProducts
}

const roleToEs: Record<string, string> = {
    ADMIN: 'Administrador',
    TEACHER: 'Maestro',
    STUDENT: 'Estudiante',
}

function formatDateTime(dt: string | Date) {
    const d = typeof dt === 'string' ? new Date(dt) : dt
    return new Intl.DateTimeFormat('es-MX', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(d)
}

const OrderCard = ({ order }: OrderCardProps) => {
    const [open, setOpen] = useState(false)

    const handleReady = async () => {
        await fetch('/admin/orders/api', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId: order.id, status: 'READY' })
        })
        mutate('/admin/orders/api')
        orderChannel.postMessage('update-orders')
        setOpen(false)
    }

    const handleReject = async () => {
        await fetch('/admin/orders/api', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderId: order.id, status: 'CANCELLED' })
        })
        mutate('/admin/orders/api')
        orderChannel.postMessage('update-orders')
        setOpen(false)
    }

    const itemsCount = order.orderProducts.length
    const firstItem = order.orderProducts[0]?.product.name

    return (
        <>
            <section
                aria-label="Resumen de solicitud"
                onClick={() => setOpen(true)}
                className="cursor-pointer rounded-md bg-white border shadow-sm px-3 py-3 space-y-1 w-56 md:w-56 lg:w-52 hover:ring-2 hover:ring-amber-400 transition"
            >
                <p className='text-sm font-semibold text-gray-900 truncate' title={order.name}>
                    {order.name}
                </p>
                <p className='text-[11px] text-gray-600'>
                    {formatDateTime(order.createdAt as any)}
                </p>
                <p className='text-xs text-gray-800 truncate'>
                    {itemsCount} producto{itemsCount !== 1 ? 's' : ''}
                    {firstItem ? ` • ${firstItem}` : ''}
                </p>
                {order.user && (
                    <p className='text-[11px] text-gray-600 truncate'>
                        {order.user.identifier} • {roleToEs[order.user.role] ?? order.user.role}
                    </p>
                )}
            </section>

            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={() => setOpen(false)}
                    role="dialog"
                    aria-modal="true"
                >
                    <div
                        className="max-h-[85vh] w-full max-w-md rounded-lg bg-white shadow-xl ring-1 ring-gray-200 overflow-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-4 py-3 border-b">
                            <h2 className="text-sm font-semibold">Detalles de la solicitud</h2>
                            <button
                                onClick={() => setOpen(false)}
                                className="inline-flex size-7 items-center justify-center rounded hover:bg-gray-100 text-gray-600"
                                aria-label="Cerrar"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="px-4 py-3 space-y-2">
                            <p className='text-sm font-semibold text-gray-900'>
                                Usuario: <span title={order.name}>{order.name}</span>
                            </p>
                            {order.user && (
                                <p className='text-xs text-gray-700'>
                                    ID: <span className='font-semibold'>{order.user.identifier}</span>
                                    {' '}• Rol: <span className='font-semibold'>{roleToEs[order.user.role] ?? order.user.role}</span>
                                </p>
                            )}
                            <p className='text-xs text-gray-600'>
                                Fecha y hora: <span className='font-medium'>{formatDateTime(order.createdAt as any)}</span>
                            </p>

                            <p className='mt-2 text-sm font-medium text-gray-900'>Productos</p>
                            <dl className="mt-1 space-y-2">
                                {order.orderProducts.map((product) => (
                                    <div key={product.id} className="grid grid-cols-1 gap-1 pt-2 border-t border-gray-200">
                                        <dt className='flex items-center text-xs text-gray-600'>
                                            <span className='font-black'>({product.quantity})</span>
                                        </dt>
                                        <dd className='text-sm font-semibold text-gray-900'>{product.product.name}</dd>
                                        <dt className='flex items-center text-xs text-gray-600'>
                                            <span className='font-black'>Descripción:</span>
                                        </dt>
                                        <dd className='text-xs text-gray-800'>{product.product.description}</dd>
                                        <dt className='flex items-center text-xs text-gray-600'>
                                            <span className='font-black'>SKU:</span>
                                        </dt>
                                        <dd className='text-xs text-gray-800'>{product.product.code ?? '-'}</dd>
                                    </div>
                                ))}
                            </dl>

                            <div className="pt-2 flex gap-2">
                                <button onClick={handleReady} className="px-3 py-2 text-xs font-medium rounded bg-emerald-600 text-white hover:bg-emerald-700">Marcar lista</button>
                                <button onClick={handleReject} className="px-3 py-2 text-xs font-medium rounded bg-rose-600 text-white hover:bg-rose-700">Rechazar</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default OrderCard