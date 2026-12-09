-- =====================================================================
-- Lista de espera (Agenda) e Plano de metas da equipe (Financeiro › Metas)
-- Duas coleções na tabela public.docs: ws_ret (lista de espera) e ws_meta (plano de metas).
-- Lista de espera: administrador e recepção leem e escrevem.
-- Plano de metas: administrador e recepção leem; só o administrador altera.
-- Profissional não lê nem escreve nenhuma das duas.
-- As políticas são ADICIONAIS (não mexem nas existentes) e só valem para essas duas coleções.
-- Pode ser rodado mais de uma vez. Depende de public.app_role() e auth.uid().
-- Rode depois dos SQL de eventos (passo 4 de CONFIGURAR-NOVA-CLINICA.md).
-- NÃO rode se a clínica já usa o SQL do Workspace do Adintus (ele já cobre ws_ret e ws_meta).
-- =====================================================================

drop policy if exists espera_metas_select on public.docs;
create policy espera_metas_select on public.docs for select to authenticated using (
  coll in ('ws_ret','ws_meta') and public.app_role() in ('admin','recepcao')
);

drop policy if exists espera_metas_insert on public.docs;
create policy espera_metas_insert on public.docs for insert to authenticated with check (
  (coll = 'ws_ret'  and public.app_role() in ('admin','recepcao'))
  or (coll = 'ws_meta' and public.app_role() = 'admin')
);

drop policy if exists espera_metas_update on public.docs;
create policy espera_metas_update on public.docs for update to authenticated
  using      ((coll = 'ws_ret' and public.app_role() in ('admin','recepcao')) or (coll = 'ws_meta' and public.app_role() = 'admin'))
  with check ((coll = 'ws_ret' and public.app_role() in ('admin','recepcao')) or (coll = 'ws_meta' and public.app_role() = 'admin'));

drop policy if exists espera_metas_delete on public.docs;
create policy espera_metas_delete on public.docs for delete to authenticated
  using ((coll = 'ws_ret' and public.app_role() in ('admin','recepcao')) or (coll = 'ws_meta' and public.app_role() = 'admin'));
