'use strict';
// Funil comercial de 10 etapas, quadro com arrastar e soltar, origem do lead e linha do tempo.
// Lê aeon_os_deals e aeon_os_lead_events (preenchidas pelo site e pelo painel). Não cria dados fictícios.
DB.leadEvents='aeon_os_lead_events';
const funilLoadBase=loadData;
loadData=async function(){
 await funilLoadBase();
 if(!Array.isArray(data.deals))data.deals=[];
 data.deals=data.deals.map(d=>({...d,stage:normStage(d.stage)}));
 if(!Array.isArray(data.leadEvents))data.leadEvents=[];
};
const STALE_DAYS=7;
let crmOrigin='Todas',crmService='Todos';
const ORIGIN_LABELS={instagram:'Instagram',evento:'Evento',indicacao:'Indicação',whatsapp:'WhatsApp',direto:'Direto'};
function originLabel(v){if(!v)return 'Origem não registrada';return ORIGIN_LABELS[String(v).toLowerCase()]||v;}
function lastTouch(l){return l.last_activity_at||l.stage_changed_at||l.created_at;}
function daysSince(iso){if(!iso)return null;return Math.floor((Date.now()-new Date(iso).getTime())/86400000);}
function isStale(l){const d=daysSince(lastTouch(l));return !CLOSED_STAGES.includes(l.stage)&&d!==null&&d>=STALE_DAYS;}
function leadEvents(l){if(!l||String(l.id).startsWith('diag:'))return [];return (data.leadEvents||[]).filter(e=>e.deal_id===l.id).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));}
const EVENT_LABELS={site_form:'Formulário do site',diagnostic_started:'Iniciou o diagnóstico',diagnostic_completed:'Concluiu o diagnóstico',whatsapp_click:'Clicou no WhatsApp',stage_change:'Mudança de etapa',note:'Observação',meeting:'Reunião',proposal:'Proposta',converted:'Conversão em cliente'};
function utmLine(u){if(!u||typeof u!=='object')return '';const parts=[['Fonte',u.utm_source||u.source],['Meio',u.utm_medium||u.medium],['Campanha',u.utm_campaign||u.campaign],['Conteúdo',u.utm_content||u.content],['Termo',u.utm_term||u.term]].filter(p=>p[1]);return parts.map(p=>`${p[0]}: ${esc(p[1])}`).join(' · ');}
function crmFilters(rows){const origins=[...new Set(rows.map(l=>originLabel(l.origem)))].sort();const services=[...new Set(rows.map(l=>l.service||'Livro'))].sort();return `<div class="filters crm-filters"><label class="muted">Origem <select id="crmOrigin">${opts(['Todas',...origins],crmOrigin)}</select></label><label class="muted">Serviço <select id="crmService">${opts(['Todos',...services],crmService)}</select></label><span class="muted crm-hint">Arraste um cartão para outra etapa ou use o seletor do cartão.</span></div>`;}
function crmCard(l){const stale=isStale(l),days=daysSince(lastTouch(l));const diag=l.diagnostic_id?(l.diagnostic_status==='iniciado'?'Diagnóstico iniciado':'Diagnóstico AEON'):(l.diagnostic_status==='iniciado'?'Diagnóstico iniciado':'');const late=l.next_contact&&l.next_contact<localDate()&&!CLOSED_STAGES.includes(l.stage);
 return `<article class="crm-lead funil-card${stale?' is-stale':''}" draggable="true" data-drag="${esc(l.id)}"><button class="deal-title" data-detail="${esc(l.id)}">${esc(l.name)}</button><small>${esc(l.service||'Livro')} · ${esc(originLabel(l.origem))}</small>${diag?`<span class="pill">${esc(diag)}</span>`:''}<strong class="crm-value">${Number(l.value)?money(l.value):'Valor a definir'}</strong>${l.next_contact?`<small class="${late?'funil-late':''}">Próximo contato: ${day(l.next_contact)}</small>`:''}${stale?`<small class="funil-stale">Sem movimento há ${days} dias</small>`:''}<select data-stage="${esc(l.id)}" aria-label="Etapa de ${esc(l.name)}">${opts(STAGES,l.stage)}</select><div class="crm-actions"><button class="textbutton" data-edit="deals" data-id="${esc(l.id)}">Editar</button>${btn('Excluir','crm-trash',l.id,'textbutton danger-text')}</div></article>`;}
const funilCrmBase=crm;
crm=function(){
 if(typeof crmTrashView!=='undefined'&&crmTrashView)return funilCrmBase();
 const all=leadRows().map(l=>({...l,stage:normStage(l.stage)}));
 let rows=all.filter(matches);
 if(crmOrigin!=='Todas')rows=rows.filter(l=>originLabel(l.origem)===crmOrigin);
 if(crmService!=='Todos')rows=rows.filter(l=>(l.service||'Livro')===crmService);
 const open=rows.filter(l=>!CLOSED_STAGES.includes(l.stage)),stale=open.filter(isStale);
 return serviceHead('COMERCIAL','Relacionamentos que podem virar uma obra.','Cada contato identificado pelo site, pelo diagnóstico ou pela equipe, do primeiro interesse ao contrato.',`<button class="btn" data-new="deals">+ Novo lead</button>`+btn('Lixeira','crm-trash-view','','ghost'))
 +`<div class="cards">${metric('Em aberto',open.length,'Oportunidades fora de Contrato fechado e Não convertido')}${metric('Paradas',stale.length,'Sem movimento há '+STALE_DAYS+' dias ou mais')}${metric('Contratos fechados',rows.filter(l=>l.stage==='Contrato fechado').length,'No filtro atual')}</div>`
 +crmFilters(all)
 +`<div class="board premium-crm funil-board">${STAGES.map(stage=>{const lane=rows.filter(l=>l.stage===stage);return `<section class="lane" data-lane="${esc(stage)}"><div class="lane-header"><strong>${esc(stage)}</strong>${pill(String(lane.length))}</div>${lane.map(crmCard).join('')||'<p class="muted">Sem oportunidades.</p>'}</section>`}).join('')}</div>`;
};
async function moveLead(id,stage){const l=findLead(id);if(!l||normStage(l.stage)===stage)return;try{await persistDeal(l,{stage});await loadData();render();toast('Etapa atualizada: '+stage+'.');}catch(e){toast(e.message);render();}}
const funilBindBase=bindContent;
bindContent=function(){
 funilBindBase();
 if(view!=='crm')return;
 const o=$('crmOrigin'),s=$('crmService');
 if(o)o.onchange=e=>{crmOrigin=e.target.value;render()};
 if(s)s.onchange=e=>{crmService=e.target.value;render()};
 document.querySelectorAll('[data-drag]').forEach(card=>{card.ondragstart=e=>{e.dataTransfer.setData('text/plain',card.dataset.drag);e.dataTransfer.effectAllowed='move';card.classList.add('dragging')};card.ondragend=()=>card.classList.remove('dragging')});
 document.querySelectorAll('[data-lane]').forEach(lane=>{lane.ondragover=e=>{e.preventDefault();lane.classList.add('drop-target')};lane.ondragleave=()=>lane.classList.remove('drop-target');lane.ondrop=e=>{e.preventDefault();lane.classList.remove('drop-target');const id=e.dataTransfer.getData('text/plain');if(id)moveLead(id,lane.dataset.lane)}});
};
function journeyHTML(l){
 const ev=leadEvents(l);
 const first=utmLine(l.utm_first),last=utmLine(l.utm_last);
 const rows=[['Origem inicial',originLabel(l.origem)],['Origem mais recente',l.origem_recente?originLabel(l.origem_recente):'Igual à inicial'],['Página de entrada',l.entry_page||'Não registrada'],['Campanha de entrada',first||'Sem parâmetros de campanha'],['Campanha mais recente',last||'Sem parâmetros de campanha'],['Diagnóstico',l.diagnostic_status==='concluido'||l.diagnostic_id?'Concluído':l.diagnostic_status==='iniciado'?'Iniciado, não concluído':'Não realizado'],['Última atividade',lastTouch(l)?new Date(lastTouch(l)).toLocaleString('pt-BR'):'Sem registro']];
 const timeline=ev.length?`<ol class="funil-timeline">${ev.map(e=>`<li><time>${new Date(e.created_at).toLocaleString('pt-BR')}</time><strong>${esc(e.title||EVENT_LABELS[e.kind]||e.kind)}</strong><small>${[(e.title&&e.title!==(EVENT_LABELS[e.kind]||e.kind))?(EVENT_LABELS[e.kind]||e.kind):'',e.channel,e.page].filter(Boolean).map(esc).join(' · ')}</small>${e.kind==='note'&&e.payload?.text?`<p>${esc(e.payload.text)}</p>`:''}</li>`).join('')}</ol>`:'<p class="muted">Nenhuma interação registrada ainda. Os próximos envios do site, mudanças de etapa e observações aparecem aqui.</p>';
 const canNote=!String(l.id).startsWith('diag:')&&['admin','comercial'].includes(currentRole);
 return `<section class="funil-journey"><h3>Origem e jornada</h3><dl>${rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><h3>Linha do tempo</h3>${timeline}${canNote?`<form id="funilNote" class="funil-note"><label class="field">Registrar observação ou atendimento<textarea name="text" maxlength="4000" required placeholder="O que foi conversado e qual é o próximo passo?"></textarea></label><div class="form-actions"><button class="btn secondary" type="submit">Adicionar à linha do tempo</button></div><p class="form-error" id="funilNoteError" role="alert"></p></form>`:''}</section>`;
}
const funilLeadBase=leadDetail;
leadDetail=function(id){
 funilLeadBase(id);
 const l=findLead(id),box=$('dialog');
 if(!l||!box||!box.open)return;
 if(typeof isCreative==='function'&&isCreative())return;
 const detail=box.querySelector('.detail')||box;
 detail.insertAdjacentHTML('beforeend',journeyHTML({...l,stage:normStage(l.stage)}));
 const form=$('funilNote');
 if(form)form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button'),text=String(new FormData(form).get('text')||'').trim();if(!text)return;b.disabled=true;try{const rows=await rest('aeon_os_lead_events',{method:'POST',body:{deal_id:l.id,kind:'note',title:'Observação da equipe',channel:'painel',payload:{text}}});if(!rows?.length)throw Error('A observação não foi gravada. Confira sua permissão.');await rest('aeon_os_deals?id=eq.'+encodeURIComponent(l.id),{method:'PATCH',body:{last_activity_at:new Date().toISOString()}}).catch(()=>{});await loadData();box.close();leadDetail(id);toast('Observação registrada.');}catch(err){$('funilNoteError').textContent=err.message;b.disabled=false;}};
};
