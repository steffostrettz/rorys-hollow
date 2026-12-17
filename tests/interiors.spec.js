const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.goto('/');await page.locator('#start').click();});
for(const id of ['cottage','pub','shop','woodland','record','stairs','printer','library','bus']){
 test(id+' loads artwork and permits movement',async({page})=>{
  await page.evaluate(id=>enterRoom(id),id);
  await expect.poll(()=>page.evaluate(async id=>{const im=new Image();im.src='room-'+id+'.webp';try{await im.decode();return im.naturalWidth>0}catch{return false}},id)).toBe(true);
  const start=await page.evaluate(()=>[rx,ry]);
  const canvas=page.locator('#world'); const b=await canvas.boundingBox();
  expect(b).not.toBeNull();
  await canvas.click({position:{x:b.width*0.5,y:b.height*(id==='stairs'?180:230)/288}});
  await expect.poll(()=>page.evaluate(()=>[rx,ry]),{timeout:5000}).not.toEqual(start);
 });
}
test('printer trophy is unique and persists',async({page})=>{
 await page.evaluate(()=>{enterRoom('printer');Simple.smash();Simple.smash()});
 expect(await page.evaluate(()=>s.items.filter(x=>x==='Broken printer trophy').length)).toBe(1);
 await page.reload();
 expect(await page.evaluate(()=>s.items.filter(x=>x==='Broken printer trophy').length)).toBe(1);
});
test('keyboard movement cannot leave stairs floor',async({page},info)=>{
 test.skip(info.project.name!=='desktop','Keyboard-specific test');
 await page.evaluate(()=>enterRoom('stairs'));
 const start=await page.evaluate(()=>ry);
 await page.keyboard.down('ArrowUp');await page.waitForTimeout(1200);await page.keyboard.up('ArrowUp');
 const end=await page.evaluate(()=>ry);
 expect(end).toBeLessThan(start);expect(end).toBeGreaterThanOrEqual(148);
});
test('secret rooms reachable by canvas interaction',async({page})=>{
 for(const [parent,secret,x,y] of [['stairs','printer',213,173],['pub','library',282,148]]){
  await page.evaluate(id=>enterRoom(id),parent);
  const canvas=page.locator('#world');const b=await canvas.boundingBox();
  await canvas.click({position:{x:b.width*x/320,y:b.height*y/288}});
  await expect.poll(()=>page.evaluate(()=>room),{timeout:10000}).toBe(secret);
  await page.locator('#roomExit').click();
  expect(await page.evaluate(()=>room)).toBe(parent);
 }
});