
import CategoryCard from '@/components/ui/CategoryCard'
import CategoryCarousel from '@/components/ui/CategoryCarousel'
import Link from 'next/link'
import { getSession } from '@/src/lib/auth'
import { prisma } from '@/src/lib/prisma'

const getCategories = async () => prisma.category.findMany({ orderBy: { name: 'asc' } })

const page = async () => {
  const categories = await getCategories()
  const session = await getSession()
  let activePenalty: any = null
  if (session) {
    activePenalty = await prisma.penalty.findFirst({
      where: {
        userId: session.id,
        revokedAt: null as any,
        OR: [
          { unlimited: true },
          { expiresAt: { gt: new Date() } }
        ]
      } as any, orderBy: { createdAt: 'desc' }
    })
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            {activePenalty && (
              <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-800 text-sm shadow-sm">
                <p className="font-medium">Tienes una penalización activa</p>
                <p className="text-xs mt-1 line-clamp-2">{activePenalty.reason}{activePenalty.unlimited ? ' (Ilimitada)' : activePenalty.expiresAt ? ` · Expira: ${new Date(activePenalty.expiresAt).toLocaleDateString()}` : ''}</p>
              </div>
            )}
            {!session ? (
              <>
                <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight">Préstamos sin papeles en LSC — Rápido y sencillo</h1>
                <p className="text-lg text-slate-600">Solicita, recoge y devuelve equipo desde tu cuenta. Evita filas y lleva el control de tus préstamos en un solo lugar.</p>
              </>
            ) : (
              <>
                <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight">¡Hola, {session.name?.split(' ')[0]}!</h1>
                <p className="text-lg text-slate-600">Gestiona tus solicitudes activas o pide nuevo material en segundos.</p>
              </>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              {!session ? (
                <>
                  <Link href="/login" className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-md font-medium">Iniciar sesión</Link>
                  <Link href="/register" className="inline-flex items-center justify-center border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 px-5 py-3 rounded-md font-medium">Crear cuenta</Link>
                </>
              ) : (
                <>
                  <Link href="/orders" className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-md font-medium">Mis préstamos</Link>
                  
                </>
              )}
            </div>

            <p className="text-sm text-slate-500">¿No sabes por dónde empezar? Explora nuestras categorías de material — encontrarás desde proyectores hasta laptops y más.</p>
          </div>

          <div>
            <CategoryCarousel categories={categories} />
          </div>
        </div>
      </section>

      <section id="categories" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Categorías</h2>
            <p className="text-sm text-slate-600">Encuentra el tipo de material que necesitas y solicita disponibilidad al instante.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map(category => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>
    </main>
  )
}

export default page
