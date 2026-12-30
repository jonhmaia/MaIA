"use client";

import Wordmark from "@/app/Wordmark";

export default function ErroCobranca({ unstable_retry }: { unstable_retry: () => void }) {
  return (
    <main className="pagarVazio">
      <Wordmark />
      <h1>Não conseguimos abrir a cobrança.</h1>
      <p>A conexão com o sistema de pagamento falhou. Nada foi cobrado agora.</p>
      <button type="button" className="botao botaoCheio" onClick={() => unstable_retry()}>
        Tentar de novo
      </button>
    </main>
  );
}
