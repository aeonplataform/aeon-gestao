-- Rodar SOMENTE junto com a publicação do painel novo (o painel antigo não conhece os nomes novos).
-- Backup prévio: backup_20261211.aeon_os_deals.
update public.aeon_os_deals set stage = case stage
  when 'Em conversa' then 'Em atendimento'
  when 'Reunião' then 'Reunião agendada'
  when 'Proposta' then 'Proposta enviada'
  when 'Fechado' then 'Contrato fechado'
  when 'Não avançou' then 'Não convertido'
  else stage end
where stage in ('Em conversa','Reunião','Proposta','Fechado','Não avançou');
-- Depois de conferido, restringir a constraint só aos 10 nomes novos.
