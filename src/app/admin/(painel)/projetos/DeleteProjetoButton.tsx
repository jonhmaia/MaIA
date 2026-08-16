"use client";

import { deleteProjetoAction } from "@/lib/actions/projetos";

type DeleteProjetoButtonProps = {
  id: number;
  marca: string;
};

export default function DeleteProjetoButton({ id, marca }: DeleteProjetoButtonProps) {
  return (
    <form
      action={deleteProjetoAction}
      onSubmit={(event) => {
        if (!window.confirm(`Excluir o projeto "${marca}"? Essa ação não pode ser desfeita.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="adminDangerButton" type="submit">
        Excluir
      </button>
    </form>
  );
}
