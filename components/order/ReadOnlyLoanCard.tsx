"use client"
import { OrderWithProducts } from '@/src/types'
import { StatusOrder } from '@prisma/client'

function formatStatus(s: StatusOrder | string) {
  switch (s as StatusOrder) {
    case StatusOrder.BORROWED: return 'Préstamo activo'
    case StatusOrder.LATE: return 'Atrasado'
    case StatusOrder.RETURNED: return 'Devuelto'
    case StatusOrder.READY: return 'Listo'
    case StatusOrder.PENDING: return 'Pendiente'
    case StatusOrder.CANCELLED: return 'Cancelado'
    default: return String(s)
  }
}

function formatDateTime(dt: string | Date | undefined) {
  if (!dt) return '-'
  const d = typeof dt === 'string' ? new Date(dt) : dt
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(d)
}

export default function ReadOnlyLoanCard({ order }: { order: OrderWithProducts }) {
  return (
    <article className="rounded-md bg-white border shadow-sm p-4">
      <div className="flex justify-between items-start">
        <div>
          <p className='text-sm font-semibold text-gray-900 truncate' title={order.name}>{order.name}</p>
          <p className='text-[12px] text-gray-600'>Cliente: {order.name}</p>
          {order.user && <p className='text-[12px] text-gray-600'>{order.user.identifier} • {order.user.role}</p>}
        </div>
        <div className="text-right">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${order.status === StatusOrder.BORROWED ? 'bg-amber-100 text-amber-700' : order.status === StatusOrder.LATE ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>
            {formatStatus(order.status)}
          </span>
        </div>
      </div>

      <div className="mt-3 text-[12px] text-slate-600">
        <div>Fecha préstamo: {formatDateTime(order.createdAt as any)}</div>
        <div>Fecha límite: {order.dueDate ? formatDateTime(order.dueDate as any) : '-'}</div>
      </div>

      <div className="mt-3 text-sm">
        <p className='text-xs font-medium text-gray-900'>Productos</p>
        <ul className='mt-1 space-y-1 text-xs text-gray-800'>
          {order.orderProducts.map(op => (
            <li key={op.id}>({op.quantity}) {op.product.name}</li>
          ))}
        </ul>
      </div>
    </article>
  )
}
