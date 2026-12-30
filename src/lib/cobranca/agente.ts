import "server-only";
import Stripe from "stripe";
import { EMAIL } from "@/content/conversa";
import { enviarCobranca, montarCancelada, montarConferencia } from "@/lib/email/cobranca";
import { envioDireto, enviarEmail } from "@/lib/email/enviar";
import type { Mensagem } from "@/lib/email/modelo";
import { anotar, cancelarCobranca, criarCobranca, recentes, verFicha, type Ficha, type NovaCobranca } from "./servidor";
import { centavos, FORMAS, hoje, reais, type Cobranca, type Forma } from "./tipos";

/**
 * O que um agente de IA pode fazer com cobranças, e até onde.
 *
 * O agente conversa com gente de fora, então tudo aqui parte da ideia de que alguém pode convencê-lo
 * a pedir a coisa errada, ou de que o token dele pode vazar. As travas ficam no servidor, nunca no
 * texto que o agente lê. Dentro dos limites ele cria, envia e cancela sozinho, e a MaIA recebe um aviso
 * de cada cobrança criada ou cancelada. Só o que passa do teto do dia para um cliente espera uma pessoa em /admin/cobrancas.
 */

const DIA = 24 * 60 * 60;
/** E-mails por cobrança, no dia e no total. Dá para reenviar a quem não achou, sem encher a caixa de ninguém */
const ENVIOS_DIA = 3;
const ENVIOS = 10;

/** Recusa que o agente pode ler e explicar. Qualquer outro erro vira uma frase genérica */
export class Recusa extends Error {}

const numero = (nome: string, padrao: number) => {
  const lido = Number(process.env[nome]);
  return Number.isFinite(lido) && lido >= 0 && process.env[nome]?.trim() ? lido : padrao;
};
/** Em centavos. As variáveis são em reais, sem pontos: 20000 */
const maximo = () => numero("MCP_VALOR_MAXIMO", 20_000) * 100;
/** Quanto sai sozinho por dia para o mesmo cliente */
const automatico = () => numero("MCP_VALOR_AUTOMATICO", maximo() / 100) * 100;
const porDia = () => numero("MCP_POR_DIA", 20);

/** Junta espaços e tira caracteres invisíveis, que servem para enganar o olho */
const limpar = (v: string) => v.normalize("NFC").replace(/\p{Cf}/gu, "").replace(/[\p{C}\s]+/gu, " ").trim();

const FORMA_EMAIL = /^[a-z0-9._%+-]{1,64}@(?:[a-z0-9-]{1,63}\.)+[a-z]{2,24}$/;
/** O texto sai num e-mail da MaIA: link, endereço ou telefone ali seria golpe com a nossa cara */
const CONTATO = /:\/\/|www\.|@|[\p{L}\d-]{2,}\.(?!js\b)[a-z]{2,}|(?:\d[\s().-]*){8,}|[<>]/iu;
/** NFKC desfaz letras disfarçadas, como as de largura dupla */
const temContato = (v: string) => CONTATO.test(v.normalize("NFKC"));

export type PedidoDoAgente = {
  cliente: string;
  email: string;
  descricao: string;
  valor: string;
  vencimento?: string;
  formas?: Forma[];
  enviar_email?: boolean;
};

function ler(p: PedidoDoAgente): NovaCobranca {
  const nova = { cliente: limpar(p.cliente), email: limpar(p.email).toLowerCase(), descricao: limpar(p.descricao), vencimento: p.vencimento ?? "" };
  const valor = centavos(p.valor);

  if (nova.cliente.length < 2 || nova.cliente.length > 80) throw new Recusa("O nome do cliente precisa ter de 2 a 80 letras.");
  if (nova.descricao.length < 3 || nova.descricao.length > 140) throw new Recusa("A descrição precisa ter de 3 a 140 letras.");
  if (temContato(nova.cliente) || temContato(nova.descricao)) {
    throw new Recusa("Nome e descrição não aceitam link, e-mail, telefone nem número longo. Descreva o serviço só com palavras.");
  }
  if (!FORMA_EMAIL.test(nova.email)) throw new Recusa("O e-mail do cliente não está certo.");
  if (valor === null) throw new Recusa('Escreva o valor em reais no formato brasileiro, como "4.800,00" ou "350".');
  if (valor < 100) throw new Recusa("O valor mínimo é R$ 1,00.");
  if (valor > maximo()) throw new Recusa(`O agente cobra até ${reais(maximo())}. Acima disso, a cobrança sai pelo painel da MaIA.`);
  if (nova.vencimento) {
    const certo = /^\d{4}-\d\d-\d\d$/.test(nova.vencimento) && new Date(`${nova.vencimento}T12:00:00Z`).toJSON()?.startsWith(nova.vencimento);
    const longe = Date.parse(nova.vencimento) - Date.parse(hoje()) > 366 * DIA * 1000;
    if (!certo || nova.vencimento < hoje() || longe) throw new Recusa("O vencimento vai de hoje até um ano, no formato AAAA-MM-DD.");
  }
  const formas = p.formas?.length ? FORMAS.filter((f) => p.formas!.includes(f)) : [...FORMAS];
  return { ...nova, valor, formas };
}

const doAgente = (f: Ficha) => f.dados.via === "agente";
const pendente = (f: Ficha) => f.dados.aprovacao === "pendente";
const viva = (f: Ficha) => f.c.estado !== "cancelada";

/** Por que esta cobrança espera uma pessoa. Vazio quando pode sair sozinha */
function esperaDe(nova: NovaCobranca, doCliente: Ficha[], desde: number) {
  // Somar o dia impede dividir um valor alto em várias cobranças pequenas
  const soma = doCliente
    .filter((f) => doAgente(f) && f.c.criada >= desde && f.dados.aprovacao === "automatica")
    .reduce((total, f) => total + f.c.valor, nova.valor);
  return soma > automatico() ? `passa de ${reais(automatico())} por dia para o mesmo cliente` : "";
}

/** `espera` diz por que falta uma pessoa liberar. Vazio quando o link já vale */
export type Criada = { c: Cobranca; espera: string; repetida: boolean; enviada: boolean };

export async function criarPeloAgente(pedido: PedidoDoAgente): Promise<Criada> {
  const nova = ler(pedido);
  const limite = porDia();
  let vaga = 0;

  // Pedidos simultâneos disputam a mesma vaga do dia: a Stripe só entrega cada uma a um deles
  for (let volta = 0; volta < 6; volta++) {
    const desde = Math.floor(Date.now() / 1000) - DIA;
    const fichas = await recentes();

    const igual = fichas.find(
      (f) => doAgente(f) && viva(f) && f.c.criada >= desde && f.c.email === nova.email && f.c.valor === nova.valor && f.c.descricao === nova.descricao,
    );
    if (igual) return { c: igual.c, espera: pendente(igual) ? "já existe uma igual esperando" : "", repetida: true, enviada: false };

    const doDia = fichas.filter((f) => doAgente(f) && diaDaCriacao(f) === hoje()).length;
    vaga = Math.max(doDia, vaga) + 1;
    if (vaga > limite) throw new Recusa(`O limite de ${limite} cobranças por dia do agente acabou. As próximas saem pelo painel da MaIA.`);

    const doCliente = fichas.filter((f) => viva(f) && f.c.email.toLowerCase() === nova.email);
    const espera = esperaDe(nova, doCliente, desde);
    try {
      const c = await criarCobranca(nova, {
        dados: { via: "agente", aprovacao: espera ? "pendente" : "automatica", ...(pedido.enviar_email ? { enviar: "1" } : {}) },
        chave: `agente-${hoje()}-${vaga}`,
      });
      if (c.formas.length === 0) throw new Recusa("Nenhuma das formas de pagamento pedidas aceita este valor. Peça outra.");
      await avisar(`agente/${c.codigo}`, montarConferencia(c, espera, doCliente.length === 0));
      const enviada = !espera && Boolean(pedido.enviar_email) && (await mandar(c, {}));
      return { c, espera, repetida: false, enviada };
    } catch (erro) {
      if (!(erro instanceof Stripe.errors.StripeIdempotencyError)) throw erro;
    }
  }
  throw new Recusa("Muitos pedidos ao mesmo tempo. Espere um minuto e peça de novo.");
}

const diaDaCriacao = (f: Ficha) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(f.c.criada * 1000));

/** A MaIA fica sabendo de tudo que o agente cria ou cancela, tenha ou não que liberar */
async function avisar(chave: string, mensagem: Mensagem) {
  if (envioDireto()) await enviarEmail({ ...mensagem, para: process.env.CONTATO_DESTINO ?? EMAIL, responderPara: EMAIL, chave });
}

const enviosHoje = (dados: Record<string, string>) => (dados.enviada === hoje() ? Number(dados.enviosDia ?? 1) : 0);

/** Marca antes de enviar: se algo falhar no meio, o cliente fica sem um e-mail, nunca com dois */
async function mandar(c: Cobranca, dados: Record<string, string>) {
  if (!envioDireto()) return false;
  const vez = Number(dados.envios ?? 0) + 1;
  await anotar(c.codigo, { enviada: hoje(), enviosDia: String(enviosHoje(dados) + 1), envios: String(vez) });
  // Dois pedidos ao mesmo tempo leem a mesma vez, e o segundo e-mail não sai
  return enviarCobranca(c, `agente-${vez}`);
}

/** Aceita o código ou o link inteiro, que é o que as pessoas colam */
const codigoDe = (texto: string) => /(?:^|\/pagar\/)([A-Za-z0-9]{10,64}-[\w-]{16})\/?$/.exec(texto.trim())?.[1] ?? "";

async function achar(texto: string) {
  const ficha = await verFicha(codigoDe(texto));
  if (!ficha) throw new Recusa("Não existe cobrança com este código. Confira o link completo.");
  return ficha;
}

/** Quem tem o link já vê estes dados na página. O e-mail do cliente não volta para o agente */
export const consultarPeloAgente = async (texto: string) => (await achar(texto)).c;

/** Vale também para cobrança criada no painel: o destino é sempre o e-mail registrado nela */
export async function enviarPeloAgente(texto: string) {
  const { c, dados } = await achar(texto);
  if (c.estado === "conferencia") throw new Recusa("A MaIA ainda não liberou esta cobrança. Quando liberar, o envio fica disponível.");
  if (c.estado === "paga" || c.estado === "cancelada") throw new Recusa(`Esta cobrança já está ${c.estado}.`);
  if (enviosHoje(dados) >= ENVIOS_DIA) throw new Recusa(`O e-mail desta cobrança já saiu ${ENVIOS_DIA} vezes hoje. O próximo pode ir amanhã.`);
  if (Number(dados.envios ?? 0) >= ENVIOS) throw new Recusa(`Esta cobrança já foi enviada ${ENVIOS} vezes. Fale com o cliente por outro canal.`);
  if (!(await mandar(c, dados))) throw new Recusa("O e-mail não saiu agora. Mande o link por outro canal.");
  return c;
}

/** Só as que ele mesmo criou e ninguém pagou. Devolver dinheiro continua sendo com uma pessoa, na Stripe */
export async function cancelarPeloAgente(texto: string): Promise<Cobranca> {
  const { c, dados } = await achar(texto);
  if (dados.via !== "agente") throw new Recusa("Esta cobrança foi criada no painel. O cancelamento dela também sai de lá.");
  if (c.estado === "cancelada") return c;
  if (c.estado === "paga") throw new Recusa("Esta cobrança já foi paga. Só a MaIA pode devolver o dinheiro.");
  if (c.estado === "processando") throw new Recusa("O pagamento desta cobrança está sendo confirmado, então ela não pode ser cancelada agora.");
  if (c.estado === "boleto") throw new Recusa("O cliente já emitiu o boleto, que só fecha quando vence. Avise o cliente para não pagar e fale com a MaIA.");
  try {
    await cancelarCobranca(c.codigo);
  } catch (erro) {
    // Alguém pagou ou emitiu o boleto entre a leitura e o cancelamento
    if (erro instanceof Stripe.errors.StripeError && erro.code === "payment_intent_unexpected_state") {
      throw new Recusa("A situação desta cobrança acabou de mudar. Consulte antes de tentar de novo.");
    }
    throw erro;
  }
  await avisar(`agente-cancelou/${c.codigo}`, montarCancelada(c));
  return { ...c, estado: "cancelada" };
}

/** Só o painel chama. Libera o link e, se o agente tinha pedido, manda o e-mail */
export async function liberarCobranca(codigo: string) {
  const antes = await verFicha(codigo);
  if (!antes || antes.c.estado !== "conferencia") return null;
  await anotar(codigo, { aprovacao: "liberada", liberada: new Date().toISOString() });
  const depois = await verFicha(codigo);
  if (!depois) return null;
  return { enviada: depois.dados.enviar === "1" && (await mandar(depois.c, depois.dados)), pediuEnvio: depois.dados.enviar === "1" };
}
