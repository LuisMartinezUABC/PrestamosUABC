import Heading from "@/components/ui/Heading";
import CategoryForm from "@/components/admin/CategoryForm";
import { prisma } from "@/src/lib/prisma";
import { notFound } from "next/navigation";
import { updateCategory } from "@/actions/update-category-action";
import { redirect } from "next/navigation";
import Link from 'next/link'

async function getCategory(id: number) {
  return prisma.category.findUnique({ where: { id } });
}

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params
  const id = Number(idParam);
  if (Number.isNaN(id)) notFound();

  const category = await getCategory(id);
  if (!category) notFound();

  async function action(formData: FormData) {
    "use server";
    const data = {
      name: formData.get("name"),
      image: formData.get("image") || undefined,
    };
    await updateCategory(data, id);
    redirect("/admin/categories");
  }

  return (
    <div>
      <nav className="text-sm text-slate-500 mb-4">
        <Link href="/admin/categories" className="hover:underline">Categorías</Link>
        <span className="mx-2">/</span>
        <span className="text-slate-700">Editar</span>
      </nav>

      <div className="flex items-start justify-between gap-6">
        <div>
          <Heading>Editar categoría</Heading>
          <p className="text-sm text-slate-500 mt-1">Modifica el nombre o la imagen de la categoría. Los cambios se guardarán en la base de datos.</p>
        </div>

        <div className="ml-auto">
          <Link href="/admin/categories" className="text-sm text-slate-500 hover:text-slate-700">Volver a la lista</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6 max-w-5xl mx-auto">
        <div className="lg:col-span-2 bg-white px-6 py-8 rounded-md shadow-md">
          <form action={action} className="space-y-6">
            <CategoryForm category={category} />

            <div className="flex items-center gap-3">
              <Link href="/admin/categories" className="inline-flex items-center justify-center px-4 py-2 rounded-md border border-slate-200 text-sm text-slate-700 hover:bg-slate-50">
                Cancelar
              </Link>

              <input
                type="submit"
                className="ml-auto inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-md font-semibold cursor-pointer"
                value="Guardar cambios"
              />
            </div>
          </form>
        </div>

        <aside className="bg-white px-6 py-8 rounded-md shadow-md">
          <h3 className="text-sm font-medium text-slate-700">Vista previa</h3>
          <div className="mt-4">
            {category.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={category.image as string} alt={String(category.name)} className="w-full h-40 object-cover rounded-md border" />
            ) : (
              <div className="w-full h-40 flex items-center justify-center rounded-md border border-dashed text-slate-400">
                Sin imagen
              </div>
            )}
          </div>

          <div className="mt-4">
            <div className="text-sm text-slate-600">Nombre</div>
            <div className="mt-1 font-medium text-slate-900">{category.name}</div>
          </div>

          <div className="mt-6 text-xs text-slate-500">Consejo: sube imágenes cuadradas para una mejor apariencia en el catálogo.</div>
        </aside>
      </div>
    </div>
  );
}
