const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.clock.install({time:new Date('2026-12-17T12:00:00Z')});await page.goto('/');await page.locator('#start').click();});
test('correct daily answer awards gold exactly once',async({page})=>{
 const before=await page.evaluate(()=>s.gold);
 await page.evaluate(()=>{enterRoom('pub');Hollow.resident(0)});
 const answers={'Name a town or village on the Isle of Wight.':'ryde','Name a British punk band formed in the 1970s.':'sex pistols','Name a feature film directed by Quentin Tarantino.':'pulp fiction'};
 const prompt=await page.locator('#modal h2').innerText();
 expect(answers[prompt]).toBeTruthy();
 await page.locator('#hollowAnswer').fill(answers[prompt]);
 await page.locator('#hollowForm button').click();
 expect(await page.evaluate(()=>s.gold)).toBe(before+10);
 await page.evaluate(()=>{Hollow.start(0);Hollow.finish('ryde')});
 expect(await page.evaluate(()=>s.gold)).toBe(before+10);
 await page.reload();
 expect(await page.evaluate(()=>s.gold)).toBe(before+10);
});
test('timeout awards no gold and records round',async({page})=>{
 const before=await page.evaluate(()=>s.gold);
 await page.evaluate(()=>Hollow.start(1));
 await page.clock.fastForward(26000);
 expect(await page.evaluate(()=>s.dailyHollow['2026-12-17'].rounds[1].points)).toBe(0);
 expect(await page.evaluate(()=>s.gold)).toBe(before);
});
test('archive practice awards no gold',async({page})=>{
 const before=await page.evaluate(()=>s.gold);
 await page.evaluate(()=>{Hollow.start(0,'2026-12-16');Hollow.finish('ryde')});
 expect(await page.evaluate(()=>s.gold)).toBe(before);
 expect(await page.evaluate(()=>Object.keys(s.dailyHollow['2026-12-16'].rounds).length)).toBe(0);
});
test('six resident rounds complete and next day resets',async({page})=>{
 await page.evaluate(()=>{for(let [i,id] of ['pub','cottage','shop','bus','record','cottage'].entries()){enterRoom(id);Hollow.resident(i);Hollow.finish('')}Hollow.scorecard()});
 await expect(page.locator('#modal')).toContainText('1 day streak');
 await page.clock.fastForward(86400000);
 await page.evaluate(()=>Hollow.menu());
 await expect(page.locator('#modal')).toContainText('0/6 residents visited');
 await page.evaluate(()=>Hollow.scorecard());
 await expect(page.locator('#modal')).toContainText('1 day streak');
});
test('shop charges once and rejects unaffordable purchase',async({page})=>{
 await page.evaluate(()=>{s.gold=350;shop()});
 const item=page.locator('#modal .item').filter({hasText:'Golden boot collectible'});
 await item.getByRole('button',{name:'Buy'}).click();
 expect(await page.evaluate(()=>s.gold)).toBe(0);
 await expect(item.getByRole('button',{name:'Buy'})).toBeDisabled();
 await expect(page.locator('#modal .item').filter({hasText:'Bicy-Chair'}).getByRole('button',{name:'Buy'})).toBeDisabled();
 await page.reload();
 expect(await page.evaluate(()=>s.items.filter(x=>x==='Golden boot collectible').length)).toBe(1);
 expect(await page.evaluate(()=>s.gold)).toBe(0);
});
test('portable save restores gold and collection; rejects invalid save',async({page})=>{
 await page.evaluate(async()=>{const backup=JSON.stringify({...s,gold:4321,items:['Golden boot collectible']});await importSave(new File([backup],'rory-save.json'));});
 expect(await page.evaluate(()=>s.gold)).toBe(4321);
 expect(await page.evaluate(()=>s.items)).toContain('Golden boot collectible');
 await page.evaluate(async()=>importSave(new File(['{"gold":-1}'],'bad.json')));
 expect(await page.evaluate(()=>s.gold)).toBe(4321);
 await page.reload();
 expect(await page.evaluate(()=>s.gold)).toBe(4321);
});
