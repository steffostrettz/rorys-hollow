// Source Jam: https://jam.dev/c/12e3fd05-8d66-4849-b08f-c52bcd0f4de6?s=mcp
const {test,expect}=require('@playwright/test');
const path=require('node:path');
const version=process.env.RESORT_PREVIEW || 'v1305-jam';
test.beforeEach(async({page})=>{
  // Make the historical preview's original remote artwork deterministic too.
  await page.route('**/Science%20melon%20resort%20.PNG',route=>route.fulfill({path:path.join(__dirname,'../Science melon resort .PNG'),contentType:'image/png'}));
  await page.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype,drawImage=proto.drawImage,fillText=proto.fillText;
    window.resortFrame={draws:[],labels:[]};
    proto.drawImage=function(im,...args){
      if(this.canvas.id==='world' && im.src?.includes('Science%20melon%20resort%20.PNG')){
        if(args.length===4&&args[2]===320&&args[3]===270)window.resortFrame={draws:[],labels:[],backgroundSeen:true};
        if(args.length===8){
          const m=this.getTransform(),scale=this.canvas.width/320;
          window.resortFrame.draws.push({width:Math.abs(args[6]*m.a/scale),x:m.e/scale});
        }
      }
      if(this.canvas.id==='world' && im.src?.includes('resort-lounger-clean-jam-1305.png'))window.resortFrame.cleanPatch=true;
      return drawImage.call(this,im,...args);
    };
    proto.fillText=function(text,...args){
      if(this.canvas.id==='world'&&['Cocktail bar','Relax with Rory'].includes(text))window.resortFrame.labels.push(text);
      return fillText.call(this,text,...args);
    };
  });
  await page.goto('/preview/'+version+'.html');
  await page.getByRole('button',{name:'Enter the hollow'}).click();
  // Seed only the unlock flag; enter the actual resort renderer and UI.
  await page.evaluate(()=>{enterRoom('bus');s.busQuest=6;enterRoom('resort');closeModal();rx=166;ry=212;});
  await expect(page.getByText('Science Melon’s ★★★★★ Resort',{exact:true})).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.resortFrame.backgroundSeen===true)).toBe(true);
});
test('Rory is drawn once, at a smaller fixed scale on the lounger',async({page},info)=>{
  const frame=()=>page.evaluate(()=>window.resortFrame);
  await expect.poll(async()=> (await frame()).cleanPatch===true).toBe(true);
  await expect.poll(async()=> (await frame()).draws.length).toBe(1);
  await expect.poll(async()=> (await frame()).draws[0]?.width).toBeCloseTo(25,1);
  await expect.poll(async()=> (await frame()).draws[0]?.x).toBeCloseTo(212.5,1);
  await page.evaluate(()=>{rx=180;ry=222;});
  await expect.poll(async()=> (await frame()).draws.length).toBe(1);
  await expect.poll(async()=> (await frame()).draws[0]?.x).toBeCloseTo(212.5,1);
  await page.screenshot({path:info.outputPath('resort.png')});
});
test('nearby cocktail and Rory actions do not overlap and remain usable',async({page})=>{
  await expect.poll(()=>page.evaluate(()=>window.resortFrame.labels)).toEqual([]);
  await expect(page.getByRole('button',{name:'Interact: Cocktail bar',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Interact: Cocktail bar',exact:true}).click();
  await expect(page.getByRole('heading',{name:'COCKTAIL BAR CHAOS'})).toBeVisible();
  await page.getByRole('button',{name:'NOT NOW'}).click();
  await page.evaluate(()=>{rx=180;ry=214;});
  await expect(page.getByRole('button',{name:'Interact: Relax with Rory',exact:true})).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>window.resortFrame.labels)).toEqual([]);
  await page.getByRole('button',{name:'Interact: Relax with Rory',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Rory’s VIP lounger'})).toBeVisible();
});
