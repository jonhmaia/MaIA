import Wordmark from "@/app/Wordmark";
import { EMAIL } from "@/content/conversa";

export default function CobrancaNaoEncontrada() {
  return (
    <main className="pagarVazio">
      <Wordmark />
      <h1>Não achamos esta cobrança.</h1>
      <p>
        Confira se o link veio inteiro. Se o problema continuar, escreva para{" "}
        <a className="ligacao" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        .
      </p>
    </main>
  );
}
