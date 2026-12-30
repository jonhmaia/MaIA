import { verCobranca } from "@/lib/cobranca/servidor";
import { stripePronta } from "@/lib/stripe";

/** Consulta leve que a página repete enquanto espera o Pix cair */
export async function GET(_request: Request, { params }: RouteContext<"/pagar/[codigo]/estado">) {
  const { codigo } = await params;
  const c = stripePronta() ? await verCobranca(codigo) : null;
  return Response.json({ estado: c?.estado ?? null }, { headers: { "Cache-Control": "no-store" } });
}
