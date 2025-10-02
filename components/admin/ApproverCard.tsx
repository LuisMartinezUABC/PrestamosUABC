"use client"

import { approveUser, rejectUser } from '@/actions/admin-approvals-actions'
import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/Button'
import { toast } from 'react-toastify'
import ConfirmModal from '@/components/ui/ConfirmModal'

function formatDateTime(dt: string | Date) {
  const d = typeof dt === 'string' ? new Date(dt) : dt
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d)
}

export default function ApproverCard({ user, onChange }: any) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const dialogRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!open) return
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (open) {
      // focus first button with data-primary inside the dialog
      dialogRef.current?.querySelector<HTMLButtonElement>('button[data-primary]')?.focus()
    }
  }, [open])

  const doApprove = async () => {
    setLoading(true)
    try {
      await approveUser(user.id)
      toast.success('Usuario aprobado')
      onChange?.()
      setOpen(false)
    } catch (e) {
      toast.error('Error al aprobar')
    } finally { setLoading(false) }
  }

  const doReject = async () => {
    // show confirmation modal instead
    setShowConfirm(true)
  }

  const [showConfirm, setShowConfirm] = useState(false)

  const handleConfirmReject = async () => {
    setShowConfirm(false)
    setLoading(true)
    try {
      await rejectUser(user.id)
      toast.success('Usuario rechazado y eliminado')
      onChange?.()
      setOpen(false)
    } catch (e) {
      toast.error('Error al eliminar usuario')
    } finally { setLoading(false) }
  }

  return (
    <>
      <section
        aria-label="Resumen de usuario"
        onClick={() => setOpen(true)}
        className="cursor-pointer rounded-md bg-white border border-slate-100 shadow-sm px-4 py-4 space-y-1 w-56 md:w-56 lg:w-56 hover:shadow-md hover:ring-1 hover:ring-amber-300 transition"
      >
        <p className='text-sm font-semibold text-slate-900 truncate' title={user.name}>
          {user.name}
        </p>
        <p className='text-[12px] text-slate-500'>
          {formatDateTime(user.createdAt as any)}
        </p>
        <p className='text-xs text-slate-800 truncate'>
          {user.identifier ? `ID: ${user.identifier}` : 'ID: -'}
        </p>
        <p className='text-[12px] text-slate-600 truncate'>
          {user.email}
        </p>
      </section>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(false)} />

          <div
            ref={dialogRef}
            className="relative z-10 max-h-[85vh] w-full max-w-lg rounded-lg bg-white shadow-xl ring-1 ring-gray-200 overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-base font-semibold">Detalles del usuario</h2>
              <button
                onClick={() => setOpen(false)}
                className="inline-flex size-7 items-center justify-center rounded hover:bg-gray-100 text-slate-600"
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div className="flex items-center justify-between">
                <p className='text-lg font-semibold text-slate-900 truncate' title={user.name}>{user.name}</p>
                <div className="text-sm text-slate-500">{formatDateTime(user.createdAt as any)}</div>
              </div>

              <div className='text-sm text-slate-700 space-y-1'>
                <div>ID: <span className='font-semibold'>{user.identifier}</span></div>
                <div>Correo: <span className='font-semibold'>{user.email}</span></div>
              </div>

              <div className="pt-2 flex gap-3">
                <Button data-primary onClick={doApprove} disabled={loading} size="md" className="!h-auto py-2 px-4">Aprobar</Button>
                <Button onClick={doReject} disabled={loading} size="md" variant="danger" className="!h-auto py-2 px-4">Rechazar</Button>
              </div>
            </div>
          </div>
        </div>
      )}
      <ConfirmModal
        open={showConfirm}
        title="Confirmar eliminación"
        message="¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer."
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        variant="danger"
        onCancel={() => setShowConfirm(false)}
        onConfirm={handleConfirmReject}
      />
    </>
  )
}
