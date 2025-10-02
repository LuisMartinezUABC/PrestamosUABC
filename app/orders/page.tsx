'use client'
import useSWR, { mutate } from 'swr'
import { StatusOrder } from '@prisma/client'
import { OrderWithProducts } from '@/src/types'
import LatestOrderItem from '@/components/order/LatestOrderItem'
import ReadOnlyLoanCard from '@/components/order/ReadOnlyLoanCard'
import { orderChannel } from '@/src/utils/orderChannel'
import { useEffect, useMemo, useState } from 'react'

const OrdersPage = () => {
    const url = '/orders/api'
    const fetcher = () => fetch(url).then(res => res.json()).then(data => data)
    const { data = [], error, isLoading } = useSWR<OrderWithProducts[]>(url, fetcher, {
        revalidateOnFocus: false
    })

    useEffect(() => {
        const onMessage = (msg: MessageEvent) => {
            if (msg.data === 'update-orders') mutate('/orders/api')
        }

        orderChannel.addEventListener('message', onMessage)
        return () => {
            orderChannel.removeEventListener('message', onMessage)
        }
    }, [])

    const active = useMemo(() => data.filter(o => (o.status === StatusOrder.BORROWED || o.status === StatusOrder.LATE)), [data])
        // Por devolver pronto: todos los que están en préstamo o marcados como atrasados
        const dueSoon = useMemo(() => data.filter(o => (o.status === StatusOrder.BORROWED || o.status === StatusOrder.LATE)), [data])

            // Include all orders except those still pending (we'll allow filtering in the UI)
            const history = useMemo(() => data.filter(o => (o.status as unknown as string) !== StatusOrder.PENDING), [data])

        const filteredHistory = history

    if (isLoading) return <p className='p-8 text-center'>Cargando préstamos…</p>
    if (error) return <p className='p-8 text-center text-red-600'>Error cargando datos</p>

    return (
        <div className='max-w-7xl mx-auto px-4 py-8'>
            <header className='mb-6'>
                <h1 className='text-3xl font-bold text-slate-900'>Mis préstamos</h1>
                <p className='text-sm text-slate-600 mt-1'>Aquí puedes ver tus préstamos activos, los que están por vencer y el historial.</p>
            </header>

            <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
                {/* Left column: Active + Due soon */}
                <div className='lg:col-span-2 space-y-6'>
                    <section className='bg-white p-4 rounded-lg shadow-sm'>
                        <div className='flex items-start justify-between'>
                            <div>
                                <h2 className='text-xl font-semibold'>Préstamos activos</h2>
                                <p className='text-sm text-slate-500'>Préstamos que actualmente tienes en tu poder (incluye atrasados).</p>
                            </div>
                            <div className='text-sm text-slate-500'>{active.length} activos</div>
                        </div>

                        <div className='mt-4'>
                            {active.length ? (
                                <div className='grid sm:grid-cols-2 gap-4'>
                                                        {active.map(o => (
                                                            <ReadOnlyLoanCard key={o.id} order={o} />
                                                        ))}
                                </div>
                            ) : (
                                <div className='py-6 text-center text-slate-500'>No tienes préstamos activos</div>
                            )}
                        </div>
                    </section>

                    <section className='bg-white p-4 rounded-lg shadow-sm'>
                        <div className='flex items-start justify-between'>
                            <div>
                                <h3 className='text-lg font-semibold'>Por devolver pronto</h3>
                                <p className='text-sm text-slate-500'>Préstamos que están en préstamo o vencidos.</p>
                            </div>
                            <div className='text-sm text-amber-600'>{dueSoon.length} por devolver</div>
                        </div>

                        <div className='mt-4 space-y-3'>
                            {dueSoon.length ? dueSoon.map(o => (
                                <div key={o.id} className='border rounded p-3 flex items-center justify-between'>
                                    <div>
                                        <p className='font-semibold text-sm'>{o.name}</p>
                                        <p className='text-xs text-slate-600'>Entrega: {o.dueDate ? new Date(o.dueDate).toLocaleString('es-MX') : '-'}</p>
                                        <p className='text-xs text-slate-500'>Productos: {o.orderProducts.map(p => `${p.quantity}× ${p.product.name}`).join(', ')}</p>
                                    </div>
                                    <div>
                                        {o.status === StatusOrder.LATE ? (
                                            <span className='inline-flex items-center px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-medium'>Vencido</span>
                                        ) : (
                                            <span className='inline-flex items-center px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-medium'>Por vencer</span>
                                        )}
                                    </div>
                                </div>
                            )) : (
                                <div className='py-4 text-sm text-slate-500'>Ningún préstamo por vencer en los próximos días</div>
                            )}
                        </div>
                    </section>
                </div>

                        {/* Right column: History (read-only) */}
                        <aside className='space-y-4'>
                            <div className='bg-white p-4 rounded-lg shadow-sm'>
                                <h4 className='text-md font-semibold mb-3'>Historial reciente</h4>
                                <div className='space-y-3 max-h-[60vh] overflow-auto pr-2'>
                                    {filteredHistory.length ? filteredHistory.map((o) => (
                                        <div key={o.id} className='flex items-start justify-between gap-4'>
                                                    <div>
                                                        <p className='text-sm font-medium'>{o.orderProducts.map(p => `${p.quantity}× ${p.product.name}`).join(', ')}</p>
                                                        <p className='text-xs text-slate-500'>{new Date(o.createdAt).toLocaleString('es-MX')}</p>
                                                    </div>
                                                                <div className='text-right'>
                                                                    <p className='text-xs font-semibold'> {(() => {
                                                                        switch (o.status as any) {
                                                                            case 'BORROWED': return 'Préstamo activo'
                                                                            case 'LATE': return 'Atrasado'
                                                                            case 'RETURNED': return 'Devuelto'
                                                                            case 'READY': return 'Listo'
                                                                            case 'PENDING': return 'Pendiente'
                                                                            case 'CANCELLED': return 'Cancelado'
                                                                            default: return o.status
                                                                        }
                                                                    })()}</p>
                                                                    <p className='text-xs text-slate-500'>{o.dueDate ? new Date(o.dueDate).toLocaleDateString('es-MX') : '-'}</p>
                                                                </div>
                                        </div>
                                    )) : (
                                        <div className='text-sm text-slate-500'>No hay registros</div>
                                    )}
                                </div>
                            </div>
                        </aside>
            </div>
        </div>
    )
}

export default OrdersPage