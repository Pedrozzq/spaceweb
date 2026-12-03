-- =====================================================================
--  SATURNO NFC · Configuração do site (index) editável pela CRM
--  Preços do montador de pedido, parcelas, prazo, frete, itens visíveis e aviso no topo.
--  O site lê (público, só leitura) e a função mercadopago cobra pelos MESMOS preços.
--  Rodar uma vez no SQL Editor do Supabase (pode rodar de novo sem problema).
-- =====================================================================
create table if not exists public.site_config (
  id            integer primary key default 1 check (id = 1),   -- uma linha só
  dados         jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);

insert into public.site_config (id, dados) values (1, jsonb_build_object(
  'precos', jsonb_build_object('site', 630, 'cartao', 35, 'chaveiro', 30, 'tag', 40, 'crm', 90),
  'parcelas', 4,
  'prazo', '3 a 7 dias úteis',
  'frete_gratis', true,
  'itens', jsonb_build_object('site', true, 'cartao', true, 'chaveiro', true, 'tag', true, 'crm', true),
  'aviso', ''
)) on conflict (id) do nothing;

alter table public.site_config enable row level security;

-- qualquer visitante do site pode LER (são só preços e textos públicos)
drop policy if exists site_config_ler on public.site_config;
create policy site_config_ler on public.site_config for select using (true);

-- só quem entrou na CRM pode ALTERAR
drop policy if exists site_config_editar on public.site_config;
create policy site_config_editar on public.site_config for update to authenticated using (true) with check (true);

grant select on public.site_config to anon, authenticated;
grant update on public.site_config to authenticated;

-- carimba a data da última alteração
create or replace function public.site_config_carimbo() returns trigger language plpgsql as $$
begin new.atualizado_em := now(); return new; end $$;
drop trigger if exists site_config_carimbo on public.site_config;
create trigger site_config_carimbo before update on public.site_config
  for each row execute function public.site_config_carimbo();
