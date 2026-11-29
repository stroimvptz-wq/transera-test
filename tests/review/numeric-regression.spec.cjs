const {expectVisibleControl}=require('./parameters.cjs');
const {clickControl}=require('./parameters.cjs');
const { test, expect } = require('playwright/test');
// Isolated UI fixtures: browser tests never sign in to, or write to, the live database.
test.beforeEach(async ({ page }) => {
  await page.route('https://functions.yandexcloud.net/**',route=>route.fulfill({json:{ok:true,user:{email:'browser-tests@example.test',full_name:'Проверка'},verified:true,subscription:{active:true}}}));
  await page.addInitScript(()=>sessionStorage.setItem('business-start-entered','true'));await page.goto('/');
  await page.waitForFunction(()=>typeof db!=='undefined'&&db&&document.querySelector('[data-shell-navigation]'));
  await page.evaluate(()=>{document.getElementById('landing').hidden=true;sessionStorage.setItem('business-ai-test2-auth-token','isolated-fixture');currentUser={email:'browser-tests@example.test',full_name:'Проверка'};transeraAccess={state:'active'};page='home';render();});
});
test('digits append and Backspace works in current calculator fields',async({page})=>{
  await clickControl(page,page.locator('[data-shell-navigation] [data-unified-tool="business"]'));await clickControl(page,page.locator('.champagne-tile[data-page="transport"]'));await clickControl(page,page.locator('.champagne-tile[data-page="trips"]'));
  for(const key of ['distance','rate','markup','forwarderCosts']){
    const input=page.locator('[data-field="'+key+'"]');await input.fill('');await input.pressSequentially('1234');await expect(input).toHaveValue('1234');await input.press('Backspace');await expect(input).toHaveValue('123');
  }
});
test('calculation updates while focus stays on the active field',async({page})=>{
 await clickControl(page,page.locator('[data-shell-navigation] [data-unified-tool="business"]'));await clickControl(page,page.locator('.champagne-tile[data-page="transport"]'));await clickControl(page,page.locator('.champagne-tile[data-page="trips"]'));
 const distance=page.locator('[data-field="distance"]');await distance.fill('');await distance.pressSequentially('1000');await expect(distance).toHaveValue('1000');await expect(distance).toBeFocused();
 const rate=page.locator('[data-field="rate"]');await rate.fill('');await rate.pressSequentially('50');await expect(rate).toHaveValue('50');await expect(page.locator('#live-results')).toContainText(/50\s000/);
});
test('appearance saves independently of profile and survives page reload',async({page})=>{
 await clickControl(page,page.locator('.replacement-side-bottom [data-page=account][data-page="account"]'));await clickControl(page,page.locator('[data-account-tab="appearance"]'));await clickControl(page,page.locator('[data-preview-theme="light"]'));await expect(page.locator('html')).toHaveAttribute('data-theme','light');await clickControl(page,page.locator('#appearance-form [type="submit"]'));await expect(page.locator('#appearance-status')).toHaveText('Оформление сохранено.');expect(await page.evaluate(()=>localStorage.getItem('biznes-ai-appearance:browser-tests@example.test'))).toBe('light');
 await clickControl(page,page.locator('[data-account-tab="profile"]'));await expectVisibleControl(page,page.locator('[data-profile-edit]'));await page.reload();await page.evaluate(()=>{sessionStorage.setItem('business-ai-test2-auth-token','isolated-fixture');currentUser={email:'browser-tests@example.test',full_name:'Проверка'};document.getElementById('landing').hidden=true;transeraAccess={state:'active'};render();});await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

