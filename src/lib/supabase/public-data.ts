import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// Cliente sem cookies/sessão: usado em Server Components públicos.
// A tabela projetos_maia tem policy de leitura pública para itens ativos.
export function createSupabasePublic() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
}
