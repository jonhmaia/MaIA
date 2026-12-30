import "server-only";
import { randomBytes, timingSafeEqual } from "node:crypto";
import Stripe from "stripe";
import { encode } from "uqr";
import { cartaoPronto, stripe } from "@/lib/stripe";
import { FORMAS, hoje, type Cobranca, type Estado, type Forma, type Pagador, type Qr } from "./tipos";

/**
 * A Stripe é o único lugar onde a cobrança existe: cada uma é um PaymentIntent, com os dados da
 * MaIA em `metadata`. Assim o estado que a página mostra é sempre o do dinheiro, sem banco no meio.
 *
 * O link leva o id do primeiro PaymentIntent e uma chave sorteada: id sozinho não abre nada.
 */
type Intencao = Stripe.PaymentIntent;

const ORIGEM = "maia";
const DIA = 24 * 60 * 60 * 1000;
const PIX_SEGUNDOS = 60 * 60;
const ABRIR = { expand: ["latest_charge"] };

const igual = (a = "", b = "") => {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
};

const codigoDe = (pi: Intencao) => `${(pi.metadata.raiz || pi.id).slice(3)}-${pi.metadata.chave}`;
export const daMaia = (pi: Intencao) => pi.metadata.origem === ORIGEM && Boolean(pi.metadata.chave);

async function abrir(codigo: string): Promise<Intencao | null> {
  const partes = /^([A-Za-z0-9]{10,64})-([\w-]{16})$/.exec(codigo);
  if (!partes) return null;
  let pi: Intencao;
  try {
    pi = await stripe().paymentIntents.retrieve(`pi_${partes[1]}`, ABRIR);
  } catch (erro) {
    if (erro instanceof Stripe.errors.StripeError && erro.code === "resource_missing") return null;
    throw erro;
  }
  if (!daMaia(pi) || !igual(pi.metadata.chave, partes[2])) return null;
  // Quem trocou de forma de pagamento deixou o Pix antigo cancelado e seguiu em outro PaymentIntent
  for (let i = 0; pi.status === "canceled" && pi.metadata.seguinte && i < 40; i++) {
    pi = await stripe().paymentIntents.retrieve(pi.metadata.seguinte, ABRIR);
  }
  return pi;
}

/** Criada por um agente e ainda não conferida por uma pessoa: existe, mas não abre nem recebe */
const emConferencia = (pi: Intencao) => pi.metadata.aprovacao === "pendente" && pi.status !== "canceled" && pi.status !== "succeeded";

function estadoDe(pi: Intencao): Estado {
  if (emConferencia(pi)) return "conferencia";
  switch (pi.status) {
    case "succeeded":
      return "paga";
    case "canceled":
      return "cancelada";
    case "processing":
      return "processando";
    case "requires_action":
      if (pi.next_action?.type === "pix_display_qr_code") return "pix";
      if (pi.next_action?.type === "boleto_display_details") return "boleto";
      return "aberta";
    default:
      return "aberta";
  }
}

/** Módulos do QR Code em um traço só, juntando os vizinhos da mesma linha */
function desenharQr(texto: string): Qr {
  const { data, size } = encode(texto, { ecc: "M", border: 0 });
  let traco = "";
  data.forEach((linha, y) => {
    for (let x = 0; x < size; x++) {
      if (!linha[x]) continue;
      const inicio = x;
      while (x < size && linha[x]) x++;
      traco += `M${inicio} ${y}h${x - inicio}v1h${inicio - x}z`;
    }
  });
  return { lado: size, traco };
}

/** Das formas pedidas, as que a Stripe aceita: ela tira sozinha as que não servem para o valor ou a conta */
const formasDe = (pi: Intencao) => {
  const pedidas = (pi.metadata.formas ?? "").split(",");
  return FORMAS.filter((f) => pedidas.includes(f) && pi.payment_method_types.includes(f) && (f !== "card" || cartaoPronto()));
};

export function traduzir(pi: Intencao): Cobranca {
  const agora = Date.now() / 1000;
  const estado = estadoDe(pi);
  const pix = estado === "pix" ? pi.next_action?.pix_display_qr_code : undefined;
  const boleto = estado === "boleto" ? pi.next_action?.boleto_display_details : undefined;
  const carga = typeof pi.latest_charge === "object" ? pi.latest_charge : null;
  const m = pi.metadata;

  return {
    codigo: codigoDe(pi),
    cliente: m.cliente ?? "",
    email: m.email ?? "",
    descricao: m.descricao ?? "",
    valor: pi.amount,
    vencimento: m.vencimento ?? "",
    criada: Number(m.inicio) || pi.created,
    formas: formasDe(pi),
    estado,
    agente: m.via === "agente",
    ...(pix ? { pix: { copia: pix.data, expira: pix.expires_at, expirou: pix.expires_at <= agora, qr: desenharQr(pix.data) } } : {}),
    ...(boleto
      ? {
          boleto: {
            numero: boleto.number ?? "",
            pdf: boleto.pdf ?? boleto.hosted_voucher_url ?? "",
            expira: boleto.expires_at ?? 0,
            expirou: (boleto.expires_at ?? Infinity) <= agora,
          },
        }
      : {}),
    ...(estado === "paga"
      ? { pagamento: { em: carga?.created ?? pi.created, forma: carga?.payment_method_details?.type ?? "" } }
      : {}),
  };
}

export async function verCobranca(codigo: string) {
  const pi = await abrir(codigo);
  return pi && traduzir(pi);
}

/** A cobrança com as anotações internas. Só para o servidor decidir: nunca vai para a tela nem para o agente */
export type Ficha = { c: Cobranca; dados: Record<string, string> };

export async function verFicha(codigo: string): Promise<Ficha | null> {
  const pi = await abrir(codigo);
  return pi && { c: traduzir(pi), dados: pi.metadata };
}

/** Uma ficha por cobrança: os PaymentIntents trocados no caminho somem, e pago vence os outros */
function juntar(intencoes: Intencao[]): Ficha[] {
  const fichas = new Map<string, Ficha>();
  for (const pi of intencoes) {
    if (!daMaia(pi) || (pi.status === "canceled" && pi.metadata.seguinte)) continue;
    const ficha = { c: traduzir(pi), dados: pi.metadata };
    if (!fichas.has(ficha.c.codigo) || ficha.c.estado === "paga") fichas.set(ficha.c.codigo, ficha);
  }
  return [...fichas.values()];
}

const LISTA = { limit: 100, expand: ["data.latest_charge"] };

/** As últimas 300, para as travas do agente. Quem ficou para trás conta como cliente desconhecido */
export const recentes = async () => juntar(await stripe().paymentIntents.list(LISTA).autoPagingToArray({ limit: 300 }));

export async function anotar(codigo: string, dados: Record<string, string>) {
  const pi = await abrir(codigo);
  if (pi) await stripe().paymentIntents.update(pi.id, { metadata: dados });
}

export type NovaCobranca = Pick<Cobranca, "cliente" | "email" | "descricao" | "valor" | "vencimento" | "formas">;

/** `extra.dados` vai junto em metadata; `extra.chave` é de idempotência e só serve para uma cobrança */
type Extra = { dados?: Record<string, string>; chave?: string };

export async function criarCobranca({ valor, formas, ...dados }: NovaCobranca, extra: Extra = {}) {
  const pi = await stripe().paymentIntents.create(
    {
      amount: valor,
      currency: "brl",
      allowed_payment_method_types: formas,
      description: `${dados.descricao} (${dados.cliente})`,
      metadata: { ...extra.dados, ...dados, formas: formas.join(","), origem: ORIGEM, chave: randomBytes(12).toString("base64url") },
    },
    extra.chave ? { idempotencyKey: extra.chave } : {},
  );
  const c = traduzir(pi);
  // Um link sem nenhuma forma de pagamento não serve para nada
  if (c.formas.length === 0) await stripe().paymentIntents.cancel(pi.id);
  return c;
}

/** Uma linha por cobrança, da mais nova para a mais antiga. `antes` continua a lista da página anterior */
export async function listarCobrancas(antes?: string) {
  const pagina = await stripe().paymentIntents.list({ ...LISTA, ...(antes ? { starting_after: antes } : {}) });
  return { itens: juntar(pagina.data).map((f) => f.c), proxima: pagina.has_more ? pagina.data.at(-1)?.id : undefined };
}

/**
 * Cancela o Pix pendente e abre um PaymentIntent igual no lugar. Cancelar antes é o que garante
 * que ninguém paga duas vezes: um QR Code antigo, salvo no celular, deixa de valer.
 */
async function renovar(pi: Intencao): Promise<Intencao> {
  const dados = { ...pi.metadata };
  for (const campo of ["seguinte", "avisado", "recibo"]) delete dados[campo];

  const nova = await stripe().paymentIntents.create(
    {
      amount: pi.amount,
      currency: pi.currency,
      allowed_payment_method_types: (dados.formas ?? "").split(",") as Forma[],
      description: pi.description ?? undefined,
      metadata: { ...dados, raiz: dados.raiz || pi.id, inicio: dados.inicio || String(pi.created) },
    },
    // Duas abas trocando ao mesmo tempo recebem o mesmo PaymentIntent
    { idempotencyKey: `troca-${pi.id}` },
  );
  await stripe().paymentIntents.update(pi.id, { metadata: { seguinte: nova.id } });
  try {
    await stripe().paymentIntents.cancel(pi.id);
  } catch (erro) {
    const atual = await stripe().paymentIntents.retrieve(pi.id, ABRIR);
    if (atual.status === "canceled") return nova;
    if (atual.status === "succeeded" || atual.status === "processing") {
      await stripe().paymentIntents.cancel(nova.id).catch(() => {});
      return atual;
    }
    throw erro;
  }
  return nova;
}

/** Deixa a cobrança pronta para receber uma forma de pagamento. Nulo quando ela não aceita mais nenhuma */
async function preparar(codigo: string): Promise<Intencao | null> {
  let pi = await abrir(codigo);
  if (!pi || emConferencia(pi)) return null;
  // Boleto emitido não tem volta: pode estar pago e o banco só avisa no próximo dia útil
  if (pi.status === "requires_action" && estadoDe(pi) !== "boleto") pi = await renovar(pi);
  return pi.status === "requires_payment_method" || pi.status === "requires_confirmation" ? pi : null;
}

export async function emitirPix(codigo: string, volta: string) {
  const atual = await verCobranca(codigo);
  if (atual?.estado === "pix" && !atual.pix?.expirou) return true;
  const pi = await preparar(codigo);
  if (!pi || !formasDe(pi).includes("pix")) return false;
  await stripe().paymentIntents.confirm(pi.id, {
    payment_method_data: { type: "pix", billing_details: { name: pi.metadata.cliente, email: pi.metadata.email } },
    payment_method_options: { pix: { expires_after_seconds: PIX_SEGUNDOS } },
    return_url: volta,
  });
  return true;
}

/** Até o vencimento combinado; sem ele, ou já vencido, três dias */
function prazoBoleto(vencimento: string) {
  const dias = vencimento ? Math.round((Date.parse(vencimento) - Date.parse(hoje())) / DIA) : 0;
  return dias >= 1 ? Math.min(dias, 60) : 3;
}

export async function emitirBoleto(codigo: string, p: Pagador, volta: string) {
  const pi = await preparar(codigo);
  if (!pi || !formasDe(pi).includes("boleto")) return false;
  await stripe().paymentIntents.confirm(pi.id, {
    payment_method_data: {
      type: "boleto",
      boleto: { tax_id: p.documento },
      billing_details: {
        name: p.nome,
        email: pi.metadata.email,
        address: { line1: p.endereco, city: p.cidade, state: p.uf, postal_code: p.cep, country: "BR" },
      },
    },
    payment_method_options: { boleto: { expires_after_days: prazoBoleto(pi.metadata.vencimento ?? "") } },
    return_url: volta,
  });
  return true;
}

export async function segredoDoCartao(codigo: string) {
  const pi = await preparar(codigo);
  return pi && formasDe(pi).includes("card") ? pi.client_secret : null;
}

/** Volta para a escolha da forma de pagamento */
export const reabrir = async (codigo: string) => Boolean(await preparar(codigo));

export async function cancelarCobranca(codigo: string) {
  const pi = await abrir(codigo);
  if (!pi) return;
  await stripe().paymentIntents.cancel(pi.id);
}

/** Guarda no próprio PaymentIntent que o e-mail já saiu: a Stripe repete avisos por até três dias */
export const marcar = (id: string, campo: "avisado" | "recibo") =>
  stripe().paymentIntents.update(id, { metadata: { [campo]: "1" } });
