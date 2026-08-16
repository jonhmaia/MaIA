import { createSupabasePublic } from "./supabase/public-data";
import type { Tables } from "./supabase/types";

export type ProjetoMaia = Tables<"projetos_maia">;

export async function getProjetosMaia(): Promise<ProjetoMaia[]> {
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
