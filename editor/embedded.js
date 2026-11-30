'use strict';document.addEventListener('click',e=>{if(e.target.closest('[data-dialog-close],[data-editor-done]'))document.getElementById('dialog').close();});

{const dialog=document.getElementById('dialog'),done=document.createElement('button');done.type='button';done.className='button primary';done.dataset.editorDone='';done.textContent='Готово';done.style.cssText='display:block;margin:18px 0 0 auto';dialog.append(done);}
