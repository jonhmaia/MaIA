import { EMAIL } from "@/content/conversa";
import type { Mensagem } from "./modelo";

/** Sem a chave do Resend o site continua no plano B: o visitante envia pelo próprio e-mail */
export const envioDireto = () => Boolean(process.env.RESEND_API_KEY);

const REMETENTE = process.env.EMAIL_REMETENTE ?? `MaIA <${EMAIL}>`;
const API = process.env.RESEND_BASE_URL ?? "https://api.resend.com";

type Envio = Mensagem & {
  para: string;
  responderPara: string;
  /** O mesmo pedido enviado de novo em 24 horas não gera outro e-mail */
  chave: string;
};

export async function enviarEmail({ para, responderPara, assunto, html, texto, chave }: Envio): Promise<boolean> {
  try {
    const resposta = await fetch(`${API}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "User-Agent": "maia-site/1.0",
        "Idempotency-Key": chave,
      },
      body: JSON.stringify({ from: REMETENTE, to: [para], reply_to: responderPara, subject: assunto, html, text: texto }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (resposta.ok) return true;
    // Só o motivo do Resend vai para o log; os dados do cliente, não
    const erro = (await resposta.json().catch(() => null)) as { name?: string; message?: string } | null;
    console.error("[email]", resposta.status, erro?.name ?? "", erro?.message ?? "");
  } catch (erro) {
    console.error("[email]", erro instanceof Error ? erro.name : "falha de rede");
  }
  return false;
}
