"use server";

import { createHash } from "node:crypto";
import { EMAIL, validar, type Respostas } from "@/content/conversa";
import { montarAviso } from "@/lib/email/aviso";
import { montarConfirmacao } from "@/lib/email/confirmacao";
import { envioDireto, enviarEmail } from "@/lib/email/enviar";
import { ipDoPedido, passou } from "@/lib/limite";

export type Resultado = "enviado" | "semConfirmacao" | "limite" | "erro";

/**
 * Recebe a conversa do site: avisa a MaIA e manda a confirmação personalizada para a pessoa.
 * A ação é pública, então nada do que chega aqui é confiável antes de passar por `validar`.
 */
export async function enviarConversa(dados: unknown, armadilha: string): Promise<Resultado> {
  if (!envioDireto() || armadilha) return "erro";
  const r: Respostas | null = validar(dados);
  if (!r) return "erro";

  const agora = Date.now();
  const ip = await ipDoPedido();
  if (!passou(`ip:${ip}`, 6, agora) || !passou(`para:${r.email.toLowerCase()}`, 3, agora)) return "limite";

  const confirmacao = montarConfirmacao(r, new Date(agora));
  const pedido = createHash("sha256").update(JSON.stringify(r)).digest("hex").slice(0, 40);
  const versao = createHash("sha256").update(confirmacao.html).digest("hex").slice(0, 12);

  const avisou = await enviarEmail({
    ...montarAviso(r),
    para: process.env.CONTATO_DESTINO ?? EMAIL,
    responderPara: r.email,
    chave: `aviso/${pedido}`,
  });
  // Sem o pedido na caixa da MaIA, confirmar o recebimento seria mentira
  if (!avisou) return "erro";

  const confirmou = await enviarEmail({
    ...confirmacao,
    para: r.email,
    responderPara: EMAIL,
    chave: `confirmacao/${pedido}/${versao}`,
  });
  return confirmou ? "enviado" : "semConfirmacao";
}
