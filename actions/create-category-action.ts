"use server";

import { prisma } from "@/src/lib/prisma";
import { CategorySchema } from "@/src/schema";

export async function createCategory(data: unknown) {
  const result = CategorySchema.safeParse(data);
  if (!result.success) {
    return { errors: result.error.issues };
  }
  const { name, image } = result.data as { name: string; image?: string }
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
  await prisma.category.create({ data: { name, slug, image } });
}
