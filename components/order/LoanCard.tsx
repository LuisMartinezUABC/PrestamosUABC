"use client"
import { OrderWithProducts } from '@/src/types'
import { StatusOrder } from '@prisma/client'
import { useMemo, useState } from 'react'
import ConfirmModal from '@/components/ui/ConfirmModal'
import { mutate } from 'swr'
import { orderChannel } from '@/src/utils/orderChannel'

interface LoanCardProps {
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

function toLocalInputValue(dt: string | Date) {
  const date = typeof dt === 'string' ? new Date(dt) : dt
  // Shift by timezone offset to get a YYYY-MM-DDTHH:mm suitable for datetime-local
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0,16)
}

export default function LoanCard({ order }: LoanCardProps) {
  const [status, setStatus] = useState<StatusOrder>(order.status as StatusOrder)
  const [dueDate, setDueDate] = useState<string>(order.dueDate ? toLocalInputValue(order.dueDate as any) : '')
  const [pendingStatus, setPendingStatus] = useState<StatusOrder | null>(null)
  const [showConfirm, setShowConfirm] = useState(false)
    function buildSameDayDefault(createdAt: string | Date) {
      const base = new Date(createdAt)
      const same = new Date(base)
      same.setHours(22, 0, 0, 0)
      return toLocalInputValue(same)
    }

  const isLate = useMemo(() => {
    if (!order.dueDate) return false
    try {
      const d = new Date(order.dueDate as any)
      return new Date() > d && status === StatusOrder.BORROWED
    } catch { return false }
  }, [order.dueDate, status])

  const statusSequence: StatusOrder[] = [
    StatusOrder.READY,
    StatusOrder.BORROWED,
    StatusOrder.LATE,
    StatusOrder.RETURNED
  ]

  const statusLabel: Record<StatusOrder, string> = {
    [StatusOrder.READY]: 'LISTO',
    [StatusOrder.BORROWED]: 'EN PRESTAMO',
    [StatusOrder.LATE]: 'ATRASADO',
    [StatusOrder.RETURNED]: 'DEVUELTO',
    // Typescript completeness (these may exist in enum but not used here)
    ...(StatusOrder.CANCELLED ? { [StatusOrder.CANCELLED]: 'CANCELADO' } as any : {})
  }

  const isDowngrade = (current: StatusOrder, next: StatusOrder) => {
    const currIndex = statusSequence.indexOf(current)
    const nextIndex = statusSequence.indexOf(next)
    return nextIndex !== -1 && currIndex !== -1 && nextIndex < currIndex
  }

  const commitChange = async (next: StatusOrder) => {
    setStatus(next)
    const payload: any = { orderId: order.id, status: next }
    if (next === StatusOrder.BORROWED) {
      let sendDue = dueDate
      if (!sendDue) {
        sendDue = buildSameDayDefault(order.createdAt as any)
        setDueDate(sendDue)
      }
      payload.dueDate = sendDue
    }
    await fetch('/admin/orders/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    mutate('/admin/loans/api')
    mutate('/admin/orders/api')
    orderChannel.postMessage('update-orders')
  }

  const onChange = (next: StatusOrder) => {
    if (isDowngrade(status, next)) {
      setPendingStatus(next)
      setShowConfirm(true)
      return
    }
    commitChange(next)
  }

  return (
    <section className="rounded-md bg-white border shadow-sm px-3 py-3 space-y-1 w-64">
      <p className='text-sm font-semibold text-gray-900 truncate' title={order.name}>{order.name}</p>
      <p className='text-[11px] text-gray-600'>Fecha Prestamo: {formatDateTime(order.createdAt as any)}</p>
      <p className='text-[11px] text-gray-600'>
        Fecha Límite: {
          (dueDate || order.dueDate)
            ? formatDateTime((dueDate || order.dueDate) as any)
            : '-'
        }
      </p>
      {order.user && (
        <p className='text-[11px] text-gray-600 truncate'>
          {order.user.identifier} • {roleToEs[order.user.role] ?? order.user.role}
        </p>
      )}

      <div className="mt-2">
        <span className="flex items-center">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gray-300"></span>

          <span className="shrink-0 px-4 text-gray-900">Estatus</span>

          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gray-300"></span>
        </span>        
        
        <select
          value={status}
          onChange={(e) => onChange(e.target.value as StatusOrder)}
          className="w-full rounded border-gray-300 text-sm"
        >
          <option value={StatusOrder.READY}>LISTO</option>
          <option value={StatusOrder.BORROWED}>EN PRESTAMO</option>
          <option value={StatusOrder.LATE}>ATRASADO</option>
          <option value={StatusOrder.RETURNED}>DEVUELTO</option>
        </select>
      </div>

      {status === StatusOrder.BORROWED && (
        <div className="mt-2">
          <label className="block text-xs text-gray-700 mb-1">Fecha límite</label>
          <div className="flex gap-2">
            <input
              type="datetime-local"
              value={dueDate}
              onChange={async (e) => {
                const v = e.target.value
                setDueDate(v)
                let sendDue = v
                if (!sendDue) {
                  const base = order.createdAt ? new Date(order.createdAt as any) : new Date()
                  const eod = new Date(base)
                  eod.setHours(22, 0, 0, 0)
                  sendDue = toLocalInputValue(eod)
                  setDueDate(sendDue)
                }
                await fetch('/admin/orders/api', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ orderId: order.id, status: StatusOrder.BORROWED, dueDate: sendDue })
                })
                mutate('/admin/loans/api')
                mutate('/admin/orders/api')
                orderChannel.postMessage('update-orders')
              }}
              className="w-full rounded border-gray-300 text-sm"
            />
          </div>
          <p className='text-[11px] text-gray-500 mt-1'>Si lo dejas vacío, se establecerá hoy a las 22:00 horas</p>
        </div>
      )}

      <div className="mt-2">
        <p className='text-xs font-medium text-gray-900'>Productos</p>
        <ul className='mt-1 space-y-1'>
          {order.orderProducts.map((op) => (
            <li key={op.id} className='text-xs text-gray-800'>
              ({op.quantity}) {op.product.name}
            </li>
          ))}
        </ul>
      </div>

      {isLate && (
        <p className='mt-2 text-xs font-semibold text-rose-700'>Atrasado — Fecha de vencimiento rebasada</p>
      )}
      <ConfirmModal
        open={showConfirm}
        title="Confirmar cambio de estatus"
        message={pendingStatus ? `¿Confirmas cambiar el estatus de "${statusLabel[status]}" a "${statusLabel[pendingStatus]}"? Este cambio es regresivo.` : ''}
        confirmText="Sí, cambiar"
        cancelText="Cancelar"
        onCancel={() => { setShowConfirm(false); setPendingStatus(null); }}
        onConfirm={async () => {
          if (pendingStatus) {
            const target = pendingStatus
            setShowConfirm(false)
            setPendingStatus(null)
            await commitChange(target)
          }
        }}
      />
    </section>
  )
}
