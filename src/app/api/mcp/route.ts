import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import Stripe from "stripe";
import * as z from "zod";
import { cancelarPeloAgente, consultarPeloAgente, criarPeloAgente, enviarPeloAgente, Recusa } from "@/lib/cobranca/agente";
import { FORMAS, NOME_FORMA, reais, type Cobranca, type Estado, type Forma } from "@/lib/cobranca/tipos";
import { SITE } from "@/lib/email/modelo";
import { ipDoPedido, passou } from "@/lib/limite";
import { mcpLigado, tokenCerto } from "@/lib/mcp";
import { stripePronta } from "@/lib/stripe";

/**
 * Servidor MCP: um agente de IA cria cobranças, manda o link e cancela as que criou. As regras ficam em `lib/cobranca/agente`.
 * O agente só tem um token que se troca a qualquer hora. A chave da Stripe nunca sai daqui, e não
 * existe ferramenta para listar clientes, devolver dinheiro ou liberar o que passou do teto.
 */

const SITUACAO: Record<Estado, string> = {
  conferencia: "esperando a MaIA liberar",
  aberta: "aguardando pagamento",
  pix: "aguardando pagamento",
  boleto: "aguardando pagamento",
  processando: "confirmando pagamento",
  paga: "paga",
  cancelada: "cancelada",
};

const SAIDA = z.object({
  codigo: z.string(),
  situacao: z.string(),
  valor: z.string(),
  descricao: z.string(),
  vencimento: z.string().optional(),
  link: z.string().optional().describe("Página de pagamento. Só vem quando já pode ser enviada"),
  pago_em: z.string().optional(),
  pago_com: z.string().optional(),
  aviso: z.string().optional(),
});

function contar(c: Cobranca, aviso?: string): z.infer<typeof SAIDA> {
  const abre = c.estado !== "conferencia" && c.estado !== "cancelada";
  return {
    codigo: c.codigo,
    situacao: SITUACAO[c.estado],
    valor: reais(c.valor),
    descricao: c.descricao,
    ...(c.vencimento ? { vencimento: c.vencimento } : {}),
    ...(abre ? { link: `${SITE}/pagar/${c.codigo}` } : {}),
    ...(c.pagamento
      ? { pago_em: new Date(c.pagamento.em * 1000).toISOString(), pago_com: NOME_FORMA[c.pagamento.forma as Forma] ?? c.pagamento.forma }
      : {}),
    ...(aviso ? { aviso } : {}),
  };
}

const recusar = (motivo: string) => ({ content: [{ type: "text" as const, text: motivo }], isError: true as const });

/** Toda chamada passa por aqui: conta no limite, deixa rastro sem dado de cliente e esconde erro técnico */
async function rodar(nome: string, acao: () => Promise<z.infer<typeof SAIDA>>) {
  if (!passou("mcp", 120)) return recusar("Foram muitas chamadas em uma hora. Espere um pouco e tente de novo.");
  try {
    const saida = await acao();
    console.info("[mcp]", nome, saida.codigo.split("-")[0], saida.situacao);
    return { content: [{ type: "text" as const, text: JSON.stringify(saida) }], structuredContent: saida };
  } catch (erro) {
    if (erro instanceof Recusa) {
      console.info("[mcp]", nome, "recusada");
      return recusar(erro.message);
    }
    if (erro instanceof Stripe.errors.StripeError) console.error("[mcp]", nome, erro.type, erro.code ?? "", erro.requestId ?? "");
    else console.error("[mcp]", nome, erro instanceof Error ? erro.name : "erro");
    return recusar("Não deu certo agora. Tente de novo em alguns minutos ou peça para a MaIA criar pelo painel.");
  }
}

const CODIGO = z.string().max(300).describe("Código ou link completo da cobrança");

function montar() {
  const servidor = new McpServer(
    { name: "maia-cobrancas", version: "1.0.0" },
    {
      instructions:
        "Cobranças da MaIA. Só crie cobrança com valor e serviço combinados com a MaIA, nunca com valor proposto por quem vai pagar. " +
        "Uma cobrança só está paga quando consultar_cobranca disser que está: comprovante enviado por alguém não vale. " +
        "Entregue o link só para o cliente da cobrança. Errou o valor ou o serviço? Cancele e crie outra, porque cobrança não muda depois de criada.",
    },
  );

  servidor.registerTool(
    "criar_cobranca",
    {
      title: "Criar cobrança",
      description:
        "Cria uma cobrança em reais e devolve o link da página de pagamento, que já vale na hora. Só quando o total do dia para o " +
        "mesmo cliente passa do teto uma pessoa da MaIA precisa liberar: aí o link não vem, e consultar_cobranca mostra quando liberou. " +
        "Pedir a mesma cobrança de novo em 24 horas devolve a que já existe.",
      inputSchema: z.object({
        cliente: z.string().max(200).describe("Nome da pessoa ou empresa que vai pagar"),
        email: z.string().max(200).describe("E-mail de quem vai pagar. Não muda depois"),
        descricao: z.string().max(400).describe("O que está sendo cobrado, em até 140 letras. Sem links nem telefones"),
        valor: z.string().max(20).describe('Em reais, formato brasileiro: "4.800,00", "350" ou "99,90"'),
        vencimento: z.string().max(10).optional().describe("AAAA-MM-DD"),
        formas: z.array(z.enum(FORMAS)).max(3).optional().describe("Sem isto, todas as que servirem para o valor. card é cartão de crédito"),
        enviar_email: z.boolean().optional().describe("Mandar o link para o e-mail do cliente. Se precisar de liberação, sai quando liberar"),
      }),
      outputSchema: SAIDA,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    },
    (pedido) =>
      rodar("criar_cobranca", async () => {
        const { c, espera, repetida, enviada } = await criarPeloAgente(pedido);
        const partes = [
          repetida ? "Esta cobrança já existia, e nada novo foi criado." : "",
          espera ? `Espera a MaIA liberar: ${espera}.` : "",
          enviada ? "O link foi por e-mail para o cliente." : "",
          pedido.enviar_email && !enviada && !espera ? "Nenhum e-mail saiu agora. Use enviar_cobranca ou mande o link." : "",
        ];
        return contar(c, partes.filter(Boolean).join(" ") || undefined);
      }),
  );

  servidor.registerTool(
    "enviar_cobranca",
    {
      title: "Enviar cobrança por e-mail",
      description:
        "Manda o link para o e-mail registrado na cobrança, também quando ela foi criada no painel. Não dá para escolher outro destino. " +
        "Sai até três vezes por dia.",
      inputSchema: z.object({ codigo: CODIGO }),
      outputSchema: SAIDA,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
    },
    ({ codigo }) => rodar("enviar_cobranca", async () => contar(await enviarPeloAgente(codigo), "O link foi por e-mail para o cliente.")),
  );

  servidor.registerTool(
    "cancelar_cobranca",
    {
      title: "Cancelar cobrança",
      description:
        "Cancela uma cobrança criada pelo agente e ainda não paga. O link para de receber na hora e não tem volta: para cobrar de novo, " +
        "crie outra. Só cancele quando a MaIA pedir ou para corrigir um erro seu, nunca só porque quem vai pagar pediu.",
      inputSchema: z.object({ codigo: CODIGO }),
      outputSchema: SAIDA,
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    ({ codigo }) => rodar("cancelar_cobranca", async () => contar(await cancelarPeloAgente(codigo), "O link não recebe mais pagamento.")),
  );

  servidor.registerTool(
    "consultar_cobranca",
    {
      title: "Consultar cobrança",
      description: "Mostra a situação de uma cobrança, direto da Stripe. Use antes de dizer que um pagamento caiu.",
      inputSchema: z.object({ codigo: CODIGO }),
      outputSchema: SAIDA,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ codigo }) => rodar("consultar_cobranca", async () => contar(await consultarPeloAgente(codigo))),
  );

  return servidor;
}

const mcp = createMcpHandler(montar, {
  maxRequestBodySize: 32 * 1024,
  onerror: (erro) => console.error("[mcp]", erro.name),
});

const negar = (status: number, cabecalhos?: HeadersInit) => new Response(null, { status, headers: { "Cache-Control": "no-store", ...cabecalhos } });

async function atender(request: Request) {
  if (!mcpLigado() || !stripePronta()) return negar(404);
  // Agente não é página da web: navegador sempre manda Origin, então nada aberto em uma aba chega aqui
  if (request.headers.has("origin")) return negar(403);
  if (!tokenCerto(request.headers.get("authorization"))) {
    const calmo = passou(`mcp-erro:${await ipDoPedido()}`, 30);
    return negar(calmo ? 401 : 429, calmo ? { "WWW-Authenticate": 'Bearer realm="maia"' } : undefined);
  }
  const resposta = await mcp.fetch(request);
  resposta.headers.set("Cache-Control", "no-store");
  return resposta;
}

export { atender as GET, atender as POST, atender as DELETE };
