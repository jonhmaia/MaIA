-- Projetos da página inicial. Visitante lê só os ativos; quem entra no painel edita.
-- O cadastro público está fechado neste projeto: "authenticated" é só quem a MaIA criou.

create type public.projeto_maia_media_type as enum ('site', 'imagem');

create table public.projetos_maia (
  id bigint generated always as identity primary key,
  slug text not null unique,
  marca text not null,
  dominio_mercado text,
  desafio text,
  solucao text,
  resultado text,
  media_type public.projeto_maia_media_type not null default 'imagem',
  embed_url text check (embed_url ~ '^https?://'),
  imagem_url text check (imagem_url ~ '^https?://'),
  logo_url text check (logo_url ~ '^https?://'),
  site_url text check (site_url ~ '^https?://'),
  is_active boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create function public.projetos_maia_atualizado() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

revoke execute on function public.projetos_maia_atualizado() from public, anon, authenticated;

create trigger projetos_maia_atualizado before update on public.projetos_maia
for each row execute function public.projetos_maia_atualizado();

alter table public.projetos_maia enable row level security;

revoke all on public.projetos_maia from anon, authenticated;
grant select on public.projetos_maia to anon;
grant select, insert, update, delete on public.projetos_maia to authenticated;

create policy "visitante lê os ativos" on public.projetos_maia for select to anon using (is_active);
create policy "painel lê todos" on public.projetos_maia for select to authenticated using (true);
create policy "painel cria" on public.projetos_maia for insert to authenticated with check (true);
create policy "painel edita" on public.projetos_maia for update to authenticated using (true) with check (true);
create policy "painel apaga" on public.projetos_maia for delete to authenticated using (true);

-- Imagens: leitura pelo endereço público, envio só pelo painel, até 5 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('projetos-maia', 'projetos-maia', true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/avif']);

create policy "painel envia imagem" on storage.objects for insert to authenticated with check (bucket_id = 'projetos-maia');
