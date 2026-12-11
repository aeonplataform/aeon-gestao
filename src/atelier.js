'use strict';
// The Atelier is the single application shell. Existing records, permissions,
// production workflows and provider integrations remain in the same database.
const ATELIER_MODULES={
 commandCenter:['Central de comando','Prazos, bloqueios e prioridades da operação.'],
 processEngine:['Motor de processos','Ativação de projetos e checklists de vendas fechadas.'],
 architectureStudio:['Arquitetura da mensagem','Persona, narrativa, capítulos e versões da arquitetura.'],
 contentStudio:['Planejamento mensal','Pautas, carrosséis, legendas e produção por mês.'],
 files:['Arquivos e versões','Acervo privado e versões liberadas para as clientes.'],
 approvals:['Aprovações editoriais','Histórico das entregas e decisões de aprovação.'],
 scope:['Escopo e extras','Solicitações adicionais e alterações de escopo.'],
 meetings:['Notas de reuniões do Ateliê','Reuniões já registradas no acervo operacional.'],
 timeline:['Agenda de compromissos','Calendário dos compromissos registrados no Ateliê.'],
 billing:['Planos e parcelas','Contratos e parcelas do acervo operacional.'],
 ledger:['Pagamentos e estornos','Histórico de recebimentos registrados nos planos.'],
 costs:['Custos de produção','Custos por fornecedor e projeto.'],
 reminders:['Lembretes de parcelas','Rascunhos para conferir e enviar.'],
 marketing:['Calendário das autoras','Publicações registradas no calendário do Ateliê.'],
 books:['Etapas detalhadas dos livros','Prazos de manuscrito, bloqueios e produção.']
};
let atelierModule=null;
const atelierMenuGroups=[
 ['Atelier',[['dashboard','◈','Visão geral'],['crm','♧','Clientes & CRM'],['proposals','▤','Propostas'],['contracts','✎','Contratos']]],
 ['Produção e entregas',[['clients','▤','Livros e autoras'],['strategy','✧','Consultorias'],['tasks','✓','Tarefas'],['studio','▦','Conteúdo & lançamento'],['launch','◇','Estratégias de lançamento'],['processos','◈','Mapa de processos']]],
 ['Gestão e relacionamento',[['finance','◇','Financeiro'],['calendar','◷','Agenda & prazos'],['meetings','☷','Reuniões & notas'],['funnels','⌘','Diagnósticos e funis'],['portal','♧','Portal das clientes']]],
 ['Inteligência e estrutura',[['brain','✦','Agentes AEON'],['automations','⟳','Automações & relatórios'],['hub','▣','Biblioteca interna'],['team','♙','Equipe & acesso'],['settings','⚙','Configurações']]]
];
function atelierViewAllowed(id){return !isCreative()||creativeViews.has(id);}
function atelierMenu(){return atelierMenuGroups.map(([label,items])=>{const visible=items.filter(([id])=>atelierViewAllowed(id));return visible.length?`<div class="atelier-group">${esc(label)}</div>${visible.map(([id,icon,name])=>`<button data-view="${id}" class="${view===id?'active':''}" ${view===id?'aria-current="page"':''}><i aria-hidden="true">${icon}</i>${esc(name)}</button>`).join('')}`:''}).join('');}
shell=function(){
 if(!access)return;
 const label=atelierMenuGroups.flatMap(x=>x[1]).find(x=>x[0]===view)?.[2]||'Atelier';
 $('app').innerHTML=`<div class="shell atelier-shell"><aside class="sidebar"><a class="atelier-logo" href="/" aria-label="Atelier AEON · Início"><img src="/aeon-logo.svg" alt="AEON"></a><div class="atelier-tag">aquilo que atravessa o tempo</div><nav class="nav" aria-label="Atelier AEON">${atelierMenu()}</nav><div class="atelier-aside"><b>Seu atelier, em um só lugar.</b><p>Discernir · Organizar · Estruturar · Materializar · Propagar</p></div><div class="sidebar-footer">${isCreative()?'Diretoria criativa · Comercial e criação':'Atelier AEON · acesso restrito'}</div></aside><div class="main"><header class="topbar"><div class="atelier-top-title"><span class="eyebrow">AEON / ATELIER</span><strong>${esc(label)}</strong></div><label class="search"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="Buscar nesta seção…" aria-label="Buscar nesta seção" value="${esc(query)}"></label><div class="top-actions"><span class="atelier-connected">Dados conectados</span><button class="iconbutton" id="refresh">Atualizar</button><button class="iconbutton" id="logout">Sair</button><span class="avatar">ae</span></div></header><main class="content" id="content" aria-label="${esc(label)}"></main></div></div>`;
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>go(b.dataset.view));
 $('search').oninput=e=>{query=e.target.value;render();};$('refresh').onclick=manualRefresh;$('logout').onclick=logout;render();
};
const atelierDashboardBase=dashboard;
dashboard=function(){
 const original=atelierDashboardBase(),tail=original.slice(original.indexOf('<div class="dashboard-people">'));
 const active=writerProjects().filter(p=>!bookClosed(p)),consults=consultationProjects().filter(p=>p.status!=='Concluído'),pending=data.tasks.filter(t=>t.status!=='Concluída');
 return `<section class="atelier-hero"><span class="eyebrow">BEM-VINDA AO SEU ATELIER</span><h1>Ideias extraordinárias merecem uma estrutura à altura.</h1><p>Da primeira conversa à obra materializada, tudo conectado em uma única jornada.</p><div class="filters"><button class="btn atelier-white" data-go="crm">Abrir clientes & CRM</button>${!isCreative()?'<button class="btn atelier-white" data-go="processos">Ver todos os processos</button>':''}</div></section><div class="atelier-section-head"><h2>Seu universo em movimento</h2><span class="muted">Indicadores da operação</span></div><div class="brand-metrics">${metric('Livros em acompanhamento',active.length,'Obras em produção')}${metric('Consultorias',consults.length,'Ecossistemas em construção')}${metric('Conversas no CRM',leadRows().filter(l=>!['Fechado','Não avançou'].includes(l.stage)).length,'Relacionamentos ativos')}${metric('Demandas abertas',pending.length,'Próximos passos da equipe')}</div><div class="atelier-section-head"><h2>A jornada AEON</h2></div><div class="atelier-journey">${[['Discernir & organizar','Diagnóstico, persona, mensagem, proposta e briefing.'],['Estruturar & materializar','Contrato, cronograma, arquitetura, capítulos e entregáveis.'],['Propagar','Posicionamento, lançamento, relacionamento e resultados.']].map(([title,body])=>`<article class="panel"><span class="atelier-feature" aria-hidden="true">✧</span><div><h3>${title}</h3><p class="muted">${body}</p></div></article>`).join('')}</div><div class="atelier-section-head"><h2>Prioridades do atelier</h2><span class="muted">Cada mensagem, um próximo passo.</span></div>${tail}`;
};
function atelierProcesses(){
 const cards=[['Discernir','Comercial & diagnóstico','Diagnósticos, leads, propostas, contratos e atendimento.','crm'],['Organizar','Cliente & consultoria','Cadastro, ecossistema, mapa mental, materiais e tarefas.','strategy'],['Estruturar','Arquitetura editorial','Persona, narrativa, capítulos e direção da obra.','brain'],['Materializar','Produção do livro','Escrita, revisão, capa, diagramação e acompanhamento.','clients'],['Propagar','Conteúdo & lançamento','Calendário editorial, carrosséis e campanhas.','studio'],['Sustentar','Financeiro & relacionamento','Contratos, parcelas, recebimentos, custos e portal.','finance']];
 return title('AEON / PROCESSOS','A jornada de cada projeto','Da primeira conversa à entrega, todos os recursos no mesmo Ateliê.')+`<div class="atelier-process-grid">${cards.map(([step,name,text,dest])=>`<article class="panel"><span class="eyebrow">${step}</span><h2>${name}</h2><p class="muted">${text}</p><button class="btn" data-go="${dest}">Abrir ${name.toLowerCase()}</button></article>`).join('')}</div>${currentRole==='admin'?`<section class="panel section-space"><h2>Atelier operacional</h2><p class="muted">Ferramentas de produção e histórico operacional no mesmo acesso.</p><div class="atelier-module-grid">${Object.entries(ATELIER_MODULES).map(([id,[name,description]])=>`<button class="atelier-module" data-atelier-module="${id}"><strong>${name}</strong><span>${description}</span></button>`).join('')}</div></section>`:''}`;
}
const atelierRenderBase=render,atelierGoBase=go,atelierBindBase=bindContent;
render=function(){
 if(!access||!$('content'))return;
 if(view==='processos'){
  if(isCreative()){view='dashboard';return atelierRenderBase();}
  if(atelierModule&&$('atelierFrame')?.dataset.atelierModule===atelierModule)return;
  $('content').innerHTML=atelierModule&&currentRole==='admin'?`<div class="heading"><div><span class="eyebrow">ATELIER OPERACIONAL</span><h1>${esc(ATELIER_MODULES[atelierModule][0])}</h1><p class="muted">${esc(ATELIER_MODULES[atelierModule][1])}</p></div><button class="btn secondary" data-atelier-back>Todos os processos</button></div><div class="atelier-frame"><iframe id="atelierFrame" data-atelier-module="${atelierModule}" title="${esc(ATELIER_MODULES[atelierModule][0])}" src="/atelier/operacoes.html?embedded=1&tab=${atelierModule}" referrerpolicy="same-origin"></iframe></div>`:atelierProcesses();
  bindContent();bindWorkspace();
 }else atelierRenderBase();
};
go=function(next){if(next!=='processos')atelierModule=null;if(next==='processos'&&!isCreative()){view=next;query='';shell();window.scrollTo(0,0);return;}return atelierGoBase(next);};
bindContent=function(){atelierBindBase();document.querySelectorAll('[data-atelier-module]').forEach(b=>b.onclick=()=>{if(currentRole!=='admin')return;atelierModule=b.dataset.atelierModule;if(ATELIER_MODULES[atelierModule])go('processos');});document.querySelectorAll('[data-atelier-back]').forEach(b=>b.onclick=()=>{atelierModule=null;render();});};
window.atelierOperationalToken=async()=>{if(!access||currentRole!=='admin')throw Error('Este módulo exige acesso da administração.');return token();};
window.atelierOperationalConfig=()=>{if(!access||currentRole!=='admin')throw Error('Acesso não autorizado.');return {url:SUPABASE_URL,publishableKey:PUBLISHABLE_KEY,role:currentRole};};
window.addEventListener('message',e=>{const frame=$('atelierFrame');if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.type!=='aeon-operational-height')return;const height=Number(e.data.height);if(Number.isFinite(height))frame.style.height=Math.max(780,Math.min(9000,height+30))+'px';});
const atelierAuthBase=authScreen;
authScreen=function(...args){atelierAuthBase(...args);if(CLIENT_PORTAL)return;document.body.classList.add('atelier-auth');const box=document.querySelector('.auth-box');box?.querySelector('.eyebrow')?.replaceChildren(document.createTextNode('AEON · ATELIER DE GESTÃO'));if((args[0]||'login')==='login'&&box){box.querySelector('h2').textContent='Seu atelier de gestão';box.querySelector('p.muted').textContent='Seu espaço para organizar mensagens, conectar projetos e acompanhar cada próximo passo.';}const submit=$('authForm')?.querySelector('[type=submit]');if(submit)submit.textContent=submit.textContent.replace(/\s*→\s*$/,'');};
const atelierBootBase=boot;
boot=async function(){const hash=location.hash.slice(1);if(hash&&!hash.includes('=')&&!hash.includes('access_token')){const old={home:'dashboard',pipeline:'crm',projects:'clients',editorial:'clients',agenda:'calendar',automations:'automations',settings:'settings',processos:'processos',proposals:'proposals',contracts:'contracts',crm:'crm',finance:'finance'};if(ATELIER_MODULES[hash]){view='processos';atelierModule=hash;}else if(old[hash])view=old[hash];history.replaceState(null,'',location.pathname);}await atelierBootBase();};
