const {test,expect}=require('@playwright/test');
const PRODUCTION='https://steffostrettz.github.io/rorys-hollow/';
const stamp=s=>new Date(s);
const position=page=>page.evaluate(()=>({x:ax,y:ay,route:artRoute.length,room,overview}));
const closeTo=(a,b)=>Math.hypot(a.x-b[0],a.y-b[1])<5;
async function at(page,point){
 await expect.poll(async()=>{const p=await position(page);return p.route===0&&p.room===null&&closeTo(p,point)},{timeout:10000}).toBe(true);
}
async function play(page,time,search=''){
 await page.clock.setFixedTime(stamp(time));
 await page.addInitScript(()=>{
   window.__partyQA={paints:0,touches:0,trustedClicks:0};
   const original=CanvasRenderingContext2D.prototype.fillText;
   CanvasRenderingContext2D.prototype.fillText=function(text,...args){
     if(this.canvas.id==='world'&&text==='HAPPY BIRTHDAY BIANCA!')window.__partyQA.paints++;
     return original.call(this,text,...args);
   };
   document.addEventListener('touchstart',()=>window.__partyQA.touches++,{capture:true,passive:true});
   document.addEventListener('click',e=>{if(e.isTrusted)window.__partyQA.trustedClicks++},{capture:true});
 });
 const response=await page.goto(PRODUCTION+search,{waitUntil:'domcontentloaded'});
 expect(response.status()).toBe(200);
 expect(new URL(page.url()).hostname).toBe('steffostrettz.github.io');
 await expect(page.locator('#start')).toBeEnabled();
 // A new isolated Playwright context must have no saved game.
 await expect(page.locator('#start')).toHaveText('Enter the hollow');
 await page.locator('#start').tap();
 await expect(page.locator('#cover')).toBeHidden();
 await expect(page.locator('#world')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>!!window.Birthday&&!!villageArt.naturalWidth)).toBe(true);
 console.log('Fresh session loaded: '+JSON.stringify(await position(page))+' maxTouchPoints='+await page.evaluate(()=>navigator.maxTouchPoints));
 // The real game deliberately starts in the cottage on the first session of each day.
 expect((await position(page)).room).toBe('cottage');
 await page.locator('#roomExit').tap();
 await expect.poll(async()=>(await position(page)).room).toBe(null);
 await page.locator('#mapToggle').tap();
 await expect.poll(async()=>(await position(page)).overview).toBe(true);
 await expect.poll(()=>page.evaluate(()=>zoom)).toBeCloseTo(320/704,5);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
}
async function tapWorld(page,wx,wy){
 // Read the actual camera projection and canvas bounding box; issue a real touchscreen tap.
 await page.locator('#world').scrollIntoViewIfNeeded();
 const p=await page.evaluate(({wx,wy})=>{
  const b=document.querySelector('#world').getBoundingClientRect();
  return {x:b.left+(wx-camX)*zoom*b.width/320,y:b.top+(wy-camY)*zoom*b.height/288,viewport:{w:innerWidth,h:innerHeight},rect:{left:b.left,right:b.right,top:b.top,bottom:b.bottom}};
 },{wx,wy});
 expect(p.x).toBeGreaterThan(p.rect.left);expect(p.x).toBeLessThan(p.rect.right);
 expect(p.y).toBeGreaterThan(p.rect.top);expect(p.y).toBeLessThan(p.rect.bottom);
 expect(p.y).toBeGreaterThan(0);expect(p.y).toBeLessThan(p.viewport.h);
 await page.touchscreen.tap(p.x,p.y);
}
async function noPaintOverFrames(page){
 return page.evaluate(async()=>{
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const before=window.__partyQA.paints;
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  return before===window.__partyQA.paints;
 });
}
test('production date gate before, at midnight, through end of day, and after',async({page},info)=>{
 await play(page,'2026-12-28T23:59:59.999Z','?birthday=1');
 await tapWorld(page,358,275);
 await at(page,[358,275]);
 const interact=page.locator('#interact');
 expect(await page.evaluate(()=>Birthday.forced)).toBe(false);
 expect(await page.evaluate(()=>Birthday.active())).toBe(false);
 await expect(interact).not.toHaveText('Join birthday party');
 expect(await noPaintOverFrames(page)).toBe(true);
 for(const t of ['2026-12-29T00:00:00.000Z','2026-12-29T23:59:59.999Z']){
  const before=await page.evaluate(()=>__partyQA.paints);
  await page.clock.setFixedTime(stamp(t));
  await expect.poll(()=>page.evaluate(()=>Birthday.active())).toBe(true);
  await expect.soft(interact).toHaveText('Join birthday party');
  await expect.poll(()=>page.evaluate(()=>__partyQA.paints)).toBeGreaterThan(before);
 }
 await page.clock.setFixedTime(stamp('2026-12-30T00:00:00.000Z'));
 await expect.poll(()=>page.evaluate(()=>Birthday.active())).toBe(false);
 await expect(interact).not.toHaveText('Join birthday party');
 expect(await noPaintOverFrames(page)).toBe(true);
 console.log(info.project.name+' production gate: 28th 23:59:59.999 off; 29th 00:00 on; 29th 23:59:59.999 on; 30th 00:00 off; no preview override on live URL');
});
test('fresh phone: walk away, tap cake to return, read greeting, dismiss, move afterwards',async({page},info)=>{
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 await play(page,'2026-12-29T12:00:00.000Z');
 // Start outside the cottage, then make a genuine touchscreen tap on the cake in the village map.
 await expect(page.locator('#interact')).not.toHaveText('Join birthday party');
 await tapWorld(page,358,291);
 const dialog=page.locator('#modal');
 await expect(dialog).toBeVisible({timeout:10000});
 await at(page,[358,275]);
 await expect.soft(page.locator('#interact')).toHaveText('Join birthday party');
 console.log(info.project.name+' routed from cottage to party and opened cake greeting: '+JSON.stringify(await position(page)));
 await expect(dialog.getByRole('heading',{name:'Happy birthday, Bianca!'})).toBeVisible();
 for(const guest of ['Fish','Shaz','Sarah','Steph','Dr Nick','Science Melon','Rory']){
  await expect(dialog.getByText(guest+':',{exact:true})).toBeVisible();
 }
 const metrics=await page.evaluate(()=>{
   const d=document.querySelector('#modal'),h=d.querySelector('h2'),p=d.querySelector('p'),b=d.getBoundingClientRect();
   return {viewport:[innerWidth,innerHeight],dialog:[b.left,b.top,b.width,b.height],overflowX:d.scrollWidth-d.clientWidth,
    textPx:parseFloat(getComputedStyle(p).fontSize),headingPx:parseFloat(getComputedStyle(h).fontSize),
    canScroll:d.scrollHeight>d.clientHeight,touchCount:__partyQA.touches,trustedClicks:__partyQA.trustedClicks};
 });
 expect(metrics.dialog[0]).toBeGreaterThanOrEqual(0);expect(metrics.dialog[1]).toBeGreaterThanOrEqual(0);
 expect(metrics.dialog[0]+metrics.dialog[2]).toBeLessThanOrEqual(metrics.viewport[0]+1);
 expect(metrics.dialog[1]+metrics.dialog[3]).toBeLessThanOrEqual(metrics.viewport[1]+1);
 expect(metrics.overflowX).toBeLessThanOrEqual(1);
 expect(metrics.textPx).toBeGreaterThanOrEqual(14);expect(metrics.headingPx).toBeGreaterThanOrEqual(20);
 console.log(info.project.name+' greeting metrics '+JSON.stringify(metrics));
 expect(metrics.trustedClicks).toBeGreaterThanOrEqual(4);
 await page.screenshot({path:info.outputPath('birthday-greeting.png')});
 const back=dialog.getByRole('button',{name:'Back to the party'});
 await expect(back).toBeVisible();await back.tap();
 await expect(dialog).toBeHidden();
 await page.locator('#mapToggle').tap();
 await expect.poll(()=>page.evaluate(()=>zoom)).toBeCloseTo(1.02,5);
 await page.screenshot({path:info.outputPath('birthday-square.png')});
 await page.locator('#mapToggle').tap();
 await expect.poll(()=>page.evaluate(()=>zoom)).toBeCloseTo(320/704,5);
 // Ordinary map taps still move Bianca and do not reopen the modal.
 await tapWorld(page,412,252);await at(page,[412,252]);await expect(dialog).toBeHidden();
 await tapWorld(page,495,279);await at(page,[495,279]);await expect(dialog).toBeHidden();
 await expect(page.locator('#interact')).not.toHaveText('Join birthday party');
 expect(errors).toEqual([]);
 await page.screenshot({path:info.outputPath('after-party.png')});
 console.log(info.project.name+' production interaction: normal touch movement, cake touch navigates and greets, dismiss, ordinary movement. '+JSON.stringify(metrics)+'; final position '+JSON.stringify(await position(page)));
});