"use client";

import { createCategory } from "@/actions/create-category-action";
import { Button } from '@/components/ui/Button';
import { CategorySchema } from "@/src/schema";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

export default function CreateCategoryForm({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const handleSubmit = async (formData: FormData) => {
    const data = {
      name: formData.get("name"),
  image: formData.get("image") || undefined,
    };

    const parsed = CategorySchema.safeParse(data);
    if (!parsed.success) {
      parsed.error.issues.forEach((i: any) => toast.error(i.message));
      return;
    }

  const res = await createCategory(parsed.data);
    if ((res as any)?.errors) {
      (res as any).errors.forEach((e: any) => toast.error(e.message));
      return;
    }

  toast.success("Categoría creada");
  router.push("/admin/categories");
  };

  return (
    <div className="bg-white mt-10 px-5 py-10 rounded-md shadow-md max-w-3xl mx-auto">
      <form action={handleSubmit} className="space-y-5">
        {children}
        <Button type="submit" className="w-full mt-5">Crear categoría</Button>
      </form>
    </div>
  );
}
