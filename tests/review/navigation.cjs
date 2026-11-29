async function openUnifiedTool(page,id){
 const toggle=page.locator('[data-shell-menu]');
 if(await toggle.isVisible()&&await toggle.getAttribute('aria-expanded')!=='true')await toggle.click();
 await page.locator('[data-shell-navigation] [data-unified-tool="'+id+'"]').click();
 if(id==='chat'&&await page.locator('[data-model-dialog][open]').count()){const model=await page.evaluate(()=>BUSINESS_CHAT_SELECTION.get());await page.locator('[data-model-dialog] [data-select="'+model+'"]').click();}
}
module.exports={openUnifiedTool};
