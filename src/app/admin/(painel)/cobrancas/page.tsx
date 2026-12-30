import Link from "next/link";
import { listarCobrancas } from "@/lib/cobranca/servidor";
import { dia, diaDe, FORMAS, NOME_ESTADO, NOME_FORMA, reais, type Forma } from "@/lib/cobranca/tipos";
import { envioDireto } from "@/lib/email/enviar";
import { SITE } from "@/lib/email/modelo";
import Acoes from "./Acoes";
import Falta, { oQueFalta } from "./Falta";

const AVISOS: Record<string, string> = {
  criada: "Cobrança criada. Copie o link e mande para o cliente.",
  enviada: "Cobrança criada e enviada por e-mail.",
  "sem-email": "Cobrança criada, mas o e-mail não saiu. Copie o link e mande por outro canal.",
};

export default async function CobrancasPage({ searchParams }: PageProps<"/admin/cobrancas">) {
  const falta = await oQueFalta();
  if (falta) return <Falta {...falta} />;

  const { aviso, antes, fora } = await searchParams;
  const { itens, proxima } = await listarCobrancas(typeof antes === "string" && /^pi_\w+$/.test(antes) ? antes : undefined);
  const recado = typeof aviso === "string" ? AVISOS[aviso] : undefined;
  const cortadas = FORMAS.filter((f) => typeof fora === "string" && fora.split(",").includes(f)).map((f) => NOME_FORMA[f]);

  return (
    <div className="adminContainer">
      <div className="adminPageHead">
        <div>
          <h1>Cobranças</h1>
          <p>Cada cobrança tem uma página de pagamento própria. O estado vem direto da Stripe.</p>
        </div>
        <Link className="botao botaoCheio" href="/admin/cobrancas/nova">
          Nova cobrança
        </Link>
      </div>

      {recado ? (
        <p className="adminAviso" role="status">
          {recado}
          {cortadas.length > 0 ? ` Ficou de fora, porque a Stripe não aceita para este valor ou conta: ${cortadas.join(", ")}.` : null}
        </p>
      ) : null}

      {itens.length > 0 ? (
        <ul className="cobrancas">
          {itens.map((c) => (
            <li key={c.codigo}>
              <div className="cobrancaQuem">
                <strong>{c.cliente}</strong>
                <span>{c.descricao}</span>
                {c.agente ? <span>Criada pelo agente, para {c.email}</span> : null}
              </div>
              <div className="cobrancaValor">
                <strong>{reais(c.valor)}</strong>
                <span>
                  {c.pagamento
                    ? `${NOME_FORMA[c.pagamento.forma as Forma] ?? "Pago"}, ${diaDe(c.pagamento.em)}`
                    : c.vencimento
                      ? `Vence em ${dia(c.vencimento)}`
                      : `Criada em ${diaDe(c.criada)}`}
                </span>
              </div>
              <span className={`adminBadge${c.estado === "paga" ? " adminBadgeOn" : ""}`}>{NOME_ESTADO[c.estado]}</span>
              <Acoes
                codigo={c.codigo}
                cliente={c.cliente}
                link={`${SITE}/pagar/${c.codigo}`}
                aberta={c.estado !== "paga" && c.estado !== "cancelada" && c.estado !== "conferencia"}
                cancelavel={c.estado === "aberta" || c.estado === "pix" || c.estado === "conferencia"}
                liberar={c.estado === "conferencia" ? `Liberar ${reais(c.valor)} para ${c.cliente}, ${c.email}?` : ""}
                email={envioDireto() ? c.email : ""}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="adminEmpty">
          <h2>{antes ? "Nada mais antigo por aqui" : "Nenhuma cobrança ainda"}</h2>
          <p>Crie a primeira: cliente, valor e formas de pagamento. O link sai na hora.</p>
          <Link className="botao botaoCheio" href="/admin/cobrancas/nova">
            Criar cobrança
          </Link>
        </div>
      )}

      {proxima ? (
        <p className="adminMais">
          <Link className="adminGhostLink" href={`/admin/cobrancas?antes=${proxima}`}>
            Ver mais antigas
          </Link>
        </p>
      ) : null}
    </div>
  );
}
