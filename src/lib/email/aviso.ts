import { escrever, type Respostas } from "@/content/conversa";
import { botao, DIA, esc, fichas, folha, subtitulo, TITULO, type Mensagem } from "./modelo";

/** Número brasileiro digitado de qualquer jeito, no formato que o wa.me aceita */
function zap(numero: string) {
  const n = numero.replace(/\D/g, "").replace(/^0+/, "");
  if (n.length === 10 || n.length === 11) return `https://wa.me/55${n}`;
  return n.length >= 12 && n.length <= 15 ? `https://wa.me/${n}` : "";
}

/** E-mail interno: o pedido completo, pronto para responder. "Responder" já vai para o cliente */
export function montarAviso(r: Respostas): Mensagem {
  const quem = r.empresa || r.nome;
  const conversa = zap(r.whatsapp);
  const html = folha({
    t: DIA,
    resumo: `${r.objetivos.join(", ")}. Prazo: ${r.prazo}.`,
    corpo: `
<tr><td class="margem" style="padding:44px 40px 0">
<h1 class="titulo" style="${TITULO};margin:0 0 30px;font-size:40px;line-height:44px;letter-spacing:-0.03em;color:${DIA.tinta};word-break:break-word">${esc(quem)}</h1>
${fichas(
  DIA,
  [
    { rotulo: "Quer resolver", valor: r.objetivos.join(", ") },
    { rotulo: "Como é hoje", valor: r.hoje.join(", ") },
    { rotulo: "O que atrapalha", valor: r.relato },
    { rotulo: "Prazo", valor: r.prazo },
  ].filter((item) => item.valor),
)}
</td></tr>
<tr><td class="margem" style="padding:40px 40px 0">
${subtitulo(DIA, "Contato")}
${fichas(
  DIA,
  [
    { rotulo: "Nome", valor: r.nome },
    { rotulo: "Empresa", valor: r.empresa },
    { rotulo: "E-mail", valor: r.email },
    { rotulo: "WhatsApp", valor: r.whatsapp },
  ].filter((item) => item.valor),
)}
<div style="height:28px;line-height:28px;font-size:0">&nbsp;</div>
${botao(DIA, conversa ? "Chamar no WhatsApp" : "Responder por e-mail", conversa || `mailto:${r.email}`)}
</td></tr>`,
    pe: "Pedido enviado pelo formulário do site. O botão de responder do seu e-mail já escreve para o cliente.",
  });
  return { assunto: `Novo pedido: ${quem} (${r.prazo.toLowerCase()})`, html, texto: escrever(r) };
}
