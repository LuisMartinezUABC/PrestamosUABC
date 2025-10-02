"use server";

import { prisma } from "@/src/lib/prisma";
import { CategorySchema } from "@/src/schema";
import { revalidatePath } from "next/cache";

export async function updateCategory(data: unknown, id: number) {
  const parsed = CategorySchema.safeParse(data);
  if (!parsed.success) {
    return { errors: parsed.error.issues };
  }
  const { name, image } = parsed.data as { name: string; image?: string }
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
  await prisma.category.update({ where: { id }, data: { name, slug, image } });
  revalidatePath("/admin/categories");
}

export async function deleteCategory(id: number) {
  // Check if category has products linked
  const count = await prisma.product.count({ where: { categoryId: id } })
  if (count > 0) {
    throw new Error("No se puede eliminar la categoría porque tiene productos asociados.")
  }
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
}
