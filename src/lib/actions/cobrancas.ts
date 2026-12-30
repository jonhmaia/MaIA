"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import Stripe from "stripe";
import { exigirAdmin } from "@/lib/admin";
import { liberarCobranca } from "@/lib/cobranca/agente";
import { cancelarCobranca, criarCobranca, verCobranca, type NovaCobranca } from "@/lib/cobranca/servidor";
import { BOLETO_MAX, BOLETO_MIN, centavos, FORMAS, hoje } from "@/lib/cobranca/tipos";
import { enviarCobranca } from "@/lib/email/cobranca";
import { envioDireto } from "@/lib/email/enviar";

export type EstadoForm = { erro?: string } | undefined;

const FORMA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function ler(form: FormData): NovaCobranca | string {
  const campo = (nome: string, max: number) => String(form.get(nome) ?? "").trim().slice(0, max);
  const valor = centavos(campo("valor", 20));
  const formas = FORMAS.filter((f) => form.getAll("formas").includes(f));
  const nova = {
    cliente: campo("cliente", 120),
    email: campo("email", 200),
    descricao: campo("descricao", 300),
    vencimento: campo("vencimento", 10),
  };

  if (!nova.cliente) return "Escreva o nome do cliente.";
  if (!FORMA_EMAIL.test(nova.email)) return "Confira o e-mail do cliente.";
  if (!nova.descricao) return "Escreva o que está sendo cobrado.";
  if (valor === null) return "Confira o valor. Exemplo: 4.800,00";
  if (valor < 100) return "O valor mínimo é R$ 1,00.";
  if (nova.vencimento && !(/^\d{4}-\d\d-\d\d$/.test(nova.vencimento) && nova.vencimento >= hoje())) {
    return "O vencimento precisa ser hoje ou depois.";
  }
  if (formas.length === 0) return "Marque pelo menos uma forma de pagamento.";
  if (formas.length === 1 && formas[0] === "boleto" && (valor < BOLETO_MIN || valor > BOLETO_MAX)) {
    return "Boleto vai de R$ 5,00 a R$ 49.999,99. Marque outra forma também.";
  }
  return { ...nova, valor, formas };
}

export async function criarCobrancaAction(_antes: EstadoForm, form: FormData): Promise<EstadoForm> {
  await exigirAdmin();
  const nova = ler(form);
  if (typeof nova === "string") return { erro: nova };

  let aviso = "criada";
  let fora = "";
  try {
    const c = await criarCobranca(nova);
    if (c.formas.length === 0) return { erro: "Nenhuma das formas marcadas aceita este valor. Marque outra." };
    fora = nova.formas.filter((f) => !c.formas.includes(f)).join(",");
    if (form.get("enviar") === "on" && envioDireto()) aviso = (await enviarCobranca(c, "primeira")) ? "enviada" : "sem-email";
  } catch (erro) {
    if (!(erro instanceof Stripe.errors.StripeError)) throw erro;
    console.error("[cobrancas]", erro.type, erro.code ?? "", erro.message);
    return { erro: `A Stripe recusou a cobrança: ${erro.message}` };
  }
  redirect(`/admin/cobrancas?aviso=${aviso}${fora ? `&fora=${fora}` : ""}`);
}

export async function enviarCobrancaAction(codigo: string): Promise<{ erro?: string }> {
  await exigirAdmin();
  const c = await verCobranca(codigo);
  if (!c || c.estado === "paga" || c.estado === "cancelada") return { erro: "Esta cobrança não está mais aberta." };
  if (c.estado === "conferencia") return { erro: "Libere a cobrança antes de enviar." };
  // Um reenvio por minuto: segura o clique duplo sem travar quem quer lembrar o cliente
  return (await enviarCobranca(c, String(Math.floor(Date.now() / 60_000)))) ? {} : { erro: "O e-mail não saiu. Copie o link e mande por outro canal." };
}

/** O agente cria, uma pessoa libera: é o passo que ele não consegue dar sozinho */
export async function liberarCobrancaAction(codigo: string): Promise<{ erro?: string; certo?: string }> {
  await exigirAdmin();
  try {
    const feito = await liberarCobranca(codigo);
    refresh();
    if (!feito) return { erro: "Esta cobrança não espera mais liberação." };
    if (feito.enviada) return { certo: "Liberada e enviada por e-mail." };
    return { certo: feito.pediuEnvio ? "Liberada, mas o e-mail não saiu. Copie o link." : "Liberada. O link já funciona." };
  } catch (erro) {
    if (!(erro instanceof Stripe.errors.StripeError)) throw erro;
    console.error("[cobrancas]", erro.type, erro.code ?? "", erro.message);
    return { erro: "A Stripe não respondeu. Tente de novo." };
  }
}

export async function cancelarCobrancaAction(codigo: string): Promise<{ erro?: string }> {
  await exigirAdmin();
  try {
    await cancelarCobranca(codigo);
  } catch (erro) {
    if (!(erro instanceof Stripe.errors.StripeError)) throw erro;
    console.error("[cobrancas]", erro.type, erro.code ?? "", erro.message);
    return { erro: "Não dá para cancelar agora. Boleto emitido só fecha depois que vence, e cobrança paga precisa de reembolso na Stripe." };
  }
  refresh();
  return {};
}
