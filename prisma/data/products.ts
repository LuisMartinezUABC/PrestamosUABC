export type ProductSeed = {
  name: string
  code: string // optional in schema, but we provide it to fill opcionales
  description: string
  stock: number
  status: 'AVAILABLE' | 'OUT_OF_STOCK' | 'MAINTENANCE' | 'OUT_OF_SERVICE'
  // No image as requested
  categorySlug: string
}

type CategorySpec = { slug: string; prefix: string; baseName: string }

const categorySpecs: CategorySpec[] = [
  { slug: 'accesorios',            prefix: 'ACC', baseName: 'Accesorio' },
  { slug: 'cables_y_adaptadores',  prefix: 'CAB', baseName: 'Cable/Adaptador' },
  { slug: 'equipo_audiovisual',    prefix: 'AUD', baseName: 'Equipo Audiovisual' },
  { slug: 'equipo_especializado',  prefix: 'ESP', baseName: 'Equipo Especializado' },
  { slug: 'laptops',               prefix: 'LAP', baseName: 'Laptop' },
  { slug: 'perifericos',           prefix: 'PER', baseName: 'Periférico' },
  { slug: 'sillas',                prefix: 'SIL', baseName: 'Silla' },
]

const pad = (n: number) => String(n).padStart(3, '0')

const makeProductsForCategory = (spec: CategorySpec): ProductSeed[] => {
  return Array.from({ length: 20 }, (_, i) => {
    const idx = i + 1
    // Varía el stock para cubrir AVAILABLE y OUT_OF_STOCK
    const stock = (idx % 5 === 0) ? 0 : 5 + (idx % 7)
    const status: ProductSeed['status'] = stock > 0 ? 'AVAILABLE' : 'OUT_OF_STOCK'
    return {
      name: `${spec.baseName} ${idx}`,
      code: `${spec.prefix}-${pad(idx)}`,
      description: `Descripción del ${spec.baseName.toLowerCase()} ${idx} en la categoría ${spec.slug.replace(/_/g, ' ')}.`,
      stock,
      status,
      categorySlug: spec.slug,
    }
  })
}

export const products: ProductSeed[] = categorySpecs.flatMap(makeProductsForCategory)