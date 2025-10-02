import Heading from "@/components/ui/Heading";
import { prisma } from "@/src/lib/prisma";
import Link from "next/link";
import CategoryActions from "@/components/admin/CategoryActions";
import CategoriesClient from '@/components/admin/CategoriesClient'

const getCategories = async () => {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { Products: true } },
    },
  });
};

export type CategoriesWithCount = Awaited<ReturnType<typeof getCategories>>;

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div>
      <div className="flex items-center justify-between gap-6">
        <div>
          <Heading>Administrar categorías</Heading>
          <p className="text-sm text-slate-500 mt-1">Crea y administra las categorías de productos. Elige un nombre claro y representa la cantidad de productos por categoría.</p>
        </div>

        
      </div>

      <CategoriesClient categories={categories as any} />
    </div>
  );
}
