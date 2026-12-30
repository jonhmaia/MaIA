"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { loadStripe } from "@stripe/stripe-js/pure";
import type { Stripe, StripeCardNumberElement, StripeElementStyle } from "@stripe/stripe-js";
import { abrirCartao } from "@/lib/actions/pagar";
import { reais } from "@/lib/cobranca/tipos";
import Erro from "./Erro";

const CAMPOS = [
  { tipo: "cardNumber", rotulo: "Número do cartão", largo: true },
  { tipo: "cardExpiry", rotulo: "Validade", largo: false },
  { tipo: "cardCvc", rotulo: "Código de segurança", largo: false },
] as const;
type Tipo = (typeof CAMPOS)[number]["tipo"];

/** "incomplete_cvc" e afins dizem em que campo está o problema */
const CAMPO_DO_ERRO: Record<string, Tipo> = { number: "cardNumber", expiry: "cardExpiry", cvc: "cardCvc" };

/** Os campos moram em iframes da Stripe e não enxergam os tokens: as cores vão já resolvidas */
function estilo(): StripeElementStyle {
  const token = (nome: string) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  return {
    base: {
      color: token("--ink"),
      iconColor: token("--muted"),
      fontFamily: "Figtree, system-ui, sans-serif",
      fontSize: "17px",
      "::placeholder": { color: token("--muted") },
    },
    invalid: { color: token("--danger"), iconColor: token("--danger") },
  };
}

/**
 * Número, validade e código são digitados em campos da própria Stripe, um em cada moldura nossa.
 * O dado do cartão nunca passa pelo servidor da MaIA.
 */
export default function Cartao({ codigo, valor, chave }: { codigo: string; valor: number; chave: string }) {
  const router = useRouter();
  const caixas = useRef<Partial<Record<Tipo, HTMLDivElement | null>>>({});
  const motor = useRef<{ stripe: Stripe; numero: StripeCardNumberElement } | null>(null);
  const focar = useRef<Partial<Record<Tipo, () => void>>>({});

  const [pronto, setPronto] = useState(false);
  const [nome, setNome] = useState("");
  const [faltas, setFaltas] = useState<Partial<Record<Tipo | "nome", string>>>({});
  const [erro, setErro] = useState<string>();
  const [indo, setIndo] = useState(false);

  useEffect(() => {
    let vivo = true;
    let limpar = () => {};
    loadStripe(chave, { locale: "pt-BR" })
      .then((stripe) => {
        if (!vivo || !stripe) return;
        const grupo = stripe.elements({
          locale: "pt-BR",
          fonts: [{ cssSrc: "https://fonts.googleapis.com/css2?family=Figtree:wght@400&display=swap" }],
        });
        const opcoes = { style: estilo(), classes: { focus: "emFoco", invalid: "comErro" } };
        const numero = grupo.create("cardNumber", { ...opcoes, showIcon: true });
        const validade = grupo.create("cardExpiry", opcoes);
        const cvc = grupo.create("cardCvc", opcoes);
        const falta = (tipo: Tipo) => (evento: { error?: { message: string } }) =>
          setFaltas((antes) => ({ ...antes, [tipo]: evento.error?.message }));
        numero.on("change", falta("cardNumber"));
        validade.on("change", falta("cardExpiry"));
        cvc.on("change", falta("cardCvc"));
        numero.on("ready", () => vivo && setPronto(true));
        const recomecar = () => setErro(undefined);
        numero.on("focus", recomecar);
        validade.on("focus", recomecar);
        cvc.on("focus", recomecar);
        numero.mount(caixas.current.cardNumber!);
        validade.mount(caixas.current.cardExpiry!);
        cvc.mount(caixas.current.cardCvc!);
        focar.current = { cardNumber: () => numero.focus(), cardExpiry: () => validade.focus(), cardCvc: () => cvc.focus() };
        motor.current = { stripe, numero };

        const tema = new MutationObserver(() => {
          const style = estilo();
          numero.update({ style });
          validade.update({ style });
          cvc.update({ style });
        });
        tema.observe(document.documentElement, { attributeFilter: ["data-theme"] });
        limpar = () => {
          tema.disconnect();
          motor.current = null;
          for (const el of [numero, validade, cvc]) el.destroy();
        };
      })
      .catch(() => vivo && setErro("Os campos do cartão não carregaram. Confira a conexão, desative bloqueadores e atualize a página."));
    return () => {
      vivo = false;
      limpar();
    };
  }, [chave]);

  async function pagar(event: FormEvent) {
    event.preventDefault();
    if (indo || !motor.current) return;
    if (nome.trim().length < 3) {
      setFaltas((antes) => ({ ...antes, nome: "Escreva o nome como está no cartão." }));
      document.getElementById("cartao-nome")?.focus();
      return;
    }
    setErro(undefined);
    setIndo(true);
    try {
      const { segredo, erro: recusa } = await abrirCartao(codigo);
      if (!segredo) {
        setErro(recusa);
        return;
      }
      const { stripe, numero } = motor.current;
      const { error } = await stripe.confirmCardPayment(segredo, {
        payment_method: { card: numero, billing_details: { name: nome.trim() } },
      });
      if (!error) {
        router.refresh();
        return;
      }
      const tipo = error.type === "validation_error" ? CAMPO_DO_ERRO[error.code?.split("_")[1] ?? ""] : undefined;
      if (tipo) {
        setFaltas((antes) => ({ ...antes, [tipo]: error.message }));
        focar.current[tipo]?.();
        return;
      }
      // Só recusa e autenticação do banco trazem texto da Stripe feito para o cliente; o resto é técnico
      const doCliente = error.type === "card_error" || error.type === "validation_error" || error.code?.endsWith("authentication_failure");
      setErro((doCliente && error.message) || "O pagamento não passou agora. Tente de novo ou escolha outra forma.");
    } catch {
      setErro("A conexão falhou. Atualize a página para ver se o pagamento entrou antes de tentar de novo.");
    } finally {
      setIndo(false);
    }
  }

  return (
    <form noValidate onSubmit={pagar}>
      <div className="campos">
        <div className="campo campoLargo">
          <label htmlFor="cartao-nome">Nome no cartão</label>
          <input
            id="cartao-nome"
            value={nome}
            autoComplete="cc-name"
            maxLength={120}
            required
            aria-invalid={faltas.nome ? true : undefined}
            aria-describedby="erro-cartao-nome"
            onChange={(event) => {
              setNome(event.target.value);
              setFaltas((antes) => ({ ...antes, nome: undefined }));
            }}
          />
          <Erro id="erro-cartao-nome">{faltas.nome}</Erro>
        </div>
        {CAMPOS.map(({ tipo, rotulo, largo }) => (
          <div key={tipo} className={`campo${largo ? " campoLargo" : ""}`}>
            <label onClick={() => focar.current[tipo]?.()}>{rotulo}</label>
            <div
              className="campoStripe"
              ref={(el) => {
                caixas.current[tipo] = el;
              }}
            />
            <Erro>{faltas[tipo]}</Erro>
          </div>
        ))}
      </div>
      <Erro>{erro}</Erro>
      <button type="submit" className="botao botaoCheio" aria-disabled={indo || !pronto || undefined}>
        {indo ? "Pagando…" : `Pagar ${reais(valor)}`}
      </button>
    </form>
  );
}
