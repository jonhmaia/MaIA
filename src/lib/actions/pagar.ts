"use server";

import { refresh } from "next/cache";
import Stripe from "stripe";
import { emitirBoleto, emitirPix, reabrir, segredoDoCartao } from "@/lib/cobranca/servidor";
import { conferirPagador, soDocumento, type FaltasPagador, type Pagador } from "@/lib/cobranca/tipos";
import { SITE } from "@/lib/email/modelo";
import { ipDoPedido, passou } from "@/lib/limite";

/** Ações públicas: quem tem o link da cobrança pode chamar. O código é conferido em cada uma */
export type Resposta = { erro?: string; faltas?: FaltasPagador };

const FECHADA = "Esta cobrança mudou de situação. Atualize a página para ver como ela está.";
const LIMITE = "Foram muitas tentativas seguidas. Espere um pouco e tente de novo.";

const RECUSAS: Record<string, string> = {
  amount_too_large: "O valor passa do limite desta forma de pagamento. Escolha outra.",
  amount_too_small: "O valor é menor que o mínimo desta forma de pagamento. Escolha outra.",
  payment_method_unactivated: "Esta forma de pagamento não está disponível agora. Escolha outra.",
  payment_method_not_available: "Esta forma de pagamento está fora do ar. Tente em alguns minutos ou escolha outra.",
  payment_method_provider_timeout: "O banco demorou a responder. Tente de novo.",
};

/** O motivo técnico fica no log; o cliente lê o que pode fazer */
function explicar(erro: unknown): Resposta {
  if (!(erro instanceof Stripe.errors.StripeError)) throw erro;
  console.error("[pagar]", erro.type, erro.code ?? "", erro.param ?? "", erro.requestId ?? "");
  const { code = "", param = "" } = erro;
  if (code === "tax_id_invalid" || param.includes("tax_id")) {
    return { faltas: { documento: "Este CPF ou CNPJ não foi aceito. Confira os números." } };
  }
  if (code === "postal_code_invalid" || param.includes("postal_code")) return { faltas: { cep: "Este CEP não foi aceito." } };
  return { erro: RECUSAS[code] ?? "Não deu certo agora. Tente de novo ou escolha outra forma de pagamento." };
}

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const liberado = async () => passou(`pagar:${await ipDoPedido()}`, 40);
const voltar = (codigo: string) => `${SITE}/pagar/${codigo}`;

export async function gerarPix(codigo: string): Promise<Resposta> {
  if (!(await liberado())) return { erro: LIMITE };
  try {
    const certo = await emitirPix(String(codigo), voltar(codigo));
    refresh();
    return certo ? {} : { erro: FECHADA };
  } catch (erro) {
    return explicar(erro);
  }
}

export async function gerarBoleto(codigo: string, dados: Pagador): Promise<Resposta> {
  if (!(await liberado())) return { erro: LIMITE };
  const pagador: Pagador = {
    nome: texto(dados?.nome, 120),
    documento: soDocumento(texto(dados?.documento, 24)),
    cep: texto(dados?.cep, 12).replace(/\D/g, ""),
    endereco: texto(dados?.endereco, 160),
    cidade: texto(dados?.cidade, 80),
    uf: texto(dados?.uf, 2),
  };
  const faltas = conferirPagador(pagador);
  if (Object.keys(faltas).length > 0) return { faltas };
  try {
    const certo = await emitirBoleto(String(codigo), pagador, voltar(codigo));
    refresh();
    return certo ? {} : { erro: FECHADA };
  } catch (erro) {
    return explicar(erro);
  }
}

/** O segredo só sai quando a pessoa aperta pagar, e só serve para esta cobrança */
export async function abrirCartao(codigo: string): Promise<Resposta & { segredo?: string }> {
  if (!(await liberado())) return { erro: LIMITE };
  try {
    const segredo = await segredoDoCartao(String(codigo));
    if (segredo) return { segredo };
    refresh();
    return { erro: FECHADA };
  } catch (erro) {
    return explicar(erro);
  }
}

export async function trocarForma(codigo: string): Promise<Resposta> {
  if (!(await liberado())) return { erro: LIMITE };
  try {
    await reabrir(String(codigo));
    refresh();
    return {};
  } catch (erro) {
    return explicar(erro);
  }
}
