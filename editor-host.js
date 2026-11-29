'use strict';
(()=>{
 let panel=null,frame=null,trigger=null;
 const theme=()=>{try{if(frame?.contentDocument)frame.contentDocument.documentElement.dataset.theme=document.documentElement.dataset.theme||'dark';}catch{}};
 function state(){try{return frame?.contentWindow?.ClipEditor?.snapshot?.()||null;}catch{return null;}}
 function close(){if(state()?.exporting){const note=panel.querySelector('[role=status]');note.textContent='Дождитесь создания файла или отмените его в редакторе.';return false;}if(state()?.playing)frame.contentDocument.getElementById('play')?.click();panel.close();trigger?.focus();return true;}
 async function open(){
  if(typeof appSaveBeforeLeave==='function'&&!await appSaveBeforeLeave())return false;
  trigger=document.activeElement;
  if(!panel){panel=document.createElement('dialog');panel.className='business-editor-host';panel.setAttribute('aria-label','Редактор');panel.innerHTML='<header><h2>Редактор</h2><p role="status" aria-live="polite"></p><button type="button" class="btn secondary" data-editor-close aria-label="Закрыть редактор">×</button></header><iframe title="Монтаж видео" src="editor/index.html" allow="autoplay"></iframe>';document.body.append(panel);frame=panel.querySelector('iframe');frame.addEventListener('load',theme);panel.querySelector('[data-editor-close]').addEventListener('click',close);panel.addEventListener('cancel',e=>{e.preventDefault();close();});}
  panel.querySelector('[role=status]').textContent='';if(!panel.open)panel.showModal();theme();return true;
 }
 new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 window.BUSINESS_EDITOR=Object.freeze({open,isBusy:()=>!!state()?.exporting});
})();
