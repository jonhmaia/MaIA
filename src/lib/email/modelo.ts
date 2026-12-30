/**
 * Peças comuns dos e-mails. Tabelas e estilo inline porque Outlook e Gmail ignoram quase todo o resto.
 * As cores são as de globals.css já resolvidas: e-mail não lê os tokens do site.
 */

export type Mensagem = { assunto: string; html: string; texto: string };
export type Tinta = {
  arte: "noite" | "dia";
  papel: string;
  tinta: string;
  suave: string;
  linha: string;
  ponto: string;
  botao: string;
  botaoTinta: string;
  terra: string;
};

export const NOITE: Tinta = {
  arte: "noite",
  papel: "#0d131d",
  tinta: "#fcefd5",
  suave: "#bbb3a4",
  linha: "#363a41",
  ponto: "#e2633f",
  botao: "#fcefd5",
  botaoTinta: "#0d131d",
  terra: "#151e2d",
};

export const DIA: Tinta = {
  arte: "dia",
  papel: "#f7ecd6",
  tinta: "#0e1628",
  suave: "#4b5060",
  linha: "#c8c1b3",
  ponto: "#d94e2c",
  botao: "#0e1628",
  botaoTinta: "#fcf1dc",
  terra: "#0e1628",
};

export const TITULO = "font-family:Newsreader,Georgia,'Times New Roman',serif;font-weight:300;letter-spacing:-0.02em";
export const TEXTO = "font-family:Figtree,'Segoe UI',Helvetica,Arial,sans-serif";

/** Endereço público do site: imagens e links do e-mail precisam dele */
export const SITE = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

const TROCAS: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
/** Tudo que vem do formulário passa por aqui antes de entrar no HTML */
export const esc = (v: string) => v.replace(/[&<>"']/g, (c) => TROCAS[c]);

/** Escapa e prende as duas últimas palavras, para nenhuma ficar sozinha na linha */
export const fecho = (v: string) => esc(v).replace(/\b12 horas\b/, "12&nbsp;horas").replace(/ (\S+)$/, "&nbsp;$1");

/** Lista com linha fina: rótulo à esquerda, resposta à direita */
export const fichas = (t: Tinta, itens: { rotulo: string; valor: string }[]) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:1px solid ${t.linha}">
${itens
  .map(
    ({ rotulo, valor }) => `<tr>
<td class="rotulo" width="150" valign="top" style="${TEXTO};padding:14px 16px 14px 0;border-top:1px solid ${t.linha};font-size:15px;line-height:23px;color:${t.suave}">${esc(rotulo)}</td>
<td class="valor" valign="top" style="${TEXTO};padding:14px 0;border-top:1px solid ${t.linha};font-size:16px;line-height:24px;color:${t.tinta};word-break:break-word">${esc(valor).replace(/\n/g, "<br>")}</td>
</tr>`,
  )
  .join("\n")}
</table>`;

/** Lista com o ponto do "i" */
export const pontos = (t: Tinta, itens: string[]) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${itens
  .map(
    (item) => `<tr>
<td width="24" valign="top" style="padding:9px 0 0"><div style="width:8px;height:8px;border-radius:50%;background:${t.ponto};font-size:0;line-height:8px">&nbsp;</div></td>
<td valign="top" style="${TEXTO};padding:0 0 12px;font-size:16px;line-height:25px;color:${t.tinta}">${fecho(item)}</td>
</tr>`,
  )
  .join("\n")}
</table>`;

export const botao = (t: Tinta, rotulo: string, href: string) => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" bgcolor="${t.botao}" style="border-radius:999px"><a href="${esc(href)}" style="${TEXTO};display:inline-block;padding:16px 28px;border-radius:999px;font-size:16px;line-height:20px;font-weight:500;color:${t.botaoTinta};text-decoration:none">${esc(rotulo)}</a></td>
</tr></table>`;

export const subtitulo = (t: Tinta, texto: string) =>
  `<h2 style="${TITULO};margin:0 0 18px;font-size:26px;line-height:32px;color:${t.tinta}">${fecho(texto)}</h2>`;

type Folha = { t: Tinta; resumo: string; topo?: string; corpo: string; pe: string };

export const folha = ({ t, resumo, topo = "", corpo, pe }: Folha) => `<!DOCTYPE html>
<html lang="pt-BR" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">
<meta name="color-scheme" content="${t.arte === "noite" ? "dark" : "light"}">
<title>MaIA</title>
<!--[if !mso]><!-->
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500&family=Newsreader:opsz,wght@6..72,300&display=swap" rel="stylesheet">
<!--<![endif]-->
<!--[if mso]><style>h1,h2,h3{font-family:Georgia,serif !important}td,p,a{font-family:'Segoe UI',Arial,sans-serif !important}</style><![endif]-->
<style>
body{margin:0;padding:0;-webkit-text-size-adjust:100%}
img{border:0;display:block}
@media (max-width:560px){
.margem{padding-left:24px !important;padding-right:24px !important}
.titulo{font-size:34px !important;line-height:38px !important}
.rotulo,.valor{display:block !important;width:auto !important}
.rotulo{padding-bottom:0 !important}
.valor{padding-top:2px !important;border-top:0 !important}
.arvore{width:92px !important;padding-left:14px !important}
.arvore img{width:92px !important;height:189px !important}
.passos{padding-left:16px !important;padding-right:22px !important}
}
</style>
</head>
<body bgcolor="${t.papel}" style="margin:0;padding:0;background:${t.papel}">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:${t.papel}">${esc(resumo)}${"&#8199;&#847; ".repeat(60)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${t.papel}" style="background:${t.papel}"><tr><td align="center">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
${topo}
${corpo}
<tr><td class="margem" style="${TEXTO};padding:30px 40px 44px;font-size:14px;line-height:22px;color:${t.suave}">${pe}</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>`;
