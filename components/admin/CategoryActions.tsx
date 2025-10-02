"use client";

import { deleteCategory } from "@/actions/update-category-action";
import { Button, ButtonLink } from '@/components/ui/Button';
import { useTransition, useState } from "react";
import { toast } from "react-toastify";

import ConfirmModal from "@/components/ui/ConfirmModal";

export default function CategoryActions({ id }: { id: number }) {
  const [pending, startTransition] = useTransition();
  const [showConfirm, setShowConfirm] = useState(false);

  const onDelete = () => setShowConfirm(true);

  const handleConfirm = () => {
    setShowConfirm(false);
    startTransition(async () => {
      try {
        await deleteCategory(id);
        toast.success("Categoría eliminada");
      } catch (e: any) {
        const msg = e?.message || "No se pudo eliminar";
        toast.error(msg);
      }
    });
  };

  return (
    <div className="flex items-center gap-2 justify-end">
      <ButtonLink href={`/admin/categories/${id}/edit`} variant="secondary" size="sm" className="!h-auto py-1 px-2 text-xs">Editar</ButtonLink>
      <Button
        onClick={onDelete}
        disabled={pending}
        variant="danger"
        size="sm"
        className="!h-auto py-1 px-2 text-xs"
      >
        Eliminar
      </Button>
      <ConfirmModal
        open={showConfirm}
        title="Confirmar eliminación"
        message="¿Estás seguro de eliminar esta categoría? Esta acción no se puede deshacer."
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        onCancel={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        variant="danger"
      />
    </div>
  );
}
