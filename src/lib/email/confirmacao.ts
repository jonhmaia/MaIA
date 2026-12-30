import { EMAIL, type Respostas } from "@/content/conversa";
import { botao, DIA, fecho, fichas, folha, NOITE, pontos, SITE, subtitulo, TEXTO, TITULO, type Mensagem } from "./modelo";

/** O que vale separar para a primeira conversa, conforme o que a pessoa marcou */
const PREPARO: Record<string, string> = {
  "Inteligência artificial agêntica": "Três ou quatro tarefas ou perguntas que a sua equipe mais repete hoje.",
  "Diagnóstico e estruturação digital": "Os setores prioritários e as ferramentas que cada um usa hoje.",
  "Sistemas e ecossistemas sob medida": "Quem vai usar os sistemas e o que precisa conversar entre si.",
  "Sites profissionais": "Um ou dois sites de referência e o que o visitante deve fazer no seu.",
  Refatoração: "O que mais quebra, ou mais demora para mudar, no sistema de hoje.",
  "Implementação e treinamento": "Quantas pessoas vão operar a solução e o nível atual do time.",
  "Ainda não sei": "A tarefa que mais toma tempo da equipe. É um bom lugar para começar.",
  Planilhas: "A planilha principal, mesmo que com dados fictícios.",
  Papel: "Uma foto do formulário ou do caderno que vocês usam hoje.",
  WhatsApp: "Um exemplo de pedido que chega pelo WhatsApp.",
  "Sistemas que não se falam": "Os sistemas que vocês usam e o que passa de um para o outro à mão.",
  "Um sistema antigo": "Há quanto tempo o sistema existe e quem cuida dele hoje.",
};

const PRAZO: Record<string, string> = {
  "O quanto antes": "Você tem pressa, então a conversa começa pelo menor caminho até algo funcionando.",
  "Em até três meses": "Com uma data no horizonte, vamos separar o que precisa estar pronto até lá do que pode vir depois.",
  "Em até seis meses": "Com tempo para planejar, dá para escolher bem a base antes de construir.",
  "Sem data definida": "Sem data marcada, o diagnóstico serve para você decidir com calma por onde começar.",
};

const PASSOS = [
  ["Lemos o seu pedido", "Quem lê é quem constrói."],
  ["Marcamos o diagnóstico", "A resposta chega neste e-mail em até 12 horas úteis."],
  ["Conversamos", "Entendemos o problema e o objetivo antes de falar em solução."],
] as const;

/** Só uma palavra feita de letras: um nome não pode virar link nem recado no e-mail de outra pessoa */
export const chamar = (nome: string) => nome.trim().split(/\s+/)[0].match(/^\p{L}[\p{L}'’-]{0,24}$/u)?.[0] ?? "";

export function momento(agora: Date) {
  const hora = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "America/Sao_Paulo" }).format(agora),
  );
  if (hora >= 6 && hora < 12) return { t: DIA, ola: "Bom dia" };
  if (hora >= 12 && hora < 18) return { t: DIA, ola: "Boa tarde" };
  return { t: NOITE, ola: "Boa noite" };
}

/**
 * E-mail para quem preencheu a conversa. Sai com sol ou com lua, conforme a hora em Goiás.
 * O endereço não foi confirmado, então aqui só entram o primeiro nome e respostas das nossas
 * próprias listas. O relato livre e o nome da empresa ficam no aviso interno.
 */
export function montarConfirmacao(r: Respostas, agora = new Date()): Mensagem {
  const { t, ola } = momento(agora);
  const nome = chamar(r.nome);
  const titulo = nome ? `${nome}, a conversa já criou raiz.` : "A conversa já criou raiz.";
  const cumprimento = `${ola}${nome ? `, ${nome}` : ""}.`;
  const recebido = "Recebemos o que você contou e já temos por onde começar.";
  const preparo = [...r.objetivos.slice(0, 2), ...r.hoje.slice(0, 2)].map((v) => PREPARO[v]).filter(Boolean);
  const respostas = [
    { rotulo: "Quero resolver", valor: r.objetivos.join(", ") },
    { rotulo: "Como é hoje", valor: r.hoje.join(", ") },
    { rotulo: "Prazo", valor: r.prazo },
  ].filter((item) => item.valor);
  const detalhe = `mailto:${EMAIL}?subject=${encodeURIComponent("Mais um detalhe sobre o meu pedido")}`;
  const assinatura =
    t.arte === "dia" ? "Orgulhosamente criado sob o sol escaldante de Goiás" : "Orgulhosamente criado sob o luar do cerrado goiano";
  const motivo = "Você recebeu esta mensagem porque este endereço foi informado no formulário do nosso site. Se não foi você, pode ignorar.";

  const html = folha({
    t,
    resumo: `${recebido} Respondemos em até 12 horas úteis.`,
    topo: `<tr><td><a href="${SITE}" style="text-decoration:none"><img src="${SITE}/email/${t.arte}.jpg" width="600" alt="maia" style="width:100%;max-width:600px;height:auto;${TITULO};font-size:40px;line-height:80px;color:${t.tinta};text-align:center"></a></td></tr>`,
    corpo: `
<tr><td class="margem" style="padding:14px 40px 0">
<h1 class="titulo" style="${TITULO};margin:0;font-size:44px;line-height:47px;letter-spacing:-0.03em;color:${t.tinta};text-wrap:balance">${fecho(titulo)}</h1>
<p style="${TEXTO};margin:22px 0 0;font-size:17px;line-height:27px;color:${t.tinta}">${fecho(`${cumprimento} ${recebido} ${PRAZO[r.prazo] ?? ""}`.trim())}</p>
</td></tr>
<tr><td class="margem" style="padding:34px 40px 0">${fichas(t, respostas)}</td></tr>
<tr><td class="margem" style="padding:44px 40px 0">
${subtitulo(t, "Para a conversa render")}
${pontos(t, preparo)}
<p style="${TEXTO};margin:4px 0 24px;font-size:16px;line-height:25px;color:${t.suave}">Nada disso é obrigatório. Se lembrar de algo antes, é só responder este&nbsp;e-mail.</p>
${botao(t, "Acrescentar um detalhe", detalhe)}
</td></tr>
<tr><td style="padding:52px 0 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${t.terra}" style="background:${t.terra};border-radius:6px"><tr>
<td class="arvore" width="200" valign="top" style="width:200px;padding:36px 0 34px 32px"><img src="${SITE}/email/arvore.png" width="200" height="410" alt="" style="width:200px;height:410px"></td>
<td class="passos" valign="top" style="padding:40px 40px 34px 36px">
<h2 style="${TITULO};margin:0 0 26px;font-size:28px;line-height:33px;color:${NOITE.tinta}">Primeiro a raiz,<br>depois a copa.</h2>
${PASSOS.map(
  ([passo, texto]) => `<p style="${TEXTO};margin:0 0 20px;padding:16px 0 0;border-top:1px solid ${NOITE.linha};font-size:16px;line-height:24px;color:${NOITE.suave}"><span style="${TITULO};display:block;margin-bottom:3px;font-size:21px;line-height:27px;color:${NOITE.tinta}">${passo}</span>${fecho(texto)}</p>`,
).join("\n")}
</td>
</tr></table>
</td></tr>`,
    pe: `${assinatura}<br><a href="${SITE}" style="color:${t.tinta};text-decoration:underline;text-decoration-color:${t.ponto}">MaIA Inteligência Artificial</a><br><br>${motivo}`,
  });

  const texto = [
    titulo,
    `${cumprimento} ${recebido} ${PRAZO[r.prazo] ?? ""}`.trim(),
    respostas.map((item) => `${item.rotulo}: ${item.valor}`).join("\n"),
    `Para a conversa render:\n${preparo.map((item) => `- ${item}`).join("\n")}`,
    "Nada disso é obrigatório. Se lembrar de algo antes, é só responder este e-mail.",
    `O que acontece agora:\n${PASSOS.map(([passo, detalhe], i) => `${i + 1}. ${passo}. ${detalhe}`).join("\n")}`,
    `${assinatura}\nMaIA Inteligência Artificial\n${SITE}`,
    motivo,
  ].join("\n\n");

  return { assunto: nome ? `${nome}, recebemos o seu pedido` : "Recebemos o seu pedido", html, texto };
}
