"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { TablesInsert, TablesUpdate } from "@/lib/supabase/types";

export type ProjetoFormState = { error?: string } | undefined;

const STORAGE_BUCKET = "projetos-maia";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function requireAuthenticatedClient() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  return supabase;
}

function readText(formData: FormData, key: string): string | null {
  const value = String(formData.get(key) ?? "").trim();
  return value.length > 0 ? value : null;
}

async function uploadImage(
  supabase: Awaited<ReturnType<typeof createSupabaseServer>>,
  file: File,
  folder: string,
): Promise<{ url?: string; error?: string }> {
  if (!file.type.startsWith("image/")) {
    return { error: "O arquivo enviado precisa ser uma imagem." };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { error: "A imagem precisa ter no máximo 5 MB." };
  }

  const extension = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, file, { contentType: file.type });

  if (error) {
    return { error: `Falha no upload da imagem: ${error.message}` };
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return { url: data.publicUrl };
}

export async function saveProjetoAction(
  _prev: ProjetoFormState,
  formData: FormData,
): Promise<ProjetoFormState> {
  const supabase = await requireAuthenticatedClient();

  const marca = readText(formData, "marca");
  if (!marca) {
    return { error: "O campo Marca é obrigatório." };
  }

  const mediaType = formData.get("media_type") === "site" ? "site" : "imagem";
  const embedUrl = readText(formData, "embed_url");
  const siteUrl = readText(formData, "site_url");

  let imagemUrl = readText(formData, "imagem_url_atual");
  let logoUrl = readText(formData, "logo_url_atual");

  const imagemFile = formData.get("imagem_file");
  if (imagemFile instanceof File && imagemFile.size > 0) {
    const upload = await uploadImage(supabase, imagemFile, "capas");
    if (upload.error) return { error: upload.error };
    imagemUrl = upload.url ?? imagemUrl;
  }

  const logoFile = formData.get("logo_file");
  if (logoFile instanceof File && logoFile.size > 0) {
    const upload = await uploadImage(supabase, logoFile, "logos");
    if (upload.error) return { error: upload.error };
    logoUrl = upload.url ?? logoUrl;
  }

  if (mediaType === "site" && !embedUrl) {
    return { error: "Para mídia do tipo Site, informe a URL de embed." };
  }
  if (mediaType === "imagem" && !imagemUrl) {
    return { error: "Para mídia do tipo Imagem, envie uma imagem ilustrativa." };
  }

  const slugRaw = readText(formData, "slug");
  const slug = slugRaw ? slugify(slugRaw) : slugify(marca);

  const displayOrderRaw = Number(formData.get("display_order") ?? 0);
  const displayOrder = Number.isFinite(displayOrderRaw) ? Math.trunc(displayOrderRaw) : 0;

  const base = {
    marca,
    slug,
    dominio_mercado: readText(formData, "dominio_mercado"),
    desafio: readText(formData, "desafio"),
    solucao: readText(formData, "solucao"),
    resultado: readText(formData, "resultado"),
    media_type: mediaType,
    embed_url: mediaType === "site" ? embedUrl : null,
    imagem_url: imagemUrl,
    logo_url: logoUrl,
    site_url: siteUrl,
    is_active: formData.get("is_active") === "on",
    display_order: displayOrder,
  } satisfies TablesInsert<"projetos_maia">;

  const idRaw = readText(formData, "id");
  const id = idRaw ? Number(idRaw) : null;

  if (id) {
    const { error } = await supabase
      .from("projetos_maia")
      .update(base satisfies TablesUpdate<"projetos_maia">)
      .eq("id", id);

    if (error) {
      return {
        error: error.code === "23505"
          ? "Já existe um projeto com esse slug. Escolha outro."
          : `Não foi possível salvar: ${error.message}`,
      };
    }
  } else {
    const { error } = await supabase.from("projetos_maia").insert(base);

    if (error) {
      return {
        error: error.code === "23505"
          ? "Já existe um projeto com esse slug. Escolha outro."
          : `Não foi possível salvar: ${error.message}`,
      };
    }
  }

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function deleteProjetoAction(formData: FormData): Promise<void> {
  const supabase = await requireAuthenticatedClient();

  const id = Number(formData.get("id"));
  if (Number.isFinite(id)) {
    await supabase.from("projetos_maia").delete().eq("id", id);
  }

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}
