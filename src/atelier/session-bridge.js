'use strict';
// Operational modules share the Atelier's validated, tab-scoped session.
// They never store or refresh a second copy of the login.
async function initAtelierModule(){
 if(window.parent===window||typeof window.parent.atelierOperationalToken!=='function'){
  location.replace('/#processos');return;
 }
 try{
  const connection=window.parent.atelierOperationalConfig();
  cfg={url:connection.url,publishableKey:connection.publishableKey};
  access=await window.parent.atelierOperationalToken();
  plusRole=connection.role;
  await load();
  $('#gate').style.display='none';$('#app').style.display='block';
  window.dispatchEvent(new Event('atelier-module-ready'));
 }catch(e){$('#gate').innerHTML='<h2>Não foi possível abrir o módulo</h2><p>'+esc(e.message)+'</p><p>Volte ao Ateliê e atualize os dados para tentar novamente.</p>';}
}
document.addEventListener('DOMContentLoaded',initAtelierModule);
