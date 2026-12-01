const {expectVisibleControl}=require('./parameters.cjs');
const {clickControl}=require('./parameters.cjs');
const {fillField}=require('./parameters.cjs');
const {setParameter}=require('./parameters.cjs');
const {openUnifiedTool}=require('./navigation.cjs');
const {test,expect}=require('playwright/test');
const chat='https://functions.yandexcloud.net/chatfunctionfixture',core='https://functions.yandexcloud.net/d4e090b4l93rg3lmfkcs';
async function setup(page){const state={calls:[],saved:[],failSave:false,voice:null};await page.route('**/chat-config.js*',r=>r.fulfill({contentType:'application/javascript',body:'window.BIZNES_AI_CHAT_CONFIG={environment:"test",serverReady:true,apiUrl:'+JSON.stringify(chat)+'};window.BIZNES_AI_CONTENT_CONFIG={...window.BIZNES_AI_CONTENT_CONFIG,voiceApiUrl:'+JSON.stringify(chat)+'};'}));
 await page.route('https://functions.yandexcloud.net/**',async r=>{const u=new URL(r.request().url()),route=u.searchParams.get('route'),b=r.request().method()==='POST'?r.request().postDataJSON():undefined;state.calls.push({url:u.origin+u.pathname,route,b});let d={ok:true,verified:true,walletVersion:2,balanceMicro:500000000,availableMicro:500000000,heldMicro:0,generationEnabled:true,capabilities:['chat','speech','web-search','site-navigation','document-drafts'],history:[]};if(route==='/quote')d={ok:true,maxChargeMicro:b.mode==='images'?4460000:1000000,fixed:b.mode==='images'};if(route==='/generate'){if(b.mode==='speech'){state.voice=b;d.request={id:'speech-fixture-00000000001',mode:'speech',status:'complete',result:{kind:'speech',assets:{audio:{mime:'audio/wav',size:8,filename:'voice.wav'}}}};}else d.request={id:b.id,service:u.href.startsWith(chat)?'chat-v1':undefined,mode:b.mode,status:'complete',result:{kind:'text',text:'Ответ на ваш вопрос.'}};}if(route==='/chats')d={ok:true,chats:state.saved.map(({id,title})=>({id,title}))};if(route==='/chat/autosave'){if(state.failSave)return r.fulfill({status:503,json:{ok:false,error:'Сохранение временно недоступно.'}});state.saved=state.saved.filter(x=>x.id!==b.id);state.saved.push(b);d={ok:true,saved:true,chargedMicro:0};}if(route==='/chat')d={ok:true,chat:state.saved.find(x=>x.id===u.searchParams.get('id'))};if(route==='/chat/delete'){state.saved=state.saved.filter(x=>x.id!==b.id);d={ok:true,deleted:true};}if(route==='/file')d={ok:true,data:Buffer.from('RIFFtest').toString('base64'),mime:'audio/wav',filename:'voice.wav',size:8,nextOffset:8,done:true};return r.fulfill({json:d});});
 async function enter(){await page.addInitScript(()=>sessionStorage.setItem('business-start-entered','true'));await page.goto('/');await page.waitForFunction(()=>!!db&&document.querySelector('[data-shell-navigation] [data-unified-tool=chat]'));await page.evaluate(()=>{currentUser={email:'chat-browser@example.test'};sessionStorage.setItem('business-ai-test2-auth-token','fixture');document.getElementById('landing').hidden=true;transeraAccess={state:'active'};render();});await page.evaluate(()=>{BUSINESS_MEDIA_DRAFT.hide();setPage('ai');BIZNES_AI_CHAT_BRIDGE.show('menu');render();});await openUnifiedTool(page,'chat');}
 await enter();return {...state,state,enter};}
async function send(page){await fillField(page,page.locator('[name=ai-prompt]'),'Объясни пожалуйста');await clickControl(page,page.locator('.ai-chat-send'));await expect(page.locator('.ai-message-assistant')).toContainText('Ответ на ваш вопрос.');await expect(page.locator('[data-native-chats-dialog]')).toBeHidden();await expect(page.locator('.ai-chat-main>.ai-chat-messages .ai-message-assistant')).toBeVisible();}
test('chat and media have separate screens and do not send image generation to chat',async({page})=>{const {state}=await setup(page);await expect(page.locator('.replacement-chat-welcome')).toHaveText('С чего начнём?');await expectVisibleControl(page,page.locator('[data-shell-balance]:visible'));await send(page);expect(state.calls.find(x=>x.route==='/generate').url).toBe(chat);await expectVisibleControl(page,page.locator('#chat-choose-voice'));await expectVisibleControl(page,page.locator('[data-ai-mic]'));await page.goBack();await openUnifiedTool(page,'image');await expectVisibleControl(page,page.locator('[data-media-form]'));await expect(page.locator('[data-media-form] [type=submit]')).toBeDisabled();const mediaURL=await page.evaluate(()=>BUSINESS_PLATFORM.content);await expect.poll(()=>state.calls.some(x=>x.route==='/me'&&x.url===mediaURL)).toBe(true);expect(state.calls.filter(x=>x.route==='/generate')).toHaveLength(1);});
test('new chat starts immediately, free history saves automatically, and failed sync does not lose the previous conversation',async({page})=>{const {state}=await setup(page);await send(page);state.failSave=true;await page.locator('.replacement-result-open').filter({hasText:'Ваши чаты'}).click();await clickControl(page,page.locator('.ai-chat-sidebar [data-ai-new]'));await expect(page.locator('.new-chat-modal')).toHaveCount(0);await expect(page.locator('[name=ai-prompt]')).toHaveValue('');await expect(page.locator('[data-auto-chat]')).toHaveCount(1);await clickControl(page,page.locator('[data-auto-chat]').first());await expect(page.locator('.ai-message-assistant')).toContainText('Ответ на ваш вопрос.');state.failSave=false;await page.evaluate(()=>window.dispatchEvent(new Event('online')));await expect.poll(()=>state.saved.length).toBe(1);expect(state.calls.filter(x=>x.route==='/chat/save')).toHaveLength(0);expect(state.saved[0]).not.toHaveProperty('maxChargeMicro');});
test('download keeps current conversation and reload restores draft without cloud/device choice',async({page})=>{const {state,enter}=await setup(page);await send(page);await fillField(page,page.locator('[name=ai-prompt]'),'Продолжение после перезагрузки');const download=page.waitForEvent('download');await page.locator('.replacement-result-open').filter({hasText:'Ваши чаты'}).click();await clickControl(page,page.locator('[data-chat-download]'));await clickControl(page,page.locator('[data-native-chat-close]'));expect((await download).suggestedFilename()).toBe('business-ai-chat.txt');await expect(page.locator('[name=ai-prompt]')).toHaveValue('Продолжение после перезагрузки');await enter();await expect(page.locator('[name=ai-prompt]')).toHaveValue('Продолжение после перезагрузки');await expect(page.locator('[data-new-chat-choice]')).toHaveCount(0);});
test('existing voice and tone choices are passed to dedicated neural service',async({page})=>{await page.addInitScript(()=>{window.audioPlays=0;window.Audio=class{constructor(){this.paused=true;}play(){window.audioPlays++;this.paused=false;return Promise.resolve();}pause(){this.paused=true;}};});const {state}=await setup(page);await clickControl(page,page.locator('#chat-choose-voice'));await setParameter(page,'ai-playback-voice','calm');await setParameter(page,'ai-playback-tone','expressive');await page.getByRole('button',{name:'Готово',exact:true}).click();await send(page);await clickControl(page,page.locator('#chat-speaker'));await expect.poll(()=>state.voice?.voice).toBe('calm');await expect.poll(()=>page.evaluate(()=>window.audioPlays)).toBe(1);await expect(page.locator('[data-content-generate-voice]')).toHaveCount(0);expect(state.voice.voice).toBe('calm');expect(state.voice.tone).toBe('expressive');expect(state.calls.find(x=>x.b?.mode==='speech'&&x.route==='/generate').url).toBe(chat);});
test('blocked mobile playback retries the ready audio without another paid generation',async({page})=>{await page.addInitScript(()=>{window.audioPlays=0;window.Audio=class{constructor(){this.paused=true;}play(){window.audioPlays++;if(window.audioPlays===1)return Promise.reject(Object.assign(new Error('blocked'),{name:'NotAllowedError'}));this.paused=false;return Promise.resolve();}pause(){this.paused=true;}};});const {state}=await setup(page);await send(page);await clickControl(page,page.locator('#chat-speaker'));await expect.poll(()=>page.evaluate(()=>window.audioPlays)).toBe(1);await clickControl(page,page.locator('#chat-speaker'));await expect.poll(()=>page.evaluate(()=>window.audioPlays)).toBe(2);expect(state.calls.filter(x=>x.route==='/generate'&&x.b.mode==='speech')).toHaveLength(1);});
test.describe('mobile dictation',()=>{test.use({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});test('interim updates and repeated final events replace text and never auto-send',async({page})=>{await page.addInitScript(()=>{window.SpeechRecognition=class{start(){window.fixtureRecognition=this;this.onstart?.();}stop(){this.onend?.();}abort(){this.onend?.();}};});const {state}=await setup(page);await clickControl(page,page.locator('[data-ai-mic]'));await page.evaluate(()=>{const r=window.fixtureRecognition;const emit=(text,final)=>r.onresult({results:[Object.assign([{transcript:text}],{isFinal:final})]});emit('Ты картинки',false);emit('Ты картинки умеешь делать?',true);emit('Ты картинки умеешь делать?',true);emit('Ты картинки умеешь делать?',true);});await expect(page.locator('[name=ai-prompt]')).toHaveValue('Ты картинки умеешь делать?');expect(state.calls.filter(x=>x.route==='/generate')).toHaveLength(0);});});

test('mobile chat shows sent messages, has one speaker and labeled menu theme, and keeps scroll height stable',async({page})=>{
 await page.setViewportSize({width:390,height:844});await setup(page);await send(page);
  await expect(page.locator('#chat-speaker')).toBeVisible();
  await expect(page.locator('[data-ai-listen-draft]')).toBeHidden();
  const writing=await page.locator('[name=ai-prompt]').boundingBox(),mic=await page.locator('[data-ai-mic]').boundingBox(),sendBox=await page.locator('.ai-chat-send').boundingBox();
  expect(mic.y).toBeGreaterThanOrEqual(writing.y+writing.height);
  expect(sendBox.y).toBeGreaterThanOrEqual(writing.y+writing.height);
  expect(writing.width).toBeGreaterThan(280);
  const controls=await page.evaluate(()=>{
    const rect=s=>{const b=document.querySelector(s).getBoundingClientRect();return {y:b.y,height:b.height}};
    return {
      attach:rect('[data-chat-attachments]>label'),
      mic:rect('[data-ai-mic]'),
      send:rect('.ai-chat-send'),
      model:rect('[data-choose-chat]'),
      speaker:rect('#chat-speaker'),
      voice:rect('#chat-choose-voice'),
      input:rect('[name=ai-prompt]')
    };
  });
  expect(controls.input.height).toBe(96);
  const centerY=k=>controls[k].y+controls[k].height/2;
  expect(Math.max(centerY('attach'),centerY('mic'),centerY('send'))-Math.min(centerY('attach'),centerY('mic'),centerY('send'))).toBeLessThan(2);
  expect(Math.max(centerY('model'),centerY('speaker'),centerY('voice'))-Math.min(centerY('model'),centerY('speaker'),centerY('voice'))).toBeLessThan(2);
  expect(controls.model.y).toBeGreaterThan(controls.send.y);
  for(const key of ['attach','mic','send','model','speaker'])expect(controls[key].height).toBe(32);
  expect(controls.voice.height).toBe(44);
 await page.locator('[data-shell-menu]').click();await expect(page.locator('.replacement-side-bottom [data-theme-toggle]')).toContainText('тема');await page.keyboard.press('Escape');
 const before=await page.evaluate(()=>document.documentElement.style.getPropertyValue('--replacement-height'));
 await page.evaluate(()=>{window.visualViewport?.dispatchEvent(new Event('scroll'));window.dispatchEvent(new Event('scroll'));});
 expect(await page.evaluate(()=>document.documentElement.style.getPropertyValue('--replacement-height'))).toBe(before);
 await page.locator('[name=ai-prompt]').fill('Ещё один вопрос');await clickControl(page,page.locator('.ai-chat-send'));await expect(page.locator('.ai-message-user').last()).toContainText('Ещё один вопрос');await expect(page.locator('.ai-message-assistant').last()).toBeVisible();
 await expect(page.locator('[data-native-chats-dialog]')).toBeHidden();
});

test('chat submits once when account preflight redraws the composer',async({page})=>{
 const {state}=await setup(page);let release;const gate=new Promise(resolve=>release=resolve);let entered;const waiting=new Promise(resolve=>entered=resolve);
 await page.route('**/*route=%2Femail%2Fstatus',async route=>{entered();await gate;await route.fulfill({json:{ok:true,verified:true}});});
 await fillField(page,page.locator('[name=ai-prompt]'),'Сообщение во время обновления');await clickControl(page,page.locator('.ai-chat-send'));await waiting;
 await page.evaluate(()=>render());await expect(page.locator('[name=ai-prompt]')).toHaveValue('Сообщение во время обновления');release();
 await expect(page.locator('.ai-chat-main>.ai-chat-messages .ai-message-assistant')).toBeVisible();expect(state.calls.filter(x=>x.route==='/generate')).toHaveLength(1);expect(state.calls.find(x=>x.route==='/generate').b.prompt).toContain('Сообщение во время обновления');await expect(page.locator('[data-native-chats-dialog]')).toBeHidden();
});

test('chat recovers a disconnected response without repeating generation and continues the full conversation',async({page})=>{
 const {state}=await setup(page);await send(page);let pending,generated=0;
 await page.route('**/*route=%2Fgenerate',async r=>{const b=r.request().postDataJSON();state.calls.push({route:'/generate',b});generated++;if(generated===1){pending=b;return r.abort('failed');}return r.fulfill({json:{ok:true,request:{id:b.id,mode:'chat',status:'complete',result:{kind:'text',text:'Следующий ответ'}}}});});
 await page.route('**/*route=%2Frequest&*',r=>r.fulfill({json:{ok:true,request:{id:pending.id,mode:'chat',status:'complete',result:{kind:'text',text:'Восстановленный ответ'}}}}));
 await fillField(page,page.locator('[name=ai-prompt]'),'Второй вопрос');await clickControl(page,page.locator('.ai-chat-send'));
 await expect(page.locator('.ai-message-assistant').last()).toContainText('Восстановленный ответ');
 await expect(page.locator('.ai-message-assistant')).toHaveCount(2);expect(generated).toBe(1);
 await fillField(page,page.locator('[name=ai-prompt]'),'Третий вопрос');await clickControl(page,page.locator('.ai-chat-send'));
 await expect(page.locator('.ai-message-assistant').last()).toContainText('Следующий ответ');expect(generated).toBe(2);
 expect(state.calls.filter(x=>x.route==='/generate').at(-1).b.history.map(x=>x.text)).toContain('Восстановленный ответ');
 await page.locator('.replacement-result-open').filter({hasText:'Ваши чаты'}).click();
 const row=page.locator('[data-auto-chat]').first();await expect(row).toBeVisible();expect((await row.boundingBox()).width).toBeGreaterThan(150);
});

for(const width of [1920,390])test(`chat keeps the last reply in view through immediate redraws at ${width}px without moving the composer`,async({page})=>{
 await page.setViewportSize({width,height:824});await setup(page);
 for(const theme of ['light','dark']){
  await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
  const composer=await page.locator('#ai-task-form').boundingBox();
  await page.evaluate(()=>{BIZNES_AI_CHAT_BRIDGE.restore({conversation:crypto.randomUUID(),history:[{role:'user',text:'привет'},{role:'assistant',text:'Привет! Чем могу помочь?'},{role:'user',text:'что умеешь?'},{role:'assistant',text:'Я умею:\n\n'+'Помогаю с вопросами, документами и задачами.\n\n'.repeat(30)}]});render();render();});
  const transcript=page.locator('.ai-chat-main>.ai-chat-messages');
  await expect.poll(()=>transcript.evaluate(el=>Math.abs(el.scrollHeight-el.clientHeight-el.scrollTop))).toBeLessThanOrEqual(1);
  await expect(page.locator('#ai-task-form')).toHaveCount(1);
  const after=await page.locator('#ai-task-form').boundingBox();for(const key of ['x','y','width','height'])expect(Math.abs(after[key]-composer[key])).toBeLessThan(1);
  expect(await page.locator('.ai-message-assistant').last().evaluate(el=>el.getBoundingClientRect().bottom)).toBeLessThanOrEqual(after.y);
  await transcript.evaluate(el=>{el.scrollTop=0;});await page.evaluate(()=>render());
  await expect.poll(()=>transcript.evaluate(el=>el.scrollTop)).toBe(0);
 }
});
