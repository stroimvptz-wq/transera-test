'use strict';
(()=>{
 function decorate(){document.querySelectorAll('[data-download-site]').forEach(b=>b.remove());}
 const previous=render;render=function(){previous();decorate()};decorate();
})();
