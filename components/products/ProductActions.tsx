"use client";
import { useTransition, useState } from "react";
import { toast } from "react-toastify";
import { deleteProduct } from "@/actions/update-product-actions";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { Button, ButtonLink } from '@/components/ui/Button'

export default function ProductActions({ id }: { id: number }) {
  const [pending, startTransition] = useTransition();
  const [showConfirm, setShowConfirm] = useState(false);

  const onDelete = () => setShowConfirm(true);

  const handleConfirm = () => {
    setShowConfirm(false);
    startTransition(async () => {
      try {
        await deleteProduct(id);
        toast.success("Producto eliminado");
      } catch (e: any) {
        const msg = e?.message || "No se pudo eliminar";
        toast.error(msg);
      }
    });
  };

  return (
    <div className="flex items-center gap-2 justify-end">
      <ButtonLink href={`/admin/products/${id}/edit`} variant="secondary" size="sm" className="!h-auto py-1 px-2 text-xs">Editar</ButtonLink>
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
        message="¿Estás seguro de eliminar este producto? Esta acción no se puede deshacer."
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        onCancel={() => setShowConfirm(false)}
        onConfirm={handleConfirm}
        variant="danger"
      />
    </div>
  );
}
