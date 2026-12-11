-- Funil de 10 etapas aprovado pela Larissa em 11/12/2026.
-- Aditivo e compatível com o painel publicado: aceita os nomes antigos e os novos.
alter table public.aeon_os_deals drop constraint aeon_os_deals_stage_check;
alter table public.aeon_os_deals add constraint aeon_os_deals_stage_check check (stage = any (array[
  'Novo lead','Diagnóstico realizado','Projeto apresentado','Em atendimento','Reunião agendada',
  'Proposta enviada','Em negociação','Contrato fechado','Follow-up futuro','Não convertido',
  'Em conversa','Reunião','Proposta','Fechado','Não avançou']));

-- Mudança de etapa atualiza a última atividade e entra na linha do tempo do lead.
create or replace function public.aeon_os_deal_stage_touch()
returns trigger language plpgsql set search_path to 'public' as $$
begin
  if tg_op = 'INSERT' or new.stage is distinct from old.stage then
    new.stage_changed_at = now();
    new.last_activity_at = now();
  end if;
  return new;
end $$;

create or replace function public.aeon_os_deal_stage_log()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.stage is distinct from old.stage then
    insert into public.aeon_os_lead_events (deal_id, kind, title, channel, payload, created_by)
    values (new.id, 'stage_change', 'Etapa: ' || coalesce(old.stage,'') || ' → ' || new.stage, 'painel',
            jsonb_build_object('from', old.stage, 'to', new.stage), auth.uid());
  end if;
  return null;
end $$;
revoke all on function public.aeon_os_deal_stage_log() from public, anon, authenticated;
drop trigger if exists aeon_os_deals_stage_log on public.aeon_os_deals;
create trigger aeon_os_deals_stage_log after update of stage on public.aeon_os_deals
  for each row execute function public.aeon_os_deal_stage_log();

-- Conversão em cliente e projeto aceita "Contrato fechado" (e o antigo "Fechado").
create or replace function public.aeon_convert_deal_to_project(target_deal_id uuid)
 returns uuid language plpgsql security definer set search_path to 'pg_catalog', 'public' as $function$
declare d record; cid uuid; pid uuid; pkind text;
begin
 if not exists(select 1 from public.aeon_os_members m where m.user_id=auth.uid() and m.role in ('admin','comercial')) then raise exception 'Sem permissão comercial';end if;
 select * into d from public.aeon_os_deals where id=target_deal_id for update;
 if not found then raise exception 'Oportunidade não encontrada';end if;
 if d.stage not in ('Fechado','Contrato fechado') then raise exception 'Marque a oportunidade como Contrato fechado antes de iniciar o projeto';end if;
 if d.converted_project_id is not null then return d.converted_project_id;end if;
 cid=d.client_id;
 if cid is null and nullif(trim(d.email),'') is not null then
  select id into cid from public.aeon_os_clients where lower(email)=lower(trim(d.email)) order by created_at limit 1;
 end if;
 if cid is null then
  insert into public.aeon_os_clients(name,email,phone,notes) values(d.name,d.email,d.phone,'Cliente convertido do funil AEON')
  returning id into cid;
 end if;
 pkind=case when d.service ilike '%livro%' then 'Livro'
  when d.service ilike '%consultoria%' then 'Consultoria'
  when d.service ilike '%mentoria%' then 'Mentoria'
  when d.service ilike '%marketing%' then 'Marketing'
  when d.service ilike '%branding%' then 'Branding'
  else 'Personalizado' end;
 insert into public.aeon_os_projects(client_id,name,kind,phase,status,notes)
 values(cid,d.service||' · '||d.name,pkind,'Discernir','Em andamento','Originado da oportunidade '||d.id::text)
 returning id into pid;
 update public.aeon_os_deals set client_id=cid,converted_project_id=pid where id=d.id;
 insert into public.aeon_os_lead_events (deal_id, kind, title, channel, ref_table, ref_id, created_by)
 values (d.id, 'converted', 'Convertida em cliente e projeto', 'painel', 'aeon_os_projects', pid, auth.uid());
 return pid;
end $function$;
