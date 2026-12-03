'use strict';
(()=>{let owner='',pending=false,allowed=false,retryAt=0;
 function append(){if(page!=='account'||!allowed||!currentUser?.email)return;const root=document.getElementById('content');if(root&&!root.querySelector('[data-moderator-link]')){const link=document.createElement('a');link.className='btn secondary';link.href='admin.html';link.dataset.moderatorLink='';link.textContent='Панель модератора';root.append(link);}}
 function update(){const n=String(currentUser?.email||'').toLowerCase();if(n!==owner){owner=n;allowed=false;pending=false;retryAt=0;}if(page!=='account'||!n)return;if(allowed){append();return;}if(pending||Date.now()<retryAt)return;pending=true;void window.BUSINESS_PLATFORM_API('billing','/admin/access').then(d=>{if(owner===n&&d.admin){allowed=true;append()}}).catch(()=>{if(owner===n)retryAt=Date.now()+30000}).finally(()=>{if(owner===n)pending=false});}
 const previous=render;render=function(){previous();update();};
})();
