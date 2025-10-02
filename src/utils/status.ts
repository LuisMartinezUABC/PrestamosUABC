export function formatOrderStatus(s?: string | null) {
  if (!s) return '-'
  switch (s) {
    case 'BORROWED':
      return 'Préstamo activo'
    case 'LATE':
      return 'Atrasado'
    case 'RETURNED':
      return 'Devuelto'
    case 'READY':
      return 'Listo'
    case 'PENDING':
      return 'Pendiente'
    case 'CANCELLED':
      return 'Cancelado'
    default:
      return String(s)
  }
}
