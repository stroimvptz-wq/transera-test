async function openUnifiedTool(page,id){
 for(const selector of ['[data-native-chats-dialog][open]','[data-native-result-dialog][open]']){const d=page.locator(selector);if(await d.count())await d.locator('header button').first().click();}
 const toggle=page.locator('[data-shell-menu]');
 if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();
 await page.locator('[data-shell-navigation] [data-shell-tool="'+id+'"]').click();
 if(id==='chat'&&await page.locator('[data-model-dialog][open]').count()){const model=await page.evaluate(()=>BUSINESS_CHAT_SELECTION.get());await page.locator('[data-model-dialog] [data-select="'+model+'"]').click();}
}
module.exports={openUnifiedTool};
