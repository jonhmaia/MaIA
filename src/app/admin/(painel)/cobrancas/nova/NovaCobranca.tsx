"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { criarCobrancaAction, type EstadoForm } from "@/lib/actions/cobrancas";
import { FORMAS, NOME_FORMA, type Forma } from "@/lib/cobranca/tipos";

const DICA: Record<Forma, string> = {
  pix: "Some da página quando o valor passa do limite da conta na Stripe, em geral perto de US$ 3.000.",
  boleto: "De R$ 5,00 a R$ 49.999,99.",
  card: "À vista, sem parcelamento.",
};

type Campos = { cliente: string; email: string; descricao: string; valor: string; vencimento: string };

export default function NovaCobranca({ hoje, comEmail }: { hoje: string; comEmail: boolean }) {
  const [estado, acao, indo] = useActionState<EstadoForm, FormData>(criarCobrancaAction, undefined);
  // Controlados: o React limpa o formulário depois da ação, e um erro não pode apagar o que foi digitado
  const [v, setV] = useState<Campos>({ cliente: "", email: "", descricao: "", valor: "", vencimento: "" });
  const [formas, setFormas] = useState<Forma[]>([...FORMAS]);
  const [enviar, setEnviar] = useState(false);

  const ligar = (nome: keyof Campos) => ({
    className: "fieldInput",
    id: nome,
    name: nome,
    value: v[nome],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [nome]: event.target.value }),
  });

  return (
    <form className="adminForm" action={acao}>
      <section className="formPanel" aria-label="Dados da cobrança">
        <div className="formGrid">
          <div className="formField">
            <label className="fieldLabel" htmlFor="cliente">
              Cliente
            </label>
            <input {...ligar("cliente")} maxLength={120} placeholder="Pessoa ou empresa" required />
          </div>
          <div className="formField">
            <label className="fieldLabel" htmlFor="email">
              E-mail do cliente
            </label>
            <input {...ligar("email")} type="email" maxLength={200} required />
            <p className="fieldHint">O recibo vai para este endereço.</p>
          </div>
          <div className="formField">
            <label className="fieldLabel" htmlFor="valor">
              Valor em reais
            </label>
            <input {...ligar("valor")} inputMode="decimal" placeholder="4.800,00" required />
          </div>
          <div className="formField">
            <label className="fieldLabel" htmlFor="vencimento">
              Vencimento (opcional)
            </label>
            <input {...ligar("vencimento")} type="date" min={hoje} />
            <p className="fieldHint">Define a validade do boleto. O link continua aceitando pagamento depois.</p>
          </div>
        </div>
        <div className="formField">
          <label className="fieldLabel" htmlFor="descricao">
            O que está sendo cobrado
          </label>
          <input {...ligar("descricao")} maxLength={300} placeholder="Ex.: primeira parcela do site institucional" required />
          <p className="fieldHint">O cliente lê este texto na página e no recibo.</p>
        </div>
      </section>

      <section className="formPanel" aria-labelledby="titulo-formas">
        <h2 id="titulo-formas">Formas de pagamento</h2>
        <div className="cobrancaFormas">
          {FORMAS.map((f) => (
            <label key={f} className="switchField">
              <input
                type="checkbox"
                name="formas"
                value={f}
                checked={formas.includes(f)}
                onChange={() => setFormas(formas.includes(f) ? formas.filter((x) => x !== f) : [...formas, f])}
              />
              <span className="switchTrack" aria-hidden="true" />
              <span>
                {NOME_FORMA[f]}
                <small>{DICA[f]}</small>
              </span>
            </label>
          ))}
        </div>
      </section>

      {comEmail ? (
        <label className="switchField">
          <input type="checkbox" name="enviar" checked={enviar} onChange={() => setEnviar(!enviar)} />
          <span className="switchTrack" aria-hidden="true" />
          <span>
            Enviar o link por e-mail ao criar
            <small>Desligado, você copia o link e manda por onde quiser.</small>
          </span>
        </label>
      ) : null}

      {estado?.erro ? (
        <p className="formError" role="alert">
          {estado.erro}
        </p>
      ) : null}

      <div className="formActions">
        <Link className="botao botaoLinha" href="/admin/cobrancas">
          Voltar
        </Link>
        <button className="botao botaoCheio" type="submit" disabled={indo}>
          {indo ? "Criando…" : "Criar cobrança"}
        </button>
      </div>
    </form>
  );
}
