import "server-only";
import Stripe from "stripe";

let cliente: Stripe | undefined;

/** Sem a chave secreta não há cobrança: a página de pagamento e o painel avisam em vez de quebrar */
export const stripePronta = () => Boolean(process.env.STRIPE_SECRET_KEY);
/** Os campos do cartão rodam no navegador e pedem a chave publicável. Pix e boleto não precisam dela */
export const cartaoPronto = () => Boolean(process.env.STRIPE_PUBLISHABLE_KEY);

export function stripe() {
  const chave = process.env.STRIPE_SECRET_KEY;
  if (!chave) throw new Error("STRIPE_SECRET_KEY ausente");
  return (cliente ??= new Stripe(chave, { maxNetworkRetries: 2, timeout: 20_000 }));
}
