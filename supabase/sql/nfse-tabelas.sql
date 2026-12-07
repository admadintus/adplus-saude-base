-- Tabelas do emissor de NFS-e (aplicado em 24/11/2026). Só a função (service_role) acessa.
create table if not exists public.nfse_cfg (k text primary key, v jsonb not null default '{}'::jsonb, updated_at timestamptz default now());
create table if not exists public.nfse_seq (amb text primary key, n bigint not null default 0);
create table if not exists public.nfse_notas (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), created_by uuid, created_by_name text, amb text not null, appt_id text, pid text, pname text, tomador_doc text, tomador_nome text, valor_cents integer not null, descricao text, cod_serv text, n bigint, dps_id text, status text not null default 'pendente', chave text, xml_dps text, xml_nfse text, erro text);
-- RLS ligada sem políticas; função nfse_next(amb) gera o número da DPS.
alter table public.nfse_notas add column if not exists canc_status text, add column if not exists canc_motivo text, add column if not exists canc_por text, add column if not exists canc_em timestamptz, add column if not exists canc_dec_por text, add column if not exists canc_dec_em timestamptz, add column if not exists canc_obs text;
