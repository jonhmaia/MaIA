import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";

const lista = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

type Usuario = { email?: string; email_confirmed_at?: string | null };

/**
 * O Supabase é dividido com outro site, então estar logado não basta para mexer com dinheiro:
 * o e-mail precisa estar em ADMIN_EMAILS e confirmado. Sem a variável, ninguém passa.
 */
const ehAdmin = (usuario: Usuario | null) =>
  Boolean(usuario?.email && usuario.email_confirmed_at && lista().includes(usuario.email.toLowerCase()));

async function usuarioAtual() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  return user;
}

/** Para as páginas de cobrança, que explicam o que falta em vez de sumir */
export const podeCobrar = async () => ehAdmin(await usuarioAtual());

/** Primeira linha de toda ação de cobrança */
export async function exigirAdmin() {
  if (!ehAdmin(await usuarioAtual())) redirect("/admin/cobrancas");
}
