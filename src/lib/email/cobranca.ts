import { dia, diaDe, NOME_FORMA, reais, type Cobranca, type Forma } from "@/lib/cobranca/tipos";
import { EMAIL } from "@/content/conversa";
import { chamar, momento } from "./confirmacao";
import { enviarEmail } from "./enviar";
import { botao, DIA, esc, fecho, fichas, folha, SITE, TEXTO, TITULO, type Mensagem, type Tinta } from "./modelo";

const linkDe = (c: Cobranca) => `${SITE}/pagar/${c.codigo}`;

const gravura = (t: Tinta) =>
  `<tr><td><a href="${SITE}" style="text-decoration:none"><img src="${SITE}/email/${t.arte}.jpg" width="600" alt="maia" style="width:100%;max-width:600px;height:auto;${TITULO};font-size:40px;line-height:80px;color:${t.tinta};text-align:center"></a></td></tr>`;

const titulo = (t: Tinta, texto: string) =>
  `<h1 class="titulo" style="${TITULO};margin:0;font-size:44px;line-height:47px;letter-spacing:-0.03em;color:${t.tinta};text-wrap:balance">${fecho(texto)}</h1>`;

const paragrafo = (t: Tinta, texto: string) =>
  `<p style="${TEXTO};margin:22px 0 0;font-size:17px;line-height:27px;color:${t.tinta}">${fecho(texto)}</p>`;

const pe = (t: Tinta, motivo: string) =>
  `<a href="${SITE}" style="color:${t.tinta};text-decoration:underline;text-decoration-color:${t.ponto}">MaIA Inteligência Artificial</a><br><br>${esc(motivo)}`;

const emTexto = (linhas: { rotulo: string; valor: string }[]) => linhas.map((l) => `${l.rotulo}: ${l.valor}`).join("\n");

const comoPagou = (c: Cobranca) => NOME_FORMA[c.pagamento?.forma as Forma] ?? "Confirmado";

/** Para o cliente: a cobrança e o botão que abre a página de pagamento */
export function montarCobranca(c: Cobranca, agora = new Date()): Mensagem {
  const { t, ola } = momento(agora);
  const nome = chamar(c.cliente);
  const abertura = `${ola}${nome ? `, ${nome}` : ""}. Segue a cobrança da MaIA. A página de pagamento mostra as formas disponíveis.`;
  const linhas = [
    { rotulo: "Referente a", valor: c.descricao },
    { rotulo: "Valor", valor: reais(c.valor) },
    ...(c.vencimento ? [{ rotulo: "Vencimento", valor: dia(c.vencimento) }] : []),
  ];
  const motivo = `Alguma coisa não confere? Responda este e-mail antes de pagar. O endereço da página de pagamento começa sempre com ${SITE}.`;
  const html = folha({
    t,
    resumo: `${c.descricao}. ${reais(c.valor)}.`,
    topo: gravura(t),
    corpo: `
<tr><td class="margem" style="padding:14px 40px 0">${titulo(t, `${reais(c.valor)}`)}${paragrafo(t, abertura)}</td></tr>
<tr><td class="margem" style="padding:34px 40px 0">${fichas(t, linhas)}</td></tr>
<tr><td class="margem" style="padding:34px 40px 0">${botao(t, "Abrir pagamento", linkDe(c))}</td></tr>`,
    pe: pe(t, motivo),
  });
  const texto = [abertura, emTexto(linhas), `Pagar: ${linkDe(c)}`, motivo].join("\n\n");
  return { assunto: `Cobrança da MaIA: ${c.descricao}`.slice(0, 150), html, texto };
}

/** Só sai para o e-mail guardado na cobrança. `vez` separa um envio do outro */
export const enviarCobranca = (c: Cobranca, vez: string) =>
  enviarEmail({ ...montarCobranca(c), para: c.email, responderPara: EMAIL, chave: `cobranca/${c.codigo}/${vez}` });

/** Interno: o que o agente fez. Não leva o link de pagamento e não aprova nada, isso é só no painel, com login */
function montarDoAgente(c: Cobranca, assunto: string, cabeca: string, frase: string): Mensagem {
  const linhas = [
    { rotulo: "Cliente", valor: c.cliente },
    { rotulo: "E-mail", valor: c.email },
    { rotulo: "Referente a", valor: c.descricao },
    { rotulo: "Valor", valor: reais(c.valor) },
    ...(c.vencimento ? [{ rotulo: "Vencimento", valor: dia(c.vencimento) }] : []),
  ];
  const html = folha({
    t: DIA,
    resumo: `${c.cliente}. ${c.descricao}.`,
    corpo: `
<tr><td class="margem" style="padding:44px 40px 0">${titulo(DIA, cabeca)}${paragrafo(DIA, frase)}</td></tr>
<tr><td class="margem" style="padding:30px 40px 0">${fichas(DIA, linhas)}</td></tr>
<tr><td class="margem" style="padding:30px 40px 0">${botao(DIA, "Ver no painel", `${SITE}/admin/cobrancas`)}</td></tr>`,
    pe: "Aviso automático do agente de cobranças.",
  });
  return { assunto: `${assunto}: ${c.cliente}, ${reais(c.valor)}`.slice(0, 150), html, texto: [frase, emTexto(linhas)].join("\n\n") };
}

export const montarConferencia = (c: Cobranca, espera: string, primeira: boolean) =>
  espera
    ? montarDoAgente(
        c,
        "Falta liberar",
        `Libere a cobrança de ${reais(c.valor)}`,
        `O agente criou esta cobrança e ela espera você, porque ${espera}. O link só abre depois que você liberar.`,
      )
    : montarDoAgente(
        c,
        "Agente cobrou",
        `O agente cobrou ${reais(c.valor)}`,
        `O agente criou esta cobrança${primeira ? ", a primeira para este e-mail," : ""} e o link já está valendo. Se não reconhecer, cancele no painel.`,
      );

export const montarCancelada = (c: Cobranca) =>
  montarDoAgente(
    c,
    "Agente cancelou",
    `O agente cancelou ${reais(c.valor)}`,
    "O link desta cobrança não recebe mais pagamento. Se foi engano, crie outra no painel ou peça para o agente.",
  );

const linhasPagas = (c: Cobranca) => [
  { rotulo: "Referente a", valor: c.descricao },
  { rotulo: "Valor pago", valor: reais(c.valor) },
  { rotulo: "Forma", valor: comoPagou(c) },
  ...(c.pagamento ? [{ rotulo: "Data", valor: diaDe(c.pagamento.em) }] : []),
];

/** Para o cliente: comprovante de que a MaIA recebeu */
export function montarRecibo(c: Cobranca, agora = new Date()): Mensagem {
  const { t } = momento(agora);
  const nome = chamar(c.cliente);
  const frase = `${nome ? `${nome}, recebemos` : "Recebemos"} o seu pagamento. Obrigado pela confiança.`;
  const motivo = "Este e-mail confirma o recebimento e não substitui a nota fiscal. Dúvidas? É só responder.";
  const html = folha({
    t,
    resumo: `${reais(c.valor)} recebidos. ${c.descricao}.`,
    topo: gravura(t),
    corpo: `
<tr><td class="margem" style="padding:14px 40px 0">${titulo(t, "Pagamento recebido.")}${paragrafo(t, frase)}</td></tr>
<tr><td class="margem" style="padding:34px 40px 0">${fichas(t, linhasPagas(c))}</td></tr>`,
    pe: pe(t, motivo),
  });
  return { assunto: `Pagamento recebido: ${c.descricao}`.slice(0, 150), html, texto: [frase, emTexto(linhasPagas(c)), motivo].join("\n\n") };
}

/** Interno: o dinheiro entrou. "Responder" já escreve para o cliente */
export function montarPago(c: Cobranca): Mensagem {
  const linhas = [{ rotulo: "Cliente", valor: c.cliente }, { rotulo: "E-mail", valor: c.email }, ...linhasPagas(c)];
  const html = folha({
    t: DIA,
    resumo: `${c.cliente} pagou ${reais(c.valor)}.`,
    corpo: `
<tr><td class="margem" style="padding:44px 40px 0">${titulo(DIA, `${c.cliente} pagou ${reais(c.valor)}`)}</td></tr>
<tr><td class="margem" style="padding:30px 40px 0">${fichas(DIA, linhas)}</td></tr>
<tr><td class="margem" style="padding:30px 40px 0">${botao(DIA, "Ver cobranças", `${SITE}/admin/cobrancas`)}</td></tr>`,
    pe: "Aviso automático da página de pagamento.",
  });
  return { assunto: `Pago: ${c.cliente}, ${reais(c.valor)}`.slice(0, 150), html, texto: emTexto(linhas) };
}
