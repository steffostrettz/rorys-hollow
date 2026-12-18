const {test,expect}=require('@playwright/test');
const fs=require('node:fs/promises');
test.beforeEach(async({page})=>{await page.clock.install({time:new Date('2026-12-17T12:00:00Z')});await page.goto('/');await page.locator('#start').click();await expect(page.locator('#cover')).toBeHidden();});
test('rare answer earns maximum points',async({page})=>{
 const before=await page.evaluate(()=>s.gold);
 await page.evaluate(()=>{enterRoom('pub');Hollow.resident(0)});
 const answers={'Name a town or village on the Isle of Wight.':'arreton','Name a British punk band formed in the 1970s.':'the lurkers','Name a feature film directed by Quentin Tarantino.':'death proof'};
 const prompt=await page.locator('#modal h2').innerText();
 expect(answers[prompt]).toBeTruthy();
 await page.locator('#hollowAnswer').fill(answers[prompt]);
 await page.locator('#hollowForm button').click();
 expect(await page.evaluate(()=>s.gold)).toBe(before+100);
});
test('exported save restores progress in a fresh browser context',async({page,browser},info)=>{
 await page.evaluate(()=>{s.gold=9876;s.items.push('Broken printer trophy');save()});
 const pending=page.waitForEvent('download');
 await page.evaluate(()=>exportSave());
 const download=await pending;
 expect(download.suggestedFilename()).toBe('rory-save.json');
 const data=await fs.readFile(await download.path(),'utf8');
 expect(JSON.parse(data).gold).toBe(9876);
 const context=await browser.newContext({baseURL:info.project.use.baseURL||'http://127.0.0.1:8000'});
 try{const fresh=await context.newPage();await fresh.goto('/');await fresh.locator('#start').click();
 await fresh.evaluate(async data=>importSave(new File([data],'rory-save.json')),data);
 expect(await fresh.evaluate(()=>s.gold)).toBe(9876);
 expect(await fresh.evaluate(()=>s.items)).toContain('Broken printer trophy');
 await fresh.reload();expect(await fresh.evaluate(()=>s.gold)).toBe(9876);
 }finally{await context.close()}
});
test('pending trivia deadline survives reload',async({page})=>{
 await page.evaluate(()=>{enterRoom('pub');Hollow.resident(0)});
 await page.clock.fastForward(15000);
 await page.reload();await page.locator('#start').click();
 await page.evaluate(()=>{enterRoom('pub');Hollow.resident(0)});
 await page.clock.fastForward(11000);
 expect(await page.evaluate(()=>s.dailyHollow['2026-12-17'].rounds[0].points)).toBe(0);
});
