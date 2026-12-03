/* Referral attribution is submitted only during registration; existing login and payments are unchanged. */
'use strict';
(()=>{
 const value=new URL(location.href).searchParams.get('ref');
 try{if(/^[a-zA-Z0-9_-]{12,32}$/.test(value||''))sessionStorage.setItem('business-ai-referral',value)}catch{}
 const original=apiRequest;
 apiRequest=async function(path,body,...args){let code;try{code=sessionStorage.getItem('business-ai-referral')}catch{}const data=await original(path,path==='/register'&&code?{...body,partnerCode:code}:body,...args);if(path==='/register')try{sessionStorage.removeItem('business-ai-referral')}catch{}return data;};
})();
