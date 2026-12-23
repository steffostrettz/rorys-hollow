const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../birthday.js'),'utf8');
function harness({now='2026-12-22T12:00:00Z',preview=false,query='',roryMode=false}={}){
 const calls=[],draws=[],actors=[],button={onclick:()=>calls.push('old-interact')};
 const ctx=new Proxy({}, {get:(o,k)=>o[k]??((...args)=>{if(k==='fillRect')draws.push({colour:o.fillStyle,args});if(k==='translate'||k==='rotate')draws.push({transform:k,args});if(k==='drawImage')calls.push('Rory');if(k==='fillText')calls.push(args[0]);})});
 class Image{constructor(){this.complete=true;this.naturalWidth=32;this.naturalHeight=56;}}
 const D=class extends Date{static now(){return Date.parse(now)}};
 const box={Date:D,Image,document:{currentScript:{dataset:{birthdayPreview:String(preview)}}},location:{search:query},URLSearchParams,ctx,artFrame:10,
  actorShadow:()=>{},humanSprite:(n,x,y,h,moving)=>{calls.push(n);actors.push({n,x,y,h,moving});return true},residentSprite:n=>{calls.push(n);return true},person:()=>calls.push('Bianca'),
  readySprite:()=>null,s:{roryMode,started:true},ax:358,ay:275,room:null,modal:{open:false},C:{onclick:()=>calls.push('old-click'),getBoundingClientRect:()=>({left:0,top:0,width:320,height:288})},camX:0,camY:0,zoom:1,overview:false,closeModal:()=>{box.modal.open=false;calls.push('closed');},routeArt:(x,y,fn)=>{box.ax=x;box.ay=y;fn();},$:()=>button,window:{},show:html=>calls.push(html)};
 vm.createContext(box);vm.runInContext(source,box);
 return {event:box.window.Birthday,box,calls,draws,actors,button,setTime:t=>{now=t}};
}
test('birthday lasts exactly 24 hours in UK winter time, only in 2026',()=>{
 const h=harness();
 for(const [time,expected] of [['2026-12-28T23:59:59.999Z',false],['2026-12-29T00:00:00.000Z',true],['2026-12-29T23:59:59.999Z',true],['2026-12-30T00:00:00.000Z',false],['2027-12-29T12:00:00.000Z',false]]){
  h.setTime(time);assert.equal(h.event.active(),expected);
 }
});
test('force-party link only affects the review preview',()=>{
 assert.equal(harness({query:'?birthday=1'}).event.active(),false);
 assert.equal(harness({preview:true,query:'?birthday=1'}).event.active(),true);
 assert.equal(harness({preview:true}).event.active(),false);
});
test('all six guests, Bianca, and exactly one Rory render in both player modes',()=>{
 for(const roryMode of [false,true]){
  const h=harness({preview:true,query:'?birthday=1',roryMode});
  h.event.drawScene();
  for(const name of ['Fish','Shaz','Sarah','Steph','Dr-Nick','Science Melon','Bianca','Rory'])assert.equal(h.calls.filter(x=>x===name).length,1,name);
  assert.ok(h.calls.includes('HAPPY BIRTHDAY BIANCA!'));
 }
});
test('party interaction is active in the town square only',()=>{
 const h=harness();
 h.button.onclick();assert.deepEqual(h.calls,['old-interact']);
 h.setTime('2026-12-29T12:00:00Z');
 h.button.onclick();assert.match(h.calls[1],/Happy birthday, Bianca!/);
 h.box.room='cottage';h.button.onclick();assert.equal(h.calls[2],'old-interact');
});

test('each party guest says exactly Happy birthday! together and individually',()=>{
 const h=harness({now:'2026-12-29T12:00:00Z'});
 h.button.onclick();
 const html=h.calls.at(-1);
 const guests=['Fish','Shaz','Sarah','Steph','Dr Nick','Science Melon','Rory'];
 for(const name of guests)assert.ok(html.includes('<b>'+name+':</b> Happy birthday!</p>'),name);
 const spots=[[322,248],[306,276],[322,293],[394,294],[410,274],[394,251],[384,269]];
 for(let i=0;i<guests.length;i++){
  h.box.C.onclick({clientX:spots[i][0],clientY:spots[i][1]});
  const individual=h.calls.at(-1);
  assert.ok(individual.includes('<b>'+guests[i]+':</b> Happy birthday!</p>'),guests[i]);
  for(const other of guests.filter(n=>n!==guests[i]))assert.ok(!individual.includes('<b>'+other+':</b>'),other);
 }
 h.box.C.onclick({clientX:358,clientY:210});
 for(const name of guests)assert.ok(h.calls.at(-1).includes('<b>'+name+':</b> Happy birthday!</p>'),name);
 h.setTime('2026-12-30T00:00:00Z');h.box.C.onclick({clientX:322,clientY:248});
 assert.equal(h.calls.at(-1),'old-click');
});

test('cake renders six rainbow bands and independently animated sparkles',()=>{
 const h=harness({now:'2026-12-29T12:00:00Z'});
 h.event.drawScene();
 const rainbows=['#ed6f89','#f3a15e','#f8d86c','#83d49a','#73c8e5','#b59ae9'];
 for(const colour of rainbows)assert.ok(h.draws.some(d=>d.colour===colour&&d.args[0]===337&&d.args[2]===42&&d.args[3]===2),colour);
 const sparkles=()=>h.draws.filter(d=>d.colour==='#fffdf5').map(d=>d.args);
 const first=sparkles();assert.ok(first.length>0);
 h.draws.length=0;h.box.artFrame+=37;h.event.drawScene();
 assert.ok(sparkles().length>0);assert.notDeepEqual(sparkles(),first);
 h.box.C.onclick({clientX:358,clientY:291});assert.ok(h.calls.at(-1).includes('Lynks · Silly Boy'));
});

test('cake opens a Lynks performance with original YouTube player, user-supplied lyrics, animated sprite and cleanup',()=>{
 const h=harness({now:'2026-12-29T12:00:00Z'});
 h.box.C.onclick({clientX:358,clientY:291});const html=h.calls.at(-1);
 assert.ok(html.includes('Lynks · Silly Boy'));
 assert.ok(html.includes('id="lynksStage"'));
 assert.ok(html.includes('youtube-nocookie.com/embed/qOCIDSYen1E'));
 assert.ok(html.includes("She's got a sense of humour, yours is just shit"));
 assert.ok(html.includes("Nobody cares that you've watched pulp fiction"));
 assert.ok(html.includes('id="lynksLyrics"'));
 const scrollPanel=html.slice(html.indexOf('id="lynksLyrics"'));
 assert.ok(scrollPanel.includes('overflow-y:auto'));
 assert.ok(scrollPanel.includes('position:absolute;inset:0'));
 assert.ok(scrollPanel.includes('tabindex="0"'));
 assert.ok(scrollPanel.includes('Poor, little, straight boy started a fight and broke a metatarsal'));
 assert.ok(scrollPanel.includes('<strong>[Verse 2]</strong>'));
 assert.ok(scrollPanel.includes('<strong>[Bridge]</strong>'));
 assert.equal((scrollPanel.match(/<strong>\[Chorus\]<\/strong>/g)||[]).length,3);
 assert.ok(scrollPanel.includes('You silly boy, you silly, little boy</p>'));
 h.draws.length=0;h.event.drawScene();const initial=h.draws.filter(d=>d.transform).map(d=>d.args);
 assert.ok(h.draws.some(d=>d.colour==='#74df48'),'Lynks pixel sprite drawn during show');
 assert.ok(initial.some(a=>a[0]===358&&a[1]===329),'performer begins inside cake');
 h.box.artFrame+=80;h.draws.length=0;h.event.drawScene();
 assert.notDeepEqual(h.draws.filter(d=>d.transform).map(d=>d.args),initial);
 h.event.endShow();assert.equal(h.calls.at(-1),'closed');h.draws.length=0;h.event.drawScene();
 assert.ok(!h.draws.some(d=>d.colour==='#74df48'),'Lynks removed when performance ends');
 h.button.onclick();assert.ok(h.calls.at(-1).includes('<b>Fish:</b> Happy birthday!</p>'));
 h.setTime('2026-12-30T00:00:00Z');h.box.C.onclick({clientX:358,clientY:291});assert.equal(h.calls.at(-1),'old-click');
});
test('cake tapped on map overview routes before starting performance',()=>{
 const h=harness({now:'2026-12-29T12:00:00Z'});h.box.overview=true;h.box.ax=160;h.box.ay=179;
 h.box.C.onclick({clientX:358,clientY:291});assert.equal(h.box.ax,358);assert.equal(h.box.ay,275);assert.ok(h.calls.at(-1).includes('Lynks · Silly Boy'));
});

test('every existing party sprite dances during the Lynks cutscene, with visual-only movement and cleanup',()=>{
 for(const roryMode of [false,true]){
  const h=harness({now:'2026-12-29T12:00:00Z',roryMode});
  h.box.C.onclick({clientX:358,clientY:291});
  const start=[h.box.ax,h.box.ay];
  h.calls.length=0;h.actors.length=0;h.draws.length=0;h.event.drawScene();
  for(const n of ['Fish','Shaz','Sarah','Steph','Dr-Nick','Bianca'])assert.ok(h.actors.some(a=>a.n===n&&a.moving),n);
  for(const n of ['Fish','Shaz','Sarah','Steph','Dr-Nick','Bianca','Science Melon','Rory'])assert.equal(h.calls.filter(v=>v===n).length,1,n);
  const pivots=[[322,266],[306,291],[322,309],[394,309],[410,291],[394,266],[339,278],roryMode?[358,275]:[384,281]];
  for(const [x,y] of pivots)assert.ok(h.draws.some(d=>d.transform==='translate'&&d.args[0]===-x&&d.args[1]===-y),'Dance transform at '+x+','+y);
  const first=h.draws.filter(d=>d.transform==='rotate').map(d=>d.args);
  h.box.artFrame+=21;h.draws.length=0;h.event.drawScene();
  assert.notDeepEqual(h.draws.filter(d=>d.transform==='rotate').map(d=>d.args),first);
  assert.deepEqual([h.box.ax,h.box.ay],start);
  h.event.endShow();h.draws.length=0;h.actors.length=0;h.event.drawScene();
  assert.ok(!h.draws.some(d=>d.transform==='rotate'),'No dance rotations after performance');
  assert.ok(h.actors.every(a=>!a.moving),'Ordinary guest pose restored');
  assert.deepEqual([h.box.ax,h.box.ay],start);
 }
});
