"use client";
import { useEffect, useRef } from 'react'

interface ConfirmModalProps {
  open: boolean
  title?: string
  message?: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'default'
  onConfirm: () => void
  onCancel: () => void
  // Optional: auto close idempotent
}

export default function ConfirmModal({
  open,
  title = 'Confirmar acción',
  message = '¿Estás seguro?',
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'default',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!open) return
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])

  useEffect(() => {
    if (open) {
      // focus first button
      dialogRef.current?.querySelector<HTMLButtonElement>('button[data-primary]')?.focus()
    }
  }, [open])

  if (!open) return null

  const confirmBase = 'inline-flex items-center justify-center rounded-md text-sm font-medium px-4 py-2 focus:outline-none focus:ring-2 focus:ring-offset-2 transition'
  const confirmClass = variant === 'danger'
    ? `${confirmBase} bg-red-600 hover:bg-red-700 text-white focus:ring-red-500`
    : `${confirmBase} bg-green-700 hover:bg-green-800 text-white focus:ring-green-500`
  const cancelClass = 'inline-flex items-center justify-center rounded-md text-sm font-medium px-4 py-2 border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition'

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-sm rounded-lg bg-white shadow-lg border border-gray-200 animate-fade-in"
      >
        <div className="px-5 pt-5 pb-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">{title}</h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{message}</p>
        </div>
        <div className="flex items-center justify-end gap-3 px-5 pb-5">
          <button type="button" onClick={onCancel} className={cancelClass}>{cancelText}</button>
          <button type="button" data-primary onClick={() => { onConfirm(); }} className={confirmClass}>{confirmText}</button>
        </div>
      </div>
      <style jsx>{`
        .animate-fade-in { animation: fadeIn .18s ease-out; }
        @keyframes fadeIn { from { opacity:0; transform: translateY(4px); } to { opacity:1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}
