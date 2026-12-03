'use strict';document.addEventListener('click',e=>{if(e.target.closest('[data-dialog-close],[data-editor-done]'))document.getElementById('dialog').close();});

{const dialog=document.getElementById('dialog'),done=document.createElement('button');done.type='button';done.className='button primary';done.dataset.editorDone='';done.textContent='Готово';done.style.cssText='display:block;margin:18px 0 0 auto';dialog.append(done);}
// The empty library target supports both file picking and drag-and-drop.
{const target=document.getElementById('empty'),files=document.getElementById('files');target.setAttribute('role','button');target.tabIndex=0;target.addEventListener('click',()=>{if(!files.disabled)files.click()});target.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();target.click()}});}
