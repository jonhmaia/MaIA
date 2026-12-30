"use client";

import { useState, useTransition } from "react";
import { cancelarCobrancaAction, enviarCobrancaAction, liberarCobrancaAction } from "@/lib/actions/cobrancas";

type Props = {
  codigo: string;
  cliente: string;
  link: string;
  aberta: boolean;
  cancelavel: boolean;
  email: string;
  /** Pergunta de confirmação quando o agente criou e falta liberar */
  liberar: string;
};

export default function Acoes({ codigo, cliente, link, aberta, cancelavel, email, liberar }: Props) {
  const [recado, setRecado] = useState("");
  const [indo, ir] = useTransition();

  const rodar = (acao: (codigo: string) => Promise<{ erro?: string; certo?: string }>, certo: string) =>
    ir(async () => {
      const r: { erro?: string; certo?: string } = await acao(codigo).catch(() => ({ erro: "A conexão falhou. Tente de novo." }));
      setRecado(r.erro ?? r.certo ?? certo);
    });

  return (
    <div className="cobrancaAcoes">
      {liberar ? (
        <button
          type="button"
          className="botao botaoCheio"
          disabled={indo}
          onClick={() => window.confirm(liberar) && rodar(liberarCobrancaAction, "Liberada.")}
        >
          Liberar
        </button>
      ) : null}
      {aberta ? (
        <button
          type="button"
          className="adminGhostButton"
          onClick={() =>
            navigator.clipboard.writeText(link).then(
              () => setRecado("Link copiado."),
              () => setRecado(link),
            )
          }
        >
          Copiar link
        </button>
      ) : null}
      {liberar ? null : (
        <a className="adminGhostLink" href={link} target="_blank" rel="noreferrer">
          Abrir
        </a>
      )}
      {aberta && email ? (
        <button
          type="button"
          className="adminGhostButton"
          disabled={indo}
          onClick={() => window.confirm(`Enviar a cobrança para ${email}?`) && rodar(enviarCobrancaAction, `Enviada para ${email}.`)}
        >
          Enviar por e-mail
        </button>
      ) : null}
      {cancelavel ? (
        <button
          type="button"
          className="adminDangerButton"
          disabled={indo}
          onClick={() =>
            window.confirm(`Cancelar a cobrança de ${cliente}? O link deixa de aceitar pagamento.`) &&
            rodar(cancelarCobrancaAction, "Cobrança cancelada.")
          }
        >
          Cancelar
        </button>
      ) : null}
      <span className="cobrancaRecado" role="status">
        {recado}
      </span>
    </div>
  );
}
