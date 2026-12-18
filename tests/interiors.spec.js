const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.goto('/');await page.locator('#start').click();});
for(const id of ['cottage','pub','shop','woodland','record','stairs','printer','library','bus']){
 test(id+' loads artwork and permits movement',async({page},info)=>{
  await page.evaluate(id=>{if(id==='printer')enterRoom('stairs');if(id==='library')enterRoom('pub');enterRoom(id)},id);
  await expect.poll(()=>page.evaluate(async id=>{const im=new Image();im.src='room-'+id+'.webp';try{await im.decode();return im.naturalWidth>0}catch{return false}},id)).toBe(true);
  const canvas=page.locator('#world');
  await canvas.scrollIntoViewIfNeeded();
  await canvas.evaluate(el=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const destinations={cottage:[220,244],pub:[128,244],shop:[128,244],woodland:[120,244],record:[200,244],stairs:[120,204],printer:[112,244],library:[208,244],bus:[112,244]};
  const [x,y]=destinations[id];
  const position=await canvas.evaluate((el,[x,y])=>({x:el.clientWidth*x/320,y:el.clientHeight*y/270*(el.height/3-18)/(el.height/3)}),[x,y]);
  if(info.project.name==='desktop')await canvas.click({position});else await canvas.tap({position});
  await expect.poll(()=>page.evaluate(([x,y])=>Math.hypot(rx-x,ry-y),[x,y]),{timeout:8000}).toBeLessThan(10);
  expect(await page.evaluate(()=>room)).toBe(id);
 });
}
test('printer trophy is unique and persists',async({page})=>{
 await page.evaluate(()=>{enterRoom('stairs');enterRoom('printer');Simple.smash();Simple.smash()});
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
  const canvas=page.locator('#world');await canvas.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await canvas.click({position:await canvas.evaluate((el,[x,y])=>({x:el.clientWidth*x/320,y:el.clientHeight*y/270*(el.height/3-18)/(el.height/3)}),[x,y])});
  await expect.poll(()=>page.evaluate(()=>room),{timeout:10000}).toBe(secret);
  await page.locator('#roomExit').click();
  expect(await page.evaluate(()=>room)).toBe(parent);
 }
});
test.afterEach(async({page},info)=>{if(info.status!==info.expectedStatus){try{const diagnostic=await page.evaluate(()=>Interior.diagnostics());console.log('MOVEMENT_DIAGNOSTICS '+JSON.stringify(diagnostic));await info.attach('movement-diagnostics',{body:JSON.stringify(diagnostic,null,2),contentType:'application/json'});}catch(e){console.log('Diagnostic unavailable: '+e.message)}}});

test('animation recovers after a single rendering exception',async({page})=>{
 await page.evaluate(()=>{enterRoom('record');const original=draw;draw=function(){draw=original;throw new Error('Intentional one-frame rendering failure')};});
 const canvas=page.locator('#world');await canvas.scrollIntoViewIfNeeded();
 const position=await canvas.evaluate(el=>({x:el.clientWidth*200/320,y:el.clientHeight*244/270*(el.height/3-18)/(el.height/3)}));
 await canvas.click({position});
 await expect.poll(()=>page.evaluate(()=>Math.hypot(rx-200,ry-244)),{timeout:8000}).toBeLessThan(10);
});

test('secret entrances reject access from village and unrelated rooms',async({page})=>{
 await page.evaluate(()=>{leaveRoom();enterRoom('printer');enterRoom('library')});
 expect(await page.evaluate(()=>room)).toBe(null);
 await page.evaluate(()=>{enterRoom('shop');enterRoom('printer');enterRoom('library')});
 expect(await page.evaluate(()=>room)).toBe('shop');
});
for(const id of ['cottage','pub','shop','woodland','record','stairs','bus']){
 test('village map entrance and exit: '+id,async({page},info)=>{
  await page.locator('#roomExit').click();
  await page.locator('#mapToggle').click();
  await expect.poll(()=>page.evaluate(()=>zoom)).toBeCloseTo(320/704,3);
  const canvas=page.locator('#world');await canvas.scrollIntoViewIfNeeded();
  const position=await canvas.evaluate((el,id)=>{let v=V.find(v=>v[0]===id);return {x:el.clientWidth*((v[4]+v[6])/2-camX)*zoom/320,y:el.clientHeight*((v[5]+v[7])/2-camY)*zoom/288}},id);
  if(info.project.name==='desktop')await canvas.click({position});else await canvas.tap({position});
  await expect.poll(()=>page.evaluate(()=>room),{timeout:12000}).toBe(id);
  await expect.poll(()=>page.evaluate(()=>C.width)).toBe(960);
  await canvas.scrollIntoViewIfNeeded();
  const exit=await canvas.evaluate(el=>({x:el.clientWidth/2,y:el.clientHeight*(1-27/el.height)}));
  if(info.project.name==='desktop')await canvas.click({position:exit});else await canvas.tap({position:exit});
  await expect.poll(()=>page.evaluate(()=>room)).toBe(null);
  expect(await page.evaluate(()=>artRoute.length)).toBe(0);
 });
}

test('printer requires bat and ten hits, replay cannot duplicate trophy',async({page},info)=>{const hit=()=>info.project.name==='desktop'?page.locator('#interact').click():page.locator('#interact').tap();await page.evaluate(()=>{enterRoom('stairs');enterRoom('printer');rx=160;ry=214;});await hit();expect(await page.evaluate(()=>Interior.printerStatus().hits)).toBe(0);await page.evaluate(()=>{rx=96;ry=228});await hit();expect(await page.evaluate(()=>Interior.printerStatus().bat)).toBe(true);await page.evaluate(()=>{rx=160;ry=214});for(let i=0;i<10;i++){await hit();await expect.poll(()=>page.evaluate(()=>Interior.printerStatus().hits)).toBe(i+1);await page.waitForTimeout(350)}await expect.poll(()=>page.evaluate(()=>s.items.filter(x=>x==='Broken printer trophy').length)).toBe(1);await page.locator('#modal button').last().click();await hit();expect(await page.evaluate(()=>Interior.printerStatus().hits)).toBe(0);});

for(const id of ['cottage','pub'])test('depth and native aspect ratio: '+id,async({page},info)=>{await page.evaluate(id=>enterRoom(id),id);await expect.poll(()=>page.evaluate(()=>C.width)).toBe(960);const result=await page.evaluate(()=>({ratio:320/Interior.sceneHeight(),back:Interior.depthOrder(80),front:Interior.depthOrder(255)}));expect(result.ratio).toBeCloseTo(1.5,2);expect(result.back.every(m=>m.inFront)).toBe(true);expect(result.front.every(m=>!m.inFront)).toBe(true);await info.attach(id+'-actual',{body:await page.locator('#world').screenshot(),contentType:'image/png'});});
