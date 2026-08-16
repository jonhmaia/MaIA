import Link from "next/link";
import { createSupabaseServer } from "@/lib/supabase/server";
import DeleteProjetoButton from "./projetos/DeleteProjetoButton";

export default async function AdminHomePage() {
  const supabase = await createSupabaseServer();

  const { data: projetos, error } = await supabase
    .from("projetos_maia")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <div className="adminContainer">
      <div className="adminPageHead">
        <div>
          <h1>Projetos do site</h1>
          <p>Cases exibidos na seção “Projetos” da página inicial.</p>
        </div>
        <Link className="pillButton pillButtonLight" href="/admin/projetos/novo">
          Novo projeto
        </Link>
      </div>

      {error ? (
        <p className="formError" role="alert">
          Não foi possível carregar os projetos: {error.message}
        </p>
      ) : null}

      {projetos && projetos.length > 0 ? (
        <ul className="adminList">
          {projetos.map((projeto) => (
            <li className="adminListItem" key={projeto.id}>
              <div className="adminListMedia" aria-hidden="true">
                {projeto.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={projeto.logo_url} alt="" />
                ) : (
                  <span>{projeto.marca.slice(0, 2).toUpperCase()}</span>
                )}
              </div>

              <div className="adminListInfo">
                <strong>{projeto.marca}</strong>
                <span>{projeto.dominio_mercado ?? "Sem domínio informado"}</span>
              </div>

              <div className="adminListMeta">
                <span className={`adminBadge${projeto.is_active ? " adminBadgeOn" : ""}`}>
                  {projeto.is_active ? "Publicado" : "Rascunho"}
                </span>
                <span className="adminBadge">
                  {projeto.media_type === "site" ? "Embed do site" : "Imagem"}
                </span>
                <span className="adminOrder">Ordem {projeto.display_order}</span>
              </div>

              <div className="adminListActions">
                <Link className="adminGhostButton" href={`/admin/projetos/${projeto.id}`}>
                  Editar
                </Link>
                <DeleteProjetoButton id={projeto.id} marca={projeto.marca} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="adminEmpty">
          <h2>Nenhum projeto cadastrado ainda</h2>
          <p>
            Cadastre o primeiro case: marca, domínio do mercado, desafio, solução, resultado e a
            mídia (embed do site ou imagem ilustrativa).
          </p>
          <Link className="pillButton pillButtonMint" href="/admin/projetos/novo">
            Cadastrar primeiro projeto
          </Link>
        </div>
      )}
    </div>
  );
}
