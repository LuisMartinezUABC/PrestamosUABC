import { Category } from '@prisma/client'
import Image from 'next/image'
import Link from 'next/link'
import { getImagePath } from '@/src/utils'

type Props = {
  category: Category
}

export default function CategoryCard({ category }: Props) {
  return (
    <Link
      href={`/order/${category.slug}`}
      aria-label={`Ver categoría ${category.name}`}
      className="group block rounded-xl bg-white ring-1 ring-gray-200 shadow-sm hover:shadow-md hover:ring-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 transition duration-150 p-4"
    >
      <div className="relative mx-auto h-24 w-24">
        {category.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <Image fill sizes="96px" src={getImagePath(category.image)} alt={category.name} className="object-contain transition-transform duration-150 group-hover:scale-105" />
        ) : (
          <Image fill sizes="96px" src={`/icon_${category.slug}.svg`} alt={category.name} className="object-contain transition-transform duration-150 group-hover:scale-105" />
        )}
      </div>
      <p className="mt-3 text-center text-sm font-semibold text-gray-900">
        {category.name}
      </p>
    </Link>
  )
}
