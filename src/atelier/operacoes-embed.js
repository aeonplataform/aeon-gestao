'use strict';
(function(){
 const params=new URLSearchParams(location.search);
 if(params.get('embedded')!=='1'||window.parent===window)return;
 document.body.classList.add('embedded');
 function sendHeight(){
  const app=document.getElementById('app'),gate=document.getElementById('gate');
  const shown=app&&getComputedStyle(app).display!=='none'?app:gate;
  const h=shown?Math.ceil(shown.getBoundingClientRect().height+shown.getBoundingClientRect().top+40):880;
  window.parent.postMessage({type:'aeon-operational-height',height:h},location.origin);
 }
 function selectTab(tab){
  if(!/^[a-z0-9]+$/i.test(tab||''))return;
  const button=[...document.querySelectorAll('[data-tab]')].find(b=>b.dataset.tab===tab);
  if(!button)return;
  button.click();
  requestAnimationFrame(sendHeight);
 }
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==window.parent||e.data?.type!=='aeon-select-operational-tab')return;
  selectTab(e.data.tab);
 });
 window.addEventListener('atelier-module-ready',()=>{selectTab(params.get('tab'));sendHeight();});
 window.addEventListener('load',()=>{
  selectTab(params.get('tab'));
  sendHeight();
  const ro=new ResizeObserver(()=>requestAnimationFrame(sendHeight));
  ro.observe(document.body);
  ro.observe(document.getElementById('app'));
  ro.observe(document.getElementById('gate'));
 });
 document.addEventListener('click',()=>setTimeout(sendHeight,100));
})();
