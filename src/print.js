'use strict';
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==opener||e.data?.type!=='aeon-print')return;const d=e.data;for(const k of ['name','client','body','status'])document.getElementById(k).textContent=String(d[k]||'');document.title=d.name+' · AEON';});
document.getElementById('print').onclick=()=>window.print();
if(opener)opener.postMessage('aeon-print-ready',location.origin);
