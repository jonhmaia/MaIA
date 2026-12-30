import { createSupabasePublic } from "./supabase/public-data";
import type { Tables } from "./supabase/types";

export type ProjetoMaia = Tables<"projetos_maia">;

export async function getProjetosMaia(): Promise<ProjetoMaia[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.warn("[projetos_maia] variáveis do Supabase ausentes: a seção de projetos fica vazia.");
    return [];
  }

  const supabase = createSupabasePublic();

  const { data, error } = await supabase
    .from("projetos_maia")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[projetos_maia] falha ao carregar:", error.message);
    return [];
  }

  return data ?? [];
}
