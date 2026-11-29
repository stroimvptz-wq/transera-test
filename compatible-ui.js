'use strict';
(()=>{
 function decorate(){for(const b of document.querySelectorAll('[data-business-partners],[data-shell-tool=clip],[data-unified-tool=clip]')){b.disabled=true;b.setAttribute('aria-disabled','true');b.title='Будет доступно после обновления сервера';}document.querySelectorAll('[data-download-site]').forEach(b=>b.remove());}
 const previous=render;render=function(){previous();decorate()};decorate();
})();
