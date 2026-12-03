'use strict';
(()=>{
 let panel=null,frame=null,trigger=null,editorOwner=null,returnPage='home',slot=null;
 const place=()=>{if(!panel||panel.hidden||!slot?.isConnected)return;const r=slot.getBoundingClientRect();Object.assign(panel.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',maxHeight:r.height+'px'});};window.addEventListener('resize',place);
 const who=()=>{try{return String(typeof currentUser!=='undefined'?currentUser?.email||'guest':'guest').trim().toLowerCase();}catch{return 'guest';}};
 const theme=()=>{try{if(frame?.contentDocument)frame.contentDocument.documentElement.dataset.theme=document.documentElement.dataset.theme||'dark';}catch{}};
 function state(){try{return frame?.contentWindow?.ClipEditor?.snapshot?.()||null;}catch{return null;}}
 function pause(){try{if(state()?.playing)frame.contentDocument.getElementById('play')?.click();}catch{}}
 function resetOwner(){if(editorOwner===null||editorOwner===who())return;try{frame?.contentDocument?.getElementById('cancel')?.click();pause();}catch{}panel?.remove();panel=null;frame=null;editorOwner=null;slot=null;}
 function close(){if(state()?.exporting){panel.querySelector('[role=status]').textContent='Дождитесь создания файла или отмените его в редакторе.';return false;}pause();page=returnPage;render();trigger?.focus();return true;}
 function mount(){const content=document.getElementById('content');if(!content)return;if(!panel){editorOwner=who();panel=document.createElement('section');panel.className='business-editor-host business-editor-page';panel.setAttribute('aria-label','Редактор');panel.innerHTML='<header><h2>Редактор</h2><p role="status" aria-live="polite"></p></header><iframe title="Монтаж видео" src="editor/index.html" allow="autoplay"></iframe>';frame=panel.querySelector('iframe');frame.addEventListener('load',theme);}if(!panel.isConnected)document.body.append(panel);if(!slot?.isConnected){slot=document.createElement('div');slot.className='business-editor-page';content.replaceChildren(slot);new ResizeObserver(place).observe(slot);}panel.hidden=false;place();theme();}
 async function open(){resetOwner();if(typeof appSaveBeforeLeave==='function'&&!await appSaveBeforeLeave())return false;if(page!=='editor')returnPage=page;trigger=document.activeElement;editorOwner=who();window.BUSINESS_MEDIA_DRAFT?.hide();window.BUSINESS_AUDIO?.hide();page='editor';window.BUSINESS_AI_NAV?.visit('editor');render();return true;}
 if(typeof render==='function'){const previous=render;render=function(){resetOwner();const visible=page==='editor';if(panel?.isConnected&&!visible){pause();panel.hidden=true;}if(visible){if(!slot?.isConnected)previous();mount();}else previous();};}
 new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 window.BUSINESS_EDITOR=Object.freeze({open,close,isBusy:()=>{resetOwner();return !!state()?.exporting;},hasUnsavedProject:()=>{resetOwner();const s=state();return !!(s&&(s.loading||s.music||s.scenes?.length||s.tracks?.length))}});
})();
