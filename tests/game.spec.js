const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{
 await page.goto('/');
 await expect(page.locator('#start')).toBeEnabled();
 await page.locator('#start').click();
 await expect(page.locator('#cover')).toBeHidden();
});
test('canvas and navigation load',async({page})=>{
 await expect(page.locator('#world')).toBeVisible();
 await expect(page.locator('#hud')).toContainText('gold');
 await page.getByRole('button',{name:'Collection',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Your treasures'})).toBeVisible();
});
test('home and exit',async({page})=>{
 await page.getByRole('button',{name:'Home',exact:true}).click();
 await expect(page.locator('#roomExit')).toBeVisible();
 await page.locator('#roomExit').click();
 await expect(page.locator('#roomExit')).toBeHidden();
});
test('secret room transitions (direct engine calls)',async({page})=>{
 for(const [parent,secret] of [['stairs','printer'],['pub','library']]){
  await page.evaluate(([p,q])=>{enterRoom(p);enterRoom(q)},[parent,secret]);
  expect(await page.evaluate(()=>room)).toBe(secret);
  await page.locator('#roomExit').click();
  expect(await page.evaluate(()=>room)).toBe(parent);
  await page.locator('#roomExit').click();
 }
});
test('daily trivia menu and save persistence',async({page})=>{
 await page.getByRole('button',{name:'Daily trivia',exact:true}).click();
 await expect(page.locator('#modal')).toBeVisible();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('rory-hollow-ch1-v1')).started)).toBe(true);
 await page.reload();
 await expect(page.locator('#start')).toHaveText('Return to the hollow');
});
test('no horizontal page overflow',async({page})=>{
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});