import { notFound } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import ProjetoForm from "../ProjetoForm";

export default async function EditarProjetoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const projetoId = Number(id);

  if (!Number.isFinite(projetoId)) {
    notFound();
  }

  const supabase = await createSupabaseServer();
  const { data: projeto } = await supabase
    .from("projetos_maia")
    .select("*")
    .eq("id", projetoId)
    .maybeSingle();

  if (!projeto) {
    notFound();
  }

  return (
    <div className="adminContainer">
      <div className="adminPageHead">
        <div>
          <h1>Editar projeto</h1>
          <p>{projeto.marca}</p>
        </div>
      </div>

      <ProjetoForm projeto={projeto} />
    </div>
  );
}
