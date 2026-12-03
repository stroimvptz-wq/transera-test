'use strict';
(()=>{
 const identity=()=>String(currentUser?.email||'').trim().toLowerCase();
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2});
 const api=(route,body)=>window.BUSINESS_PLATFORM_API('partners',route,body);
 let dialog,owner='',epoch=0,partner=null,rows=[],busy=false,requestId=null,requestBody=null,lastFocus;
 const current=n=>n===epoch&&dialog?.open&&owner===identity();
 const status=text=>{const node=dialog?.querySelector('[data-partner-status]');if(node)node.textContent=text;};
 function close(){epoch++;dialog?.close();lastFocus?.focus();}
 function field(name,title,attrs=''){return '<label>'+title+'<input name="'+name+'" '+attrs+' required></label>';}
 function draw(){
  let body='<p role="status">Загружаем кабинет…</p>';
  if(!owner)body='<p>Войдите, чтобы открыть партнёрский кабинет.</p><button type="button" class="btn" data-partner-login>Войти</button>';
  else if(!window.BUSINESS_PLATFORM?.partners)body='<p>Партнёрская программа пока недоступна.</p>';
  else if(partner){
   body='<p>20% от реальных AI-пополнений приглашённых пользователей в течение 12 месяцев с их регистрации.</p><p>Для подключения нужно подтверждённое пополнение от '+money(partner.minimumTopupRubles)+' ₽. Выплата — на банковский счёт от '+money(partner.minimumWithdrawalRubles)+' ₽, до трёх банковских дней. Получатели: самозанятые, ИП и организации.</p>';
   if(partner.active){
    const link=new URL('index.html?ref='+encodeURIComponent(partner.code),location.href).href;
    body+='<label>Ваша ссылка<input data-partner-link readonly value="'+esc(link)+'"></label><button type="button" class="btn secondary" data-partner-copy>Скопировать ссылку</button><dl><dt>Доступно</dt><dd>'+money(partner.availableRubles)+' ₽</dd><dt>Заявлено к выплате</dt><dd>'+money(partner.pendingRubles)+' ₽</dd><dt>Выплачено</dt><dd>'+money(partner.paidRubles)+' ₽</dd><dt>Приглашено</dt><dd>'+Number(partner.invited)+'</dd></dl>';
    if(partner.withdrawalsUnderReview)body+='<p>Возвраты платежей требуют сверки перед выплатой.</p>';
    body+='<form data-partner-withdraw><h3>Заявка на выплату</h3>'+field('amountRubles','Сумма, ₽','type="number" min="2000" step="0.01"')+'<label>Статус получателя<select name="type"><option value="self_employed">Самозанятый (НПД)</option><option value="sole_proprietor">ИП</option><option value="company">Организация</option></select></label>'+field('recipient','Получатель')+field('inn','ИНН','inputmode="numeric" pattern="(?:[0-9]{10}|[0-9]{12})"')+field('bank','Банк')+field('bik','БИК','inputmode="numeric" pattern="[0-9]{9}"')+field('account','Банковский счёт','inputmode="numeric" pattern="[0-9]{20}"')+'<button class="btn" '+(busy||partner.withdrawalsUnderReview?'disabled':'')+'>Подать заявку</button></form>';
   }else body+='<label><input type="checkbox" data-partner-terms> Принимаю <a href="partner-offer.html" target="_blank" rel="noopener noreferrer">оферту партнёрской программы</a></label><button type="button" class="btn" data-partner-enroll>Получить партнёрскую ссылку</button>';
   if(rows.length)body+='<h3>Заявки на выплату</h3>'+rows.map(r=>'<p>'+money(r.amountRubles)+' ₽ · '+esc(({pending:'Ожидает выплаты',paid:'Выплачено',rejected:'Отклонена'})[r.status]||r.status)+' · '+esc(r.bankAccountHint)+(r.reason?' · '+esc(r.reason):'')+'</p>').join('');
  }
  dialog.innerHTML='<header><h2>Партнёрам</h2><button type="button" class="btn secondary" data-partner-close aria-label="Закрыть">×</button></header><div class="partner-body">'+body+'<p data-partner-status role="status"></p><p><a href="partner-offer.html" target="_blank" rel="noopener noreferrer">Условия программы</a></p><button type="button" class="btn secondary" data-partner-close>Готово</button></div>';
 }
 async function refresh(n){const data=await api('/me');if(!current(n))return;const history=await api('/withdrawals');if(!current(n))return;partner=data.partner;rows=history.items||[];draw();}
 async function enroll(){if(busy)return;if(!dialog.querySelector('[data-partner-terms]')?.checked){status('Примите условия программы.');return;}const n=epoch;busy=true;try{await api('/enroll',{termsVersion:'partners-2026-11-28'});if(current(n))await refresh(n);}catch(e){if(current(n))status(e.message);}finally{if(current(n))busy=false;}}
 async function withdraw(form){
  if(busy)return;const n=epoch,fields=new FormData(form),body={amountRubles:fields.get('amountRubles'),bank:{type:fields.get('type'),recipient:fields.get('recipient'),inn:fields.get('inn'),bank:fields.get('bank'),bik:fields.get('bik'),account:fields.get('account')}},serialized=JSON.stringify(body);
  if(requestBody!==serialized)requestId=null;requestId=requestId||crypto.randomUUID();requestBody=serialized;busy=true;form.querySelector('button').disabled=true;
  try{await api('/withdraw',{id:requestId,...body});if(!current(n))return;requestId=null;requestBody=null;await refresh(n);if(current(n))status('Заявка принята. Срок выплаты — до трёх банковских дней.');}catch(e){if(current(n))status(e.message);}finally{if(current(n)){busy=false;const b=dialog.querySelector('[data-partner-withdraw] button');if(b)b.disabled=!!partner?.withdrawalsUnderReview;}}
 }
 async function open(){
  window.dispatchEvent(new CustomEvent('business-section-view',{detail:'partners'}));lastFocus=document.activeElement;document.getElementById('business-nav')?.removeAttribute('data-open');document.querySelector('[data-nav-toggle]')?.setAttribute('aria-expanded','false');const next=identity();if(owner!==next){requestId=null;requestBody=null;}owner=next;const n=++epoch;partner=null;rows=[];busy=false;
  if(!dialog){dialog=document.createElement('dialog');dialog.className='business-partner-dialog';dialog.setAttribute('aria-label','Партнёрский кабинет');document.body.append(dialog);dialog.addEventListener('cancel',()=>epoch++);dialog.addEventListener('click',e=>{if(e.target.closest('[data-partner-close]'))close();if(e.target.closest('[data-partner-login]')){close();window.BUSINESS_ACCESS?.login();}if(e.target.closest('[data-partner-enroll]'))void enroll();if(e.target.closest('[data-partner-copy]')){const copiedEpoch=epoch,link=dialog.querySelector('[data-partner-link]');void navigator.clipboard.writeText(link.value).then(()=>{if(current(copiedEpoch))status('Ссылка скопирована.');}).catch(()=>link.select());}});dialog.addEventListener('submit',e=>{if(e.target.matches('[data-partner-withdraw]')){e.preventDefault();void withdraw(e.target);}});}
  draw();if(!dialog.open)dialog.showModal();if(owner&&window.BUSINESS_PLATFORM?.partners)try{await refresh(n);}catch(e){if(current(n))status(e.message);}
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-business-partners]')){e.preventDefault();void open();}});
 window.BUSINESS_PARTNERS={open};
})();
