import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import ThemeToggle from "@/app/ThemeToggle";
import Wordmark from "@/app/Wordmark";
import { EMAIL } from "@/content/conversa";
import { verCobranca } from "@/lib/cobranca/servidor";
import { dia, reais } from "@/lib/cobranca/tipos";
import { stripePronta } from "@/lib/stripe";
import Pagamento from "./Pagamento";

const TITULO = "Pagamento | MaIA";
const DESCRICAO = "Página de pagamento da MaIA Inteligência Artificial.";

// O valor e o cliente ficam fora da prévia: o link circula em conversas de WhatsApp
export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  robots: { index: false, follow: false },
  openGraph: {
    title: TITULO,
    description: DESCRICAO,
    type: "website",
    locale: "pt_BR",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "maia: noite de lua cheia no cerrado goiano" }],
  },
};

const buscar = cache(verCobranca);

export default async function PaginaPagamento({ params }: PageProps<"/pagar/[codigo]">) {
  const { codigo } = await params;
  const c = stripePronta() ? await buscar(codigo) : null;
  if (!c) notFound();

  // Nenhum dado aparece antes de alguém da MaIA conferir o que o agente escreveu
  if (c.estado === "conferencia") {
    return (
      <main className="pagarVazio">
        <Wordmark />
        <h1>Estamos conferindo esta cobrança.</h1>
        <p>
          O pagamento abre neste mesmo link assim que a MaIA liberar. Dúvidas? Escreva para{" "}
          <a className="ligacao" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          .
        </p>
      </main>
    );
  }

  return (
    <div className="pagar">
      <header className="pagarCena">
        <div className="pagarGravura" aria-hidden="true">
          <i />
        </div>
        {/* <a> e não <Link>: a política de segurança desta página é só dela, e o site precisa abrir do zero */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="pagarMarca" href="/" aria-label="maia, ir para o site">
          <Wordmark />
        </a>
        <div className="pagarResumo">
          <p>{c.cliente}</p>
          <h1>{reais(c.valor)}</h1>
          <p className="pagarDescricao">{c.descricao}</p>
          {c.vencimento && c.estado !== "paga" && c.estado !== "cancelada" ? <p>Vencimento: {dia(c.vencimento)}</p> : null}
        </div>
      </header>

      <main className="pagarLado">
        <div className="pagarTopo">
          <ThemeToggle />
        </div>
        <Pagamento c={c} chave={process.env.STRIPE_PUBLISHABLE_KEY ?? ""} />
        <footer className="pagarPe">
          <p>
            Pagamento processado pela Stripe. Dúvidas?{" "}
            <a className="ligacao" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
