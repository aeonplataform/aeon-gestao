'use strict';
$('#access').insertAdjacentHTML('beforeend','<div class="card" id="teamAdmin"><h3>Administrar equipe</h3><p class="muted">A colaboradora deve criar e confirmar a conta em <a href="/equipe.html" target="_blank" rel="noopener">equipe.html</a>. Depois, atribua o perfil abaixo. Para quem cuida de comercial e mídia, selecione Comercial: inclui calendário de conteúdo, mas não financeiro.</p><form id="teamForm"><label>E-mail confirmado<input type="email" name="target_email" required></label><label>Perfil<select name="target_role"><option value="comercial">Comercial</option><option value="editorial">Editorial</option><option value="marketing">Marketing</option><option value="financeiro">Financeiro</option></select></label><button>Atribuir acesso</button></form><p class="muted" id="teamMsg"></p><h3>Membros autorizados</h3><div id="teamRoster"></div></div>');
const previousTeamLoad=load;
load=async function(){await previousTeamLoad();$('#teamAdmin').style.display=plusRole==='admin'?'block':'none';if(plusRole==='admin')await teamRoster();applyRoleNavigation()};
async function teamRoster(){try{const people=await api('rpc/aeon_team_roster','POST',{});$('#teamRoster').innerHTML=people.map(p=>'<div class="item"><div class="row"><span>'+safe(p.email)+' · <b>'+safe(p.role)+'</b></span>'+(p.role==='admin'?'':'<button class="secondary" data-revoke="'+safe(p.email)+'">Revogar acesso</button>')+'</div></div>').join('')}catch(err){$('#teamMsg').textContent=err.message}}
$('#teamForm').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget)),b=e.currentTarget.querySelector('button');b.disabled=true;try{await api('rpc/aeon_assign_team_member','POST',d);$('#teamMsg').textContent='Permissão atribuída. A colaboradora pode entrar na AEON OS.';await teamRoster();e.currentTarget.reset()}catch(err){$('#teamMsg').textContent=err.message}finally{b.disabled=false}};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-revoke]');if(!b||!confirm('Revogar o acesso de '+b.dataset.revoke+'?'))return;b.disabled=true;try{await api('rpc/aeon_revoke_team_member','POST',{target_email:b.dataset.revoke});await teamRoster();toast('Acesso revogado.')}catch(err){toast(err.message)}finally{b.disabled=false}});

function applyRoleNavigation(){
 const allowed=plusRole==='admin'?null:({
  admin:null,
  comercial:['crm360','timeline','meetings','scope','marketing','contentStudio','files'],
  editorial:['books','marketing','contentStudio','approvals','crm360','timeline','files','templates','architectureStudio','scope'],
  marketing:['marketing','contentStudio','timeline','files'],
  financeiro:['billing','ledger','costs','reminders','crm360','scope']
 }[plusRole]||[]);
 $$('[data-tab]').forEach(b=>{const ok=allowed===null||allowed.includes(b.dataset.tab);b.style.display=ok?'':'none';if(!ok&&b.classList.contains('active'))b.classList.remove('active')});
 const active=$$('[data-tab]').find(b=>b.classList.contains('active')&&b.style.display!=='none');
 if(!active){const first=$$('[data-tab]').find(b=>b.style.display!=='none');if(first)first.click()}
}
