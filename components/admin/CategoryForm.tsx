import ImageUpload from "@/components/products/ImageUpload";

type CategoryShape = {
  id: number
  name: string
  slug: string
  image?: string | null
}

export default async function CategoryForm({ category }: { category?: CategoryShape }) {
  return (
    <>
      <div className="space-y-2">
        <label className="text-slate-800" htmlFor="name">
          Nombre:
        </label>
        <input
          id="name"
          type="text"
          name="name"
          className="block w-full p-3 bg-slate-100"
          placeholder="Nombre de la categoría"
          defaultValue={category?.name ?? ''}
        />
      </div>

      <div className="space-y-2">
        <ImageUpload image={category?.image ?? undefined} />
      </div>
    </>
  );
}
