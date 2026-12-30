import type Stripe from "stripe";
import { EMAIL } from "@/content/conversa";
import { daMaia, marcar, traduzir } from "@/lib/cobranca/servidor";
import { montarPago, montarRecibo } from "@/lib/email/cobranca";
import { envioDireto, enviarEmail } from "@/lib/email/enviar";
import { stripe } from "@/lib/stripe";

/**
 * Avisos da Stripe. A página de pagamento não depende daqui, porque lê o estado direto na Stripe:
 * o aviso serve para mandar o recibo ao cliente e contar para a MaIA que o dinheiro entrou.
 */
export async function POST(request: Request) {
  const segredo = process.env.STRIPE_WEBHOOK_SECRET;
  const assinatura = request.headers.get("stripe-signature");
  if (!segredo || !assinatura) return new Response(null, { status: 400 });

  let evento: Stripe.Event;
  try {
    // A assinatura vale para o corpo exato que chegou, por isso texto e não json()
    evento = await stripe().webhooks.constructEventAsync(await request.text(), assinatura, segredo);
  } catch {
    return new Response(null, { status: 400 });
  }

  if (evento.type !== "payment_intent.succeeded" || !envioDireto()) return new Response(null, { status: 200 });

  const pi = await stripe().paymentIntents.retrieve(evento.data.object.id, { expand: ["latest_charge"] });
  if (!daMaia(pi) || pi.status !== "succeeded") return new Response(null, { status: 200 });

  const c = traduzir(pi);
  const envios = [
    { campo: "avisado", mensagem: montarPago(c), para: process.env.CONTATO_DESTINO ?? EMAIL, responderPara: c.email },
    { campo: "recibo", mensagem: montarRecibo(c), para: c.email, responderPara: EMAIL },
  ] as const;

  const feitos = await Promise.all(
    envios.map(async ({ campo, mensagem, para, responderPara }) => {
      if (pi.metadata[campo]) return true;
      const saiu = await enviarEmail({ ...mensagem, para, responderPara, chave: `${campo}/${pi.id}` });
      if (saiu) await marcar(pi.id, campo);
      return saiu;
    }),
  );
  // Com erro, a Stripe tenta de novo mais tarde
  return new Response(null, { status: feitos.every(Boolean) ? 200 : 500 });
}
