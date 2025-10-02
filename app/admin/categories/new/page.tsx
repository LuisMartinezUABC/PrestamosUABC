import Heading from "@/components/ui/Heading";
import CreateCategoryForm from "@/components/admin/CreateCategoryForm";
import CategoryForm from "@/components/admin/CategoryForm";

export default function CreateCategoryPage() {
  return (
    <div>
      <Heading>Nueva categoría</Heading>
      <CreateCategoryForm>
        <CategoryForm />
      </CreateCategoryForm>
    </div>
  );
}
