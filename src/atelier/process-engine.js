'use strict';
(function(){
const css=document.createElement('style');css.textContent='#processEngine .pe-hero{background:linear-gradient(110deg,#294c61,#729ab0);padding:26px;color:#fff;border-radius:17px;margin-bottom:20px}#processEngine .pe-hero h2{font:34px Georgia,serif;color:#fff}#processEngine .pe-cards{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}#processEngine .pe-card{background:#fff;border:1px solid #dce6eb;border-radius:13px;padding:18px}#processEngine .pe-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:15px 0}#processEngine .pe-steps div{background:#edf4f7;border-radius:10px;padding:13px;color:#294c61}#processEngine .pe-actions{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}#processEngine .pe-note{background:#f5f7f8;border-radius:10px;padding:15px;margin:15px 0;color:#5b7280}@media(max-width:760px){#processEngine .pe-cards,#processEngine .pe-steps{grid-template-columns:1fr}}';document.head.appendChild(css);
const tab=document.createElement('button');tab.dataset.tab='processEngine';tab.textContent='Motor de processos';document.querySelector('#app nav').appendChild(tab);
document.querySelector('#app').insertAdjacentHTML('beforeend','<section class="tab" id="processEngine"><div class="pe-hero"><small>AEON · PROCESSOS INTEGRADOS</small><h2>Motor de processos</h2><p style="color:#e5eef3">Transforme oportunidades fechadas em operações organizadas.</p></div><div class="pe-steps"><div><b>01 · Comercial</b><p>Negócio fechado e cliente identificada</p></div><div><b>02 · Produção</b><p>Projeto, livro e checklist de execução</p></div><div><b>03 · Comunicação</b><p>Três conteúdos para divulgar a autora</p></div></div><div class="pe-note">A ativação é manual e exige confirmação. Ela cria registros internos, sem enviar cobranças, mensagens ou publicações. Valores e datas financeiras devem ser aprovados antes de gerar parcelas.</div><div class="pe-actions"><label>Pesquisar oportunidade <input id="peSearch" placeholder="Nome, serviço, e-mail"></label><label>Etapa <select id="peFilter"><option value="">Todas</option><option value="ready">Prontas para ativação</option><option value="active">Já ativadas</option></select></label><button type="button" class="secondary" id="peReload">Atualizar</button></div><div id="peCards" class="pe-cards"></div><p id="peStatus" role="alert"></p></section>');
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const won=x=>/ganh|fechad|vend|contratad|convertid|aprovad/i.test(x.stage||'');
const isBook=x=>/livro|book|editorial|coautoria/i.test(x.service||'');
const mark=id=>'AEON_PROCESS_ENGINE:'+id;
function render(){
if(plusRole!=='admin'){tab.style.display='none';return}tab.style.display='';
const term=$('#peSearch').value.toLowerCase(),filter=$('#peFilter').value;
const deals=(state.deals||[]).filter(x=>won(x)&&(!term||(x.name+' '+x.email+' '+x.service).toLowerCase().includes(term))&&(!filter||(filter==='active'?!!x.converted_project_id:!x.converted_project_id)));
$('#peCards').innerHTML=deals.length?deals.map(x=>{const active=!!x.converted_project_id;return '<article class="pe-card"><small>'+esc(x.service||'Serviço')+'</small><h3>'+esc(x.name)+'</h3><p class="muted">'+esc(x.email||'')+' · '+esc(x.stage)+'</p><p><b>'+money(x.value)+'</b> · '+(active?'Projeto vinculado':'Aguardando ativação')+'</p><button type="button" '+(active?'class="secondary"':'')+' data-pe-activate="'+esc(x.id)+'">'+(active?'Verificar etapas / completar pendências':'Ativar processo')+'</button></article>'}).join(''):'<p class="muted">Nenhuma oportunidade fechada nesta seleção. Feche uma oportunidade no CRM para ativar o processo.</p>';
}
async function activate(id){
const deal=(state.deals||[]).find(x=>x.id===id);if(!deal||!won(deal))throw Error('Oportunidade não está fechada.');
const client=(state.clients||[]).find(x=>x.id===deal.client_id)|| (state.clients||[]).find(x=>deal.email&&x.email?.toLowerCase()===deal.email.toLowerCase());
if(!client)throw Error('Vincule primeiro uma cliente ao negócio no CRM. Nenhum cadastro duplicado foi criado.');
const book=isBook(deal),marker=mark(id);
if(!confirm('Ativar '+(book?'fluxo editorial de livro':'fluxo de consultoria')+' para '+deal.name+'? Serão criados registros internos sem enviar mensagens ou cobranças.'))return;
let project=(state.projects||[]).find(x=>x.id===deal.converted_project_id)||(state.projects||[]).find(x=>x.notes?.includes(marker));
if(!project){
const p=await api('aeon_os_projects','POST',{client_id:client.id,name:(book?'Livro · ':'Projeto · ')+deal.name,kind:book?'Livro':'Consultoria',phase:'Onboarding',status:'Em andamento',progress:0,owner:'A definir',notes:marker+' · Origem: '+(deal.service||'CRM')});
project=p[0];if(!project?.id)throw Error('Projeto não retornou identificador.');
}
if(deal.converted_project_id!==project.id)await api('aeon_os_deals?id=eq.'+encodeURIComponent(deal.id),'PATCH',{client_id:client.id,converted_project_id:project.id});
const base=['Confirmar escopo, contrato e pagamento inicial','Reunir briefing e materiais da cliente','Agendar reunião de alinhamento','Validar cronograma e responsáveis'];
const editorial=['Analisar manuscrito e referências','Construir arquitetura da mensagem','Enviar arquitetura para aprovação','Acompanhar escrita e capítulos','Revisão editorial e textual','Diagramação e aprovação da prova','Orçamento e conferência de impressão','Conferir entrega final e encerramento'];
const consulting=['Definir diagnóstico e objetivos','Estruturar plano estratégico','Revisar entregáveis com a cliente','Validar entrega e encerramento'];
const tasks=[...base,...(book?editorial:consulting)];
const existing=await api('aeon_os_tasks?select=id,title,notes&project_id=eq.'+encodeURIComponent(project.id)+'&limit=500');
for(const title of tasks){if(existing.some(t=>t.title===title&&t.notes?.includes(marker)))continue;await api('aeon_os_tasks','POST',{project_id:project.id,title,status:'Pendente',priority:'Normal',deadline:null,owner:'A definir',notes:marker+' · Etapa gerada pelo motor; definir responsável e prazo.'})}
if(book){
const flows=await api('aeon_os_book_workflows?select=id&project_id=eq.'+encodeURIComponent(project.id)+'&limit=10');
if(!flows.length)await api('aeon_os_book_workflows','POST',{project_id:project.id,working_title:'Título a definir · '+deal.name,stage:'Briefing',owner:'A definir',blocker:'',notes:marker});
const titles=['Apresentação da autora e da mensagem','Por que este livro precisa existir','Bastidores da construção do livro'];
const contents=await api('aeon_os_content_calendar?select=id,title,notes&project_id=eq.'+encodeURIComponent(project.id)+'&limit=100');
for(const title of titles){if(contents.some(x=>x.title===title&&x.notes?.includes(marker)))continue;await api('aeon_os_content_calendar','POST',{client_id:client.id,project_id:project.id,title,channel:'Instagram',format:'Carrossel',audience:'Autora',status:'Ideia',owner:'A definir',caption:'',notes:marker+' · Briefing e aprovação pendentes.'})}
}
await load();$('#peStatus').textContent='Processo ativado: projeto vinculado, checklist '+(book?'editorial e três ideias de conteúdo':'de consultoria')+' organizados. Defina prazos e responsáveis.';toast('Processo organizado na AEON OS.');
}
$('#peSearch').oninput=render;$('#peFilter').onchange=render;$('#peReload').onclick=async()=>{try{await load()}catch(e){$('#peStatus').textContent=e.message}};
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-pe-activate]');if(!b)return;b.disabled=true;$('#peStatus').textContent='Organizando processo...';try{await activate(b.dataset.peActivate)}catch(e){$('#peStatus').textContent='Atenção: '+e.message+' Verifique os registros antes de tentar novamente.'}finally{b.disabled=false}});
tab.onclick=()=>{all('[data-tab]').forEach(x=>x.classList.toggle('active',x===tab));all('.tab').forEach(x=>x.classList.toggle('active',x.id==='processEngine'));render()};
const previous=load;load=async function(){await previous();render()};
render();
})();