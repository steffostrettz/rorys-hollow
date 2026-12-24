// Run through Playwright CI, or locally: WAVE_POOP_NODE_TEST=1 node --test tests/wave-poop.spec.js
const {test}=process.env.WAVE_POOP_NODE_TEST==='1'?require('node:test'):require('@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const script=html.match(/<script src="(preview\/simple-[^"?]+\.js)(?:\?[^"]*)?"><\/script>/)[1];
const source=fs.readFileSync(path.join(root,script),'utf8');
const wave=source.slice(source.indexOf('function waveGame()'),source.indexOf('const recipes='));

// Run the real live mini-game loop using a controllable clock, pointer and canvas.
// Read the bonus sprite position and score from canvas painting, not hidden game state.
function game(random){
 let next,now=0,ended=false,frame;
 const cv={width:320,height:350,isConnected:true,parentElement:{style:{}},
  getBoundingClientRect:()=>({left:0,top:0,width:320,height:350}),
  setPointerCapture(){},hasPointerCapture:()=>true};
 const g=new Proxy({fillStyle:'',
  fillRect(x,y){if(this.fillStyle==='#c18a55')frame.poop={x:x+2,y:y+3}},
  fillText(t){if(t.startsWith('SCORE '))frame.score=Number(t.slice(6));if(t.startsWith('WAVE '))frame.level=Number(t.slice(5));if(t==='RARE POOP! +1,000')frame.bonus=true}
 },{get:(o,k)=>k in o?o[k]:()=>{}});
 cv.getContext=()=>g;
 const screen={querySelector:()=>({})};
 const math=Object.create(Math);math.random=random;
 const sandbox={room:'resort',Math:math,performance:{now:()=>now},Image:class{},
  document:{createElement:()=>screen,body:{appendChild(){}},getElementById:()=>cv},
  stopArcade(){},closeModal(){},finishGame(){ended=true},
  requestAnimationFrame(fn){next=fn;return 1},gameFrame:0};
 vm.createContext(sandbox);
 vm.runInContext(wave+';waveGame()',sandbox);
 function aim(x,y){cv.onpointerdown({clientX:x,clientY:y,pointerId:1})}
 function step(){assert.ok(!ended,'player must survive the test');now+=50;frame={time:now,poop:null,bonus:false};next(now);return frame}
 return {aim,step};
}

test('one poop appearance in each complete wave, even when it is missed',()=>{
 for(const [random,safeX] of [[()=>0,250],[()=>.999,70]]){
  const g=game(random),appearances={};let previous=false;
  g.aim(safeX,275);
  for(let i=0;i<1205;i++){
   const f=g.step(),visible=!!f.poop;
   if(visible&&!previous)appearances[f.level]=(appearances[f.level]||0)+1;
   previous=visible;
   assert.equal(f.bonus,false,'missing the poop must never award the bonus');
   assert.equal(f.score,0,'missing bonuses must not change an otherwise empty score');
  }
  assert.deepEqual(appearances,{1:1,2:1,3:1,4:1});
 }
});

test('collecting awards exactly 1,000 once and later waves get a fresh opportunity',()=>{
 const g=game(()=>.6),appearances={},rewards={};
 g.aim(70,275);
 let previous=false,previousScore=0,holdUntil=0;
 for(let i=0;i<880;i++){
  const f=g.step(),visible=!!f.poop;
  if(visible&&!previous)appearances[f.level]=(appearances[f.level]||0)+1;
  const delta=f.score-previousScore;
  if(delta>=1000){
   assert.equal(delta,1000,'a poop pickup must award exactly 1,000 points');
   assert.equal(f.bonus,true,'pickup should display the bonus');
   rewards[f.level]=(rewards[f.level]||0)+1;
   holdUntil=f.time+500; // Keep chasing/holding the same spot after pickup.
  }
  if(visible)g.aim(f.poop.x,f.poop.y+5);
  else if(f.time>holdUntil)g.aim(70,275);
  previous=visible;previousScore=f.score;
 }
 assert.deepEqual(appearances,{1:1,2:1,3:1});
 assert.deepEqual(rewards,{1:1,2:1,3:1});
});

