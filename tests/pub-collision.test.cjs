const {test}=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../preview/interiors-out-of-time.js'),'utf8');
function roomHarness(){
 const calls=[],nodes=new Map(),labels=[];let clock=0;
 const noop=()=>{};
 const element=()=>({classList:{add:noop,remove:noop},style:{},onclick:noop,insertAdjacentElement:noop,textContent:''});
 const C={...element(),width:960,height:694,clientWidth:320,clientHeight:231.3333333333,clientLeft:0,clientTop:0,addEventListener:noop,getBoundingClientRect:()=>({left:0,top:0})};
 const ctx=new Proxy({fillText:(t)=>labels.push(t),createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 class Image{constructor(){this.complete=true;this.naturalWidth=1200;this.naturalHeight=800;}}
 const rooms=Object.fromEntries(['cottage','pub','shop','woodland','record','stairs','printer','library','bus','resort','garden','kitchen'].map(k=>[k,{name:k,spots:[]}]));
 const g={console,Image,document:{createElement:element},window:{},performance:{now:()=>clock},setInterval:noop,setTimeout:noop,$:id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},C,ctx,rooms,room:'pub',rx:160,ry:244,held:{},dir:'right',frame:0,s:{},modal:{open:false},show:m=>{calls.push(['show',m]);g.modal.open=true},toast:m=>calls.push(['toast',m]),meet:i=>calls.push(['meet',i]),Simple:{talk:i=>calls.push(['talk',i])},Hollow:{done:()=>false},humanSprite:noop,cat:noop,draw:noop,save:noop,enterRoom:noop,leaveRoom:()=>{g.room=null},closeModal:()=>g.modal.open=false,V:[],nodes:[],dest:[],artRoute:[],artAction:null,roomAction:null,target:null};
 vm.createContext(g);vm.runInContext(src.replace('window.Interior={','window.pubTest={valid,plan,interiorInput,configs,getPath:()=>path.slice(),getAction:()=>action};window.Interior={'),g);
 const t=g.window.pubTest;
 function reset(x=160,y=244){g.room='pub';g.modal.open=false;g.rx=x;g.ry=y;g.held={};calls.length=0;labels.length=0; t.plan(x,y,null);advance();}
 function advance(){for(let i=0;i<1000&&t.getPath().length;i++){clock+=40;g.draw();assert.ok(g.room!=='pub'||t.valid(g.rx,g.ry),`invalid foot position ${g.rx},${g.ry}`);}assert.equal(t.getPath().length,0,'path finished')}
 function tap(x,y){t.interiorInput({type:'pointerup',clientX:x,clientY:y*213.3333333333/270});advance();}
 function route(x,y){t.plan(x,y,null);assert.ok(t.getPath().length,'path exists');advance();assert.ok(Math.hypot(g.rx-x,g.ry-y)<=5,`reached ${g.rx},${g.ry} instead of ${x},${y}`);}
 return {g,t,calls,labels,reset,route,tap,advance,tick:()=>{clock+=40;g.draw()}};
}
test('entry to Shaz, disco and board-game hotspot; each route reversible',()=>{
 const h=roomHarness();
 for(const from of [[160,244],[120,151],[124,212],[285,178]]){
  for(const to of [[160,244],[120,151],[124,212],[285,178]]){
   h.reset(...from);h.route(...to);
  }
 }
});
test('furniture footprints are blocked, rugs and walking lanes are not',()=>{
 const {t}=roomHarness();
 for(const p of [[35,135],[114,128],[28,204],[66,206],[100,191],[208,157],[256,128],[292,152],[161,220],[267,222]])assert.equal(t.valid(...p),false,`blocked ${p}`);
 for(const p of [[160,244],[120,151],[124,212],[285,178],[208,193],[160,180],[80,182]])assert.equal(t.valid(...p),true,`walkable ${p}`);
});
test('tap Shaz, tap board-game hotspot and coffee table, tap disco sign and return',()=>{
 let h=roomHarness();h.reset();h.tap(120,110);assert.deepEqual(h.calls.at(-1),['talk',0]);
 h.reset();h.tap(124,212);assert.match(h.calls.at(-1)[1],/Board games/);
 h.reset();h.tap(66,185);assert.match(h.calls.at(-1)[1],/Board games/);
 h.reset();h.tap(290,148);assert.equal(h.g.room,'library');h.g.leaveRoom();assert.equal(h.g.room,'pub');assert.ok(h.t.valid(h.g.rx,h.g.ry));
});
test('Board games does not render as a floating label but its action still exists',()=>{
 const h=roomHarness();h.reset(124,212);h.tick();assert.ok(!h.labels.includes('Board games'));assert.equal(h.t.configs.pub.spots[1][2],'Board games');h.t.configs.pub.spots[1][3]();assert.match(h.calls.at(-1)[1],/Board games/);
});
test('directional movement stops at furniture',()=>{
 const h=roomHarness();h.reset(160,244);h.g.held.up=true;for(let i=0;i<100;i++){h.tick();assert.ok(h.t.valid(h.g.rx,h.g.ry))}assert.ok(h.g.ry>238,'front table blocks movement');
});
