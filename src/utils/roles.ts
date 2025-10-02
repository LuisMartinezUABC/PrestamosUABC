export function formatRole(r?: string | null) {
  if (!r) return '-'
  switch (r) {
    case 'ADMIN': return 'Administrador'
    case 'TEACHER': return 'Maestro'
    case 'STUDENT': return 'Estudiante'
    default: return String(r)
  }
}
