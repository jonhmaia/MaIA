import { podeCobrar } from "@/lib/admin";
import { stripePronta } from "@/lib/stripe";

/** O que impede usar as cobranças agora, ou nulo quando está tudo certo */
export async function oQueFalta() {
  if (!(await podeCobrar())) {
    return {
      titulo: "Esta conta não está liberada para cobranças",
      texto: "Inclua o e-mail dela na variável ADMIN_EMAILS do servidor. É uma trava à parte porque aqui passa dinheiro.",
    };
  }
  if (!stripePronta()) {
    return {
      titulo: "Falta conectar a Stripe",
      texto: "Preencha STRIPE_SECRET_KEY no servidor. O passo a passo está no README.",
    };
  }
  return null;
}

export default function Falta({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="adminContainer">
      <div className="adminEmpty">
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </div>
    </div>
  );
}
