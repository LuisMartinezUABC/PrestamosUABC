export default function AdminIndex() {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold">Panel de administración</h1>
      <p className="text-gray-600 mt-2">Usa el menú para navegar.</p>
      <div className="mt-4">
        <a href="/admin/approvals" className="bg-emerald-500 text-white px-3 py-2 rounded">Aprobaciones de usuarios</a>
      </div>
    </div>
  )
}
