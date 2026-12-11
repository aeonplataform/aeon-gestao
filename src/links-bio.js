'use strict';
// Links da Bio: administra a página aeonplataform.com.br/links (bio do Instagram).
// Lê e grava site_bio_links e site_bio_page (mesmo Supabase do site); indicadores por site_bio_stats.
// As fotos novas vão para o bucket público site-public, pasta bio/. Nada aqui cria leads ou contatos.
const BIO_SITE='https://aeonplataform.com.br';
const BIO_ROLES=['admin','comercial','marketing','editorial'];
const BIO_KINDS={whatsapp:'WhatsApp',destaque:'Destaque com foto',caminho:'Caminho'};
const BIO_ROUTES=[
 ['/diagnostico','Diagnóstico AEON'],['/','Site institucional (início)'],['/sobre','Sobre a AEON'],['/metodo','Método AEON'],
 ['/ecossistema','Ecossistema'],['/ecossistema#editora','Ecossistema: AEON Editora'],['/ecossistema#consultoria','Ecossistema: Consultoria AEON'],
 ['/ecossistema#servicos','Ecossistema: Serviços especializados'],['/publique','Apresente seu projeto (página)'],['/publique#formulario','Apresente seu projeto (formulário)'],
 ['/livros','Obras'],['/contato','Contato']
];
const BIO_LIBRARY=[
 '/images/links/diagnostico.webp','/images/livros/despertar-obra.webp','/images/livros/corrida-obra.webp','/images/livros/forte-obra.webp',
 '/images/livros/rainha-obra.webp','/images/livros/do-meu-jeito-obra.webp','/images/livros/avesso-obra.webp','/images/livros/florescer.webp',
 '/images/livros/organizar-por-dentro.webp','/images/autoras/andressa-rabello-leitura.webp','/images/autoras/andressa-rabello.webp',
 '/images/autoras/zetty-solidade.webp','/images/autoras/regina-vilela.webp','/images/autoras/priscila-gonzaga.webp','/images/autoras/andrea-moreira.webp',
 '/images/autoras/juliana-ungaro.webp','/images/autoras/larissa-despertar.webp','/images/autoras/o-preco-do-florescer-livraria.webp',
 '/images/autoras/organizar-por-dentro-lancamento.webp','/images/fundadores/larissa-e-thierry.webp','/images/larissa-juliana.webp',
 '/images/marca/areia-livro.webp','/images/marca/leveza.webp','/images/marca/rasgo.webp','/images/marca/ceu-mar.webp','/images/marca/nuvens-hero.webp',
 '/images/marca/reader.webp','/images/marca/journal.webp','/images/marca/writer.webp','/images/marca/bookhands.webp','/images/marca/caixa-aeon.webp'
];
const BIO_PAGE_FIELDS=[['signature','Assinatura','Aquilo que atravessa o tempo.'],['tagline','Frase principal','O que vem do alto pede forma.'],['intro','Apresentação','Um ecossistema para transformar mensagens em projetos, livros e legados.'],['paths_title','Título da lista de caminhos','Outros caminhos'],['gallery_title','Título da galeria','Mensagens que encontraram forma'],['closing','Frase final','Toda mensagem carrega um potencial de eternidade.']];
let bio={loaded:false,loading:false,error:'',tab:'links',links:[],page:{},stats:null,statsDays:30,statsError:'',previewAt:'',draft:null};

if(!MENUS.some(m=>m[0]==='bio'))MENUS.push(['bio','✧','Links da Bio']);
// Menu do Ateliê: entra em Produção e entregas, logo depois de Conteúdo & lançamento.
(function(){if(typeof atelierMenuGroups==='undefined')return;const g=atelierMenuGroups.find(x=>/produ/i.test(x[0]))||atelierMenuGroups[0];if(g[1].some(x=>x[0]==='bio'))return;const at=g[1].findIndex(x=>x[0]==='studio');g[1].splice(at>=0?at+1:g[1].length,0,['bio','✧','Links da Bio']);})();
function bioAllowed(){return access&&BIO_ROLES.includes(currentRole)&&!(typeof isCreative==='function'&&isCreative());}
function bioImg(src){if(!src)return '';return /^https:\/\//.test(src)?src:BIO_SITE+src;}
function bioWhen(iso){return iso?new Date(iso).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';}
function bioLocalInput(iso){if(!iso)return '';const d=new Date(iso);const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;}
function bioStatus(l,at=new Date()){const t=at.getTime();if(!l.active)return ['Desativado','off'];if(l.starts_at&&new Date(l.starts_at).getTime()>t)return ['Agendado para '+bioWhen(l.starts_at),'soon'];if(l.ends_at&&new Date(l.ends_at).getTime()<=t)return ['Encerrado em '+bioWhen(l.ends_at),'off'];return [l.ends_at?'No ar até '+bioWhen(l.ends_at):'No ar','on'];}
function bioSlug(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)||'link';}
function bioUniqueSlug(base,except){let s=bioSlug(base),n=2;while(bio.links.some(l=>l.slug===s&&l.id!==except)){s=bioSlug(base).slice(0,36)+'-'+n++;}return s;}

async function bioLoad(force){
 if(bio.loading||(bio.loaded&&!force))return;
 bio.loading=true;bio.error='';
 try{
  const [links,page]=await Promise.all([rest('site_bio_links?select=*&order=sort.asc,created_at.asc'),rest('site_bio_page?select=data&id=eq.1')]);
  bio.links=links||[];bio.page=(page&&page[0]&&page[0].data)||{};bio.loaded=true;
 }catch(e){bio.error=/does not exist|42P01|schema cache/i.test(e.message)?'As tabelas dos Links da Bio ainda não foram criadas no banco.':e.message;}
 bio.loading=false;
 if(view==='bio')render();
 bioLoadStats();
}
async function bioLoadStats(){
 const to=new Date(),from=new Date(Date.now()-bio.statsDays*86400000);
 try{bio.stats=await rest('rpc/site_bio_stats',{method:'POST',body:{p_from:from.toISOString(),p_to:to.toISOString()}});bio.statsError='';}
 catch(e){bio.stats=null;bio.statsError=e.message;}
 if(view==='bio')render();
}

function bioLinkCard(l,i){
 const [st,cls]=bioStatus(l),clicks=bio.stats?.by_link?.[l.slug]||0;
 const dest=l.kind==='whatsapp'?'WhatsApp oficial da AEON':(BIO_ROUTES.find(r=>r[0]===l.href)?.[1]||l.href||'Sem destino');
 return `<article class="bio-item" draggable="true" data-bio-drag="${esc(l.id)}">
  <span class="bio-grip" aria-hidden="true">⋮⋮</span>
  ${l.image_url?`<img class="bio-thumb" src="${esc(bioImg(l.image_url))}" alt="">`:`<span class="bio-thumb bio-thumb-empty" aria-hidden="true">${l.kind==='whatsapp'?'✆':'→'}</span>`}
  <div class="bio-item-body"><small>${esc(BIO_KINDS[l.kind]||l.kind)}${l.eyebrow?' · '+esc(l.eyebrow):''}</small><strong>${esc(l.title)}</strong><span class="muted">${esc(dest)}</span>
   <span class="bio-badges"><span class="bio-state ${cls}">${esc(st)}</span><span class="pill">${clicks} ${clicks===1?'clique':'cliques'} em ${bio.statsDays} dias</span></span></div>
  <div class="bio-item-actions">
   <label class="bio-switch" title="${l.active?'Desativar':'Ativar'}"><input type="checkbox" data-bio-toggle="${esc(l.id)}" ${l.active?'checked':''} aria-label="Link ativo: ${esc(l.title)}"><span></span></label>
   <button class="iconbutton" data-bio-move="${esc(l.id)}" data-dir="-1" ${i===0?'disabled':''} aria-label="Subir">↑</button>
   <button class="iconbutton" data-bio-move="${esc(l.id)}" data-dir="1" ${i===bio.links.length-1?'disabled':''} aria-label="Descer">↓</button>
   <button class="textbutton" data-bio-edit="${esc(l.id)}">Editar</button>
   <button class="textbutton" data-bio-dup="${esc(l.id)}">Duplicar</button>
   <button class="textbutton danger-text" data-bio-del="${esc(l.id)}">Excluir</button>
  </div></article>`;
}
function bioLinksTab(){
 if(!bio.links.length)return `<p class="muted">Nenhum link cadastrado. Use “+ Novo link”.</p>`;
 return `<p class="muted bio-hint">Arraste para reorganizar. A ordem vale para cada grupo da página: WhatsApp e destaques aparecem no alto, os caminhos formam a lista numerada. As mudanças aparecem no site em até 1 minuto.</p><div class="bio-list">${bio.links.map(bioLinkCard).join('')}</div>`;
}
function bioPageTab(){
 const p=bio.page||{},gallery=Array.isArray(p.gallery)?p.gallery:[];
 return `<form id="bioPageForm" class="bio-form">${BIO_PAGE_FIELDS.map(([k,label,ph])=>`<label class="field">${esc(label)}<input name="${k}" maxlength="${k==='intro'?240:120}" value="${esc(p[k]||'')}" placeholder="${esc(ph)}"></label>`).join('')}
 <fieldset class="bio-gallery-edit"><legend>Galeria (fotos reais das obras e autoras, sem textos sobrepostos)</legend>
 <div class="bio-gallery-grid">${gallery.map((g,i)=>`<figure><img src="${esc(bioImg(g.src))}" alt=""><input name="alt_${i}" value="${esc(g.alt||'')}" placeholder="Descrição da foto" aria-label="Descrição da foto ${i+1}"><div><button type="button" class="iconbutton" data-bio-gmove="${i}" data-dir="-1" ${i===0?'disabled':''} aria-label="Mover para a esquerda">←</button><button type="button" class="iconbutton" data-bio-gmove="${i}" data-dir="1" ${i===gallery.length-1?'disabled':''} aria-label="Mover para a direita">→</button><button type="button" class="textbutton danger-text" data-bio-gdel="${i}">Remover</button></div></figure>`).join('')}</div>
 <div class="filters"><button type="button" class="btn secondary" id="bioGalleryAdd">+ Escolher foto do site</button><label class="btn secondary bio-upload">Enviar foto<input type="file" accept="image/jpeg,image/png,image/webp" id="bioGalleryUpload" hidden></label></div></fieldset>
 <div class="form-actions"><button class="btn" type="submit">Salvar textos e galeria</button></div><p class="form-error" id="bioPageError" role="alert"></p></form>`;
}
function bioPct(a,b){return b?Math.round(a*1000/b)/10+'%':'0%';}
function bioStatsTab(){
 if(bio.statsError)return `<p class="form-error">${esc(bio.statsError)}</p>`;
 const s=bio.stats;if(!s)return '<p class="muted">Carregando indicadores…</p>';
 const views=s.views||0,conv=(s.diagnostic_complete||0)+(s.project_submit||0);
 const rows=bio.links.map(l=>{const c=s.by_link?.[l.slug]||0,k=s.conversions_by_link?.[l.slug]||0;return [l,c,k];}).sort((a,b)=>b[1]-a[1]);
 const maxDay=Math.max(1,...(s.daily||[]).map(d=>d.views));
 const channels=Object.entries(s.by_channel||{}).sort((a,b)=>b[1]-a[1]);
 return `<div class="filters"><label class="muted">Período <select id="bioDays">${[7,30,90].map(d=>`<option value="${d}" ${d===bio.statsDays?'selected':''}>Últimos ${d} dias</option>`).join('')}</select></label></div>
 <div class="cards bio-metrics">${metric('Acessos à página',views,'Visitas a /links')}${metric('Visitantes únicos',s.visitors||0,'Só de quem aceitou cookies de medição')}${metric('Cliques nos links',s.clicks||0,'Taxa de cliques: '+bioPct(s.clicks||0,views))}${metric('Cliques no WhatsApp',s.whatsapp||0,bioPct(s.whatsapp||0,views)+' dos acessos')}${metric('Diagnósticos iniciados',s.diagnostic_start||0,'Vindos da bio')}${metric('Diagnósticos concluídos',s.diagnostic_complete||0,'Vindos da bio')}${metric('Projetos apresentados',s.project_submit||0,'Formulário enviado vindo da bio')}${metric('Contatos no CRM',s.deals||0,'Leads novos com origem na bio')}${metric('Taxa de conversão',bioPct(conv,views),'Diagnósticos concluídos + projetos ÷ acessos')}</div>
 <section class="panel section-space"><h2>Desempenho de cada link</h2><table class="bio-table"><thead><tr><th>Link</th><th>Cliques</th><th>% dos acessos</th><th>Conversões</th></tr></thead><tbody>${rows.map(([l,c,k])=>`<tr><td>${esc(l.title)}<small>${esc(l.slug)}</small></td><td>${c}</td><td>${bioPct(c,views)}</td><td>${k}</td></tr>`).join('')}</tbody></table><p class="muted bio-hint">Conversões: diagnósticos concluídos, projetos apresentados e contatos que vieram por aquele link. Cliques no WhatsApp viram conversa fora do site; registre no CRM quando a pessoa escrever.</p></section>
 <div class="bio-two"><section class="panel"><h2>Origem dos acessos</h2>${channels.length?channels.map(([c,n])=>`<div class="bio-bar"><span>${esc(c)}</span><i style="width:${Math.max(4,Math.round(n*100/Math.max(1,views)))}%"></i><b>${n}</b></div>`).join(''):'<p class="muted">Sem acessos no período.</p>'}</section>
 <section class="panel"><h2>Acessos por dia</h2>${(s.daily||[]).length?`<div class="bio-spark">${s.daily.map(d=>`<span title="${esc(new Date(d.day+'T12:00').toLocaleDateString('pt-BR'))}: ${d.views} acessos, ${d.clicks} cliques"><i style="height:${Math.max(3,Math.round(d.views*100/maxDay))}%"></i></span>`).join('')}</div>`:'<p class="muted">Sem acessos no período.</p>'}</section></div>
 <p class="muted bio-hint">Os números contam ações, sem nome, e-mail, telefone ou respostas do diagnóstico. Ferramentas de anúncio só recebem eventos de quem aceitou cookies e nunca recebem as respostas do diagnóstico.</p>`;
}
function bioPreview(){
 return `<aside class="bio-preview"><div class="bio-preview-head"><strong>Prévia no celular</strong><label class="muted">Ver como em <input type="datetime-local" id="bioPreviewAt" value="${esc(bio.previewAt)}"></label></div><div class="bio-phone"><iframe id="bioFrame" title="Prévia da página de links" src="${BIO_SITE}/links/previa" loading="lazy"></iframe></div><p class="muted bio-hint">A prévia mostra o rascunho antes de salvar, inclusive campanhas agendadas para a data escolhida. Os botões não navegam na prévia.</p></aside>`;
}
function bioView(){
 if(!bioAllowed())return title('COMUNICAÇÃO','Links da Bio','Esta área é da administração, do comercial e do marketing.');
 bioLoad();
 const url=BIO_SITE+'/links';
 const head=serviceHead('COMUNICAÇÃO','Links da Bio','A página '+url.replace('https://','')+' usada na bio do Instagram. Atualize links, fotos e campanhas sem mexer no código.',`<button class="btn" id="bioNew">+ Novo link</button><a class="btn secondary" href="${url}" target="_blank" rel="noopener">Abrir página</a><button class="btn secondary" id="bioCopy">Copiar endereço da bio</button>`);
 if(bio.error)return head+`<section class="panel"><p class="form-error">${esc(bio.error)}</p></section>`;
 if(!bio.loaded)return head+'<p class="muted">Carregando…</p>';
 const tabs=[['links','Links'],['page','Textos e galeria'],['stats','Desempenho']];
 return head+`<nav class="bio-tabs" role="tablist">${tabs.map(([k,t])=>`<button role="tab" aria-selected="${bio.tab===k}" class="${bio.tab===k?'active':''}" data-bio-tab="${k}">${t}</button>`).join('')}</nav>
 <div class="bio-layout${bio.tab==='stats'?' bio-wide':''}"><div class="bio-main">${bio.tab==='links'?bioLinksTab():bio.tab==='page'?bioPageTab():bioStatsTab()}</div>${bio.tab==='stats'?'':bioPreview()}</div>`;
}

// Prévia: envia o conteúdo (salvo ou rascunho) para a página /links/previa do site
function bioPushPreview(){
 const f=$('bioFrame');if(!f||!f.contentWindow)return;
 let links=bio.links.slice();
 if(bio.draft){const i=links.findIndex(l=>l.id===bio.draft.id);if(i>=0)links[i]=bio.draft;else links.push(bio.draft);}
 const page={...bio.page};const pf=$('bioPageForm');
 if(pf){const fd=new FormData(pf);BIO_PAGE_FIELDS.forEach(([k])=>{page[k]=String(fd.get(k)||'').trim();});}
 const at=bio.previewAt?new Date(bio.previewAt).toISOString():new Date().toISOString();
 try{f.contentWindow.postMessage({type:'aeon-bio-preview',page,links,at},BIO_SITE);}catch(e){}
}
window.addEventListener('message',e=>{if(e.origin===BIO_SITE&&e.data&&e.data.type==='aeon-bio-preview-ready')bioPushPreview();});

async function bioSaveLink(id,patch){
 const rows=await rest('site_bio_links?id=eq.'+encodeURIComponent(id),{method:'PATCH',body:patch});
 if(!rows||!rows.length)throw Error('Não foi possível salvar. Confira sua permissão.');
 const i=bio.links.findIndex(l=>l.id===id);if(i>=0)bio.links[i]=rows[0];
}
async function bioReorder(ids){
 const changes=ids.map((id,i)=>[id,(i+1)*10]).filter(([id,s])=>bio.links.find(l=>l.id===id)?.sort!==s);
 for(const [id,s] of changes)await bioSaveLink(id,{sort:s});
 bio.links.sort((a,b)=>a.sort-b.sort);
}
async function bioUpload(file){
 if(!file)throw Error('Escolha uma foto.');
 if(!/^image\/(jpeg|png|webp)$/.test(file.type))throw Error('Use uma foto em JPG, PNG ou WebP.');
 if(file.size>15*1024*1024)throw Error('A foto passa de 15 MB.');
 const blob=await bioShrink(file);
 const path='bio/'+new Date().toISOString().slice(0,10)+'-'+crypto.randomUUID().slice(0,8)+(blob.type==='image/webp'?'.webp':file.type==='image/png'?'.png':'.jpg');
 const jwt=await token();
 const r=await fetch(SUPABASE_URL+'/storage/v1/object/site-public/'+path,{method:'POST',headers:{apikey:PUBLISHABLE_KEY,Authorization:'Bearer '+jwt,'Content-Type':blob.type,'Cache-Control':'31536000'},body:blob});
 if(!r.ok)throw Error(r.status===403||r.status===400?'Sua conta não tem permissão para enviar fotos do site.':'Não foi possível enviar a foto.');
 return SUPABASE_URL+'/storage/v1/object/public/site-public/'+path;
}
/** Reduz a foto para no máximo 1800 px e WebP, para a página carregar rápido no celular. */
async function bioShrink(file){
 try{
  const bmp=await createImageBitmap(file);const k=Math.min(1,1800/Math.max(bmp.width,bmp.height));
  const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  const out=await new Promise(res=>c.toBlob(res,'image/webp',0.84));return out&&out.size<file.size?out:file;
 }catch(e){return file;}
}
function bioPickImage(onPick){
 openDialog('Escolher foto do site',`<p class="muted">Fotos já tratadas que estão no site. Para usar outra, envie pelo formulário.</p><div class="bio-library">${BIO_LIBRARY.map(src=>`<button type="button" data-bio-pick="${esc(src)}"><img src="${esc(bioImg(src))}" alt="${esc(src.split('/').pop())}" loading="lazy"></button>`).join('')}</div>`);
 document.querySelectorAll('[data-bio-pick]').forEach(b=>b.onclick=()=>{$('dialog').close();onPick(b.dataset.bioPick);});
}

function bioEditForm(l){
 const isNew=!l.id||String(l.id).startsWith('novo-');
 const known=BIO_ROUTES.some(r=>r[0]===l.href);
 return `<form id="bioLinkForm" class="bio-form">
 <div class="bio-grid2"><label class="field">Tipo<select name="kind">${Object.entries(BIO_KINDS).map(([k,v])=>`<option value="${k}" ${l.kind===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label class="field">Identificador (usado nos indicadores)<input name="slug" required pattern="[a-z0-9][a-z0-9\\-]{1,39}" value="${esc(l.slug||'')}" ${isNew?'':'data-locked="1"'}><small class="muted">${isNew?'Gerado pelo título; letras minúsculas, números e hífen.':'Mudar o identificador separa os números antigos dos novos.'}</small></label></div>
 <label class="field">Rótulo pequeno (opcional)<input name="eyebrow" maxlength="60" value="${esc(l.eyebrow||'')}" placeholder="Ex.: Lançamento, Coautoria 2027, Diagnóstico AEON"></label>
 <label class="field">Título<input name="title" required minlength="2" maxlength="160" value="${esc(l.title||'')}"></label>
 <label class="field">Descrição<textarea name="subtitle" maxlength="400" rows="2">${esc(l.subtitle||'')}</textarea></label>
 <div data-bio-for="whatsapp"><label class="field">Mensagem que já vem escrita no WhatsApp<textarea name="wa_message" maxlength="500" rows="2">${esc(l.wa_message||'')}</textarea><small class="muted">Abre a conversa direto, sem formulário. Número: o WhatsApp oficial cadastrado no site.</small></label></div>
 <div data-bio-for="destaque caminho"><div class="bio-grid2"><label class="field">Destino<select name="route"><option value="">Outro endereço…</option>${BIO_ROUTES.map(([v,t])=>`<option value="${esc(v)}" ${l.href===v?'selected':''}>${esc(t)} (${esc(v)})</option>`).join('')}</select></label>
 <label class="field">Endereço<input name="href" value="${esc(l.href||'')}" placeholder="/pagina ou https://…" ${known?'readonly':''}></label></div>
 <div data-bio-for="destaque"><label class="field">Texto do botão<input name="cta_label" maxlength="60" value="${esc(l.cta_label||'')}" placeholder="Ex.: Faça seu Diagnóstico AEON"></label></div></div>
 <fieldset class="bio-photo-edit"><legend>Fotografia</legend><div class="bio-photo-row">${l.image_url?`<img src="${esc(bioImg(l.image_url))}" alt="" id="bioPhotoThumb">`:'<span class="bio-thumb bio-thumb-empty" id="bioPhotoThumb">Sem foto</span>'}
 <div><input type="hidden" name="image_url" value="${esc(l.image_url||'')}"><div class="filters"><button type="button" class="btn secondary" id="bioPhotoPick">Escolher do site</button><label class="btn secondary bio-upload">Enviar foto<input type="file" accept="image/jpeg,image/png,image/webp" id="bioPhotoUpload" hidden></label>${l.image_url?'<button type="button" class="textbutton danger-text" id="bioPhotoClear">Remover foto</button>':''}</div>
 <label class="field">Descrição da foto (acessibilidade)<input name="image_alt" maxlength="200" value="${esc(l.image_alt||'')}"></label>
 <label class="field">Enquadramento<select name="image_focus">${[['50% 50%','Centro'],['50% 20%','Mais para o alto'],['50% 80%','Mais para baixo']].map(([v,t])=>`<option value="${v}" ${(l.image_focus||'50% 50%')===v?'selected':''}>${t}</option>`).join('')}</select></label></div></div>
 <small class="muted">Destaques usam a foto grande. Em caminhos, a foto aparece pequena ao lado do título.</small></fieldset>
 <fieldset><legend>Período (campanhas e destaques temporários)</legend><div class="bio-grid2"><label class="field">Entra no ar em<input type="datetime-local" name="starts_at" value="${esc(bioLocalInput(l.starts_at))}"></label><label class="field">Sai do ar em<input type="datetime-local" name="ends_at" value="${esc(bioLocalInput(l.ends_at))}"></label></div><small class="muted">Em branco: fica no ar enquanto estiver ativo. Horário de Brasília do seu computador.</small></fieldset>
 <label class="bio-check"><input type="checkbox" name="active" ${l.active!==false?'checked':''}> Ativo</label>
 <div class="form-actions"><button class="btn secondary" type="button" id="bioCancel">Cancelar</button><button class="btn" type="submit">${isNew?'Criar link':'Salvar'}</button></div><p class="form-error" id="bioLinkError" role="alert"></p></form>`;
}
function bioFormValues(form,base){
 const fd=new FormData(form),v=k=>String(fd.get(k)||'').trim()||null;
 const kind=v('kind')||'caminho';
 const iso=k=>{const x=v(k);return x?new Date(x).toISOString():null;};
 return {...base,kind,slug:v('slug'),eyebrow:v('eyebrow'),title:v('title')||'',subtitle:v('subtitle'),wa_message:kind==='whatsapp'?v('wa_message'):null,
  href:kind==='whatsapp'?null:v('href'),cta_label:kind==='destaque'?v('cta_label'):null,image_url:v('image_url'),image_alt:v('image_alt'),image_focus:v('image_focus')||'50% 50%',
  starts_at:iso('starts_at'),ends_at:iso('ends_at'),active:fd.get('active')==='on'};
}
function bioEdit(id,copyFrom,resume){
 const src=resume?{...resume}:copyFrom?{...copyFrom,id:'novo-'+Date.now(),slug:bioUniqueSlug(copyFrom.slug+'-copia'),title:copyFrom.title,active:false}:(id?bio.links.find(l=>l.id===id):{id:'novo-'+Date.now(),kind:'caminho',slug:'',title:'',active:true,image_focus:'50% 50%',sort:(Math.max(0,...bio.links.map(l=>l.sort))+10)});
 if(!src)return;
 bio.draft={...src};
 const box=$('bioEditor');box.innerHTML=`<h2>${String(src.id).startsWith('novo-')?'Novo link':'Editar link'}</h2>`+bioEditForm(src);box.hidden=false;if(!resume)box.scrollIntoView({behavior:'smooth',block:'start'});
 const form=$('bioLinkForm');
 const sync=()=>{const kind=form.kind.value;form.querySelectorAll('[data-bio-for]').forEach(el=>{el.hidden=!el.dataset.bioFor.split(' ').includes(kind);});bio.draft=bioFormValues(form,bio.draft);bioPushPreview();};
 form.route.onchange=()=>{if(form.route.value){form.href.value=form.route.value;form.href.readOnly=true;}else{form.href.readOnly=false;form.href.focus();}sync();};
 form.title.addEventListener('input',()=>{if(!form.slug.dataset.locked&&!form.slug.dataset.touched)form.slug.value=bioUniqueSlug(form.title.value,src.id);});
 form.slug.addEventListener('input',()=>{form.slug.dataset.touched='1';});
 form.oninput=sync;form.onchange=sync;
 const setPhoto=url=>{form.image_url.value=url;const t=$('bioPhotoThumb');t.outerHTML=`<img src="${esc(bioImg(url))}" alt="" id="bioPhotoThumb">`;sync();};
 $('bioPhotoPick').onclick=()=>bioPickImage(setPhoto);
 $('bioPhotoUpload').onchange=async e=>{const f=e.target.files[0];$('bioLinkError').textContent='Enviando foto…';try{setPhoto(await bioUpload(f));$('bioLinkError').textContent='';}catch(err){$('bioLinkError').textContent=err.message;}};
 if($('bioPhotoClear'))$('bioPhotoClear').onclick=()=>{form.image_url.value='';$('bioPhotoThumb').outerHTML='<span class="bio-thumb bio-thumb-empty" id="bioPhotoThumb">Sem foto</span>';sync();};
 $('bioCancel').onclick=()=>{bio.draft=null;box.hidden=true;box.innerHTML='';bioPushPreview();};
 form.onsubmit=async e=>{
  e.preventDefault();const b=form.querySelector('[type=submit]');const val=bioFormValues(form,{});
  const err=t=>{$('bioLinkError').textContent=t;};
  if(val.kind!=='whatsapp'&&!val.href)return err('Informe o destino do link.');
  if(val.href&&!/^(\/(?!\/)|https:\/\/)/.test(val.href))return err('O destino precisa começar com / (página do site) ou https://.');
  if(val.starts_at&&val.ends_at&&val.ends_at<=val.starts_at)return err('A data de saída precisa ser depois da entrada.');
  if(bio.links.some(l=>l.slug===val.slug&&l.id!==src.id))return err('Já existe um link com esse identificador.');
  b.disabled=true;
  try{
   if(String(src.id).startsWith('novo-')){const rows=await rest('site_bio_links',{method:'POST',body:{...val,sort:src.sort}});if(!rows||!rows.length)throw Error('Não foi possível criar. Confira sua permissão.');bio.links.push(rows[0]);bio.links.sort((a,b)=>a.sort-b.sort);}
   else await bioSaveLink(src.id,val);
   bio.draft=null;toast('Link salvo. Aparece no site em até 1 minuto.');render();
  }catch(ex){err(ex.message);b.disabled=false;}
 };
 sync();
}

function bioBind(){
 if(view!=='bio')return;
 document.querySelectorAll('[data-bio-tab]').forEach(b=>b.onclick=()=>{bio.tab=b.dataset.bioTab;bio.draft=null;render();});
 if($('bioNew'))$('bioNew').onclick=()=>{if(bio.tab!=='links'){bio.tab='links';render();}bioEdit(null);};
 if($('bioCopy'))$('bioCopy').onclick=async()=>{try{await navigator.clipboard.writeText(BIO_SITE+'/links');toast('Endereço copiado: aeonplataform.com.br/links');}catch(e){toast('Copie: '+BIO_SITE+'/links');}};
 document.querySelectorAll('[data-bio-edit]').forEach(b=>b.onclick=()=>bioEdit(b.dataset.bioEdit));
 document.querySelectorAll('[data-bio-dup]').forEach(b=>b.onclick=()=>bioEdit(null,bio.links.find(l=>l.id===b.dataset.bioDup)));
 document.querySelectorAll('[data-bio-del]').forEach(b=>b.onclick=async()=>{const l=bio.links.find(x=>x.id===b.dataset.bioDel);if(!l||!confirm('Excluir “'+l.title+'”? Para tirar do ar sem perder, use o botão Ativo.'))return;try{await rest('site_bio_links?id=eq.'+encodeURIComponent(l.id),{method:'DELETE'});bio.links=bio.links.filter(x=>x.id!==l.id);toast('Link excluído.');render();}catch(e){toast(e.message);}});
 document.querySelectorAll('[data-bio-toggle]').forEach(i=>i.onchange=async()=>{try{await bioSaveLink(i.dataset.bioToggle,{active:i.checked});toast(i.checked?'Link ativado.':'Link desativado.');render();}catch(e){toast(e.message);i.checked=!i.checked;}});
 document.querySelectorAll('[data-bio-move]').forEach(b=>b.onclick=async()=>{const ids=bio.links.map(l=>l.id),i=ids.indexOf(b.dataset.bioMove),j=i+Number(b.dataset.dir);if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];try{await bioReorder(ids);render();}catch(e){toast(e.message);}});
 let dragId=null;
 document.querySelectorAll('[data-bio-drag]').forEach(el=>{
  el.ondragstart=e=>{dragId=el.dataset.bioDrag;e.dataTransfer.effectAllowed='move';el.classList.add('dragging');};
  el.ondragend=()=>el.classList.remove('dragging');
  el.ondragover=e=>{e.preventDefault();el.classList.add('drop-target');};
  el.ondragleave=()=>el.classList.remove('drop-target');
  el.ondrop=async e=>{e.preventDefault();el.classList.remove('drop-target');const ids=bio.links.map(l=>l.id),from=ids.indexOf(dragId),to=ids.indexOf(el.dataset.bioDrag);if(from<0||to<0||from===to)return;ids.splice(to,0,ids.splice(from,1)[0]);try{await bioReorder(ids);toast('Ordem atualizada.');render();}catch(err){toast(err.message);}};
 });
 if($('bioPreviewAt'))$('bioPreviewAt').onchange=e=>{bio.previewAt=e.target.value;bioPushPreview();};
 if($('bioFrame'))$('bioFrame').onload=()=>bioPushPreview();
 if($('bioDays'))$('bioDays').onchange=e=>{bio.statsDays=Number(e.target.value);bio.stats=null;render();bioLoadStats();};
 const pf=$('bioPageForm');
 if(pf){
  const gallery=()=>Array.isArray(bio.page.gallery)?bio.page.gallery:(bio.page.gallery=[]);
  const keepAlts=()=>{const fd=new FormData(pf);gallery().forEach((g,i)=>{const a=fd.get('alt_'+i);if(a!==null)g.alt=String(a).trim();});BIO_PAGE_FIELDS.forEach(([k])=>{bio.page[k]=String(fd.get(k)||'').trim();});};
  pf.oninput=()=>bioPushPreview();
  document.querySelectorAll('[data-bio-gmove]').forEach(b=>b.onclick=()=>{keepAlts();const g=gallery(),i=Number(b.dataset.bioGmove),j=i+Number(b.dataset.dir);[g[i],g[j]]=[g[j],g[i]];render();});
  document.querySelectorAll('[data-bio-gdel]').forEach(b=>b.onclick=()=>{keepAlts();gallery().splice(Number(b.dataset.bioGdel),1);render();});
  $('bioGalleryAdd').onclick=()=>{keepAlts();bioPickImage(src=>{gallery().push({src,alt:''});render();});};
  $('bioGalleryUpload').onchange=async e=>{keepAlts();try{toast('Enviando foto…');const src=await bioUpload(e.target.files[0]);gallery().push({src,alt:''});render();}catch(err){$('bioPageError').textContent=err.message;}};
  pf.onsubmit=async e=>{e.preventDefault();keepAlts();const b=pf.querySelector('[type=submit]');b.disabled=true;
   const data={};BIO_PAGE_FIELDS.forEach(([k])=>{if(bio.page[k])data[k]=bio.page[k];});data.gallery=gallery().filter(g=>g&&g.src);
   try{const rows=await rest('site_bio_page?id=eq.1',{method:'PATCH',body:{data}});if(!rows||!rows.length)await rest('site_bio_page',{method:'POST',body:{id:1,data}});bio.page=data;toast('Textos e galeria salvos. Aparecem no site em até 1 minuto.');render();}
   catch(err){$('bioPageError').textContent=err.message;b.disabled=false;}};
 }
}

const bioRenderBase=render;
render=function(){
 if(view==='bio'&&access&&$('content')){
  if(!bioAllowed()){view='dashboard';return bioRenderBase();}
  const scroll=window.scrollY;
  $('content').innerHTML=bioView()+'<section class="panel bio-editor" id="bioEditor" hidden></section>';
  bindContent();bioBind();
  if(bio.tab==='links'&&bio.draft)bioEdit(null,null,bio.draft);
  window.scrollTo(0,scroll);
  return;
 }
 return bioRenderBase();
};
if(typeof atelierViewAllowed==='function'){const bioAllowedBase=atelierViewAllowed;atelierViewAllowed=function(id){return id==='bio'?bioAllowed():bioAllowedBase(id);};}
