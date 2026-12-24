const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let html='',saves=0;
const context={document:{getElementById:()=>null},window:{},room:'library',s:{},save:()=>saves++,show:v=>html=v,rooms:{library:{spots:[[225,177,'Disco switch',()=>{}],[160,220,'Dance floor',()=>{}]]}},Math:Object.assign(Object.create(Math),{random:()=>0.8}),URLSearchParams};
vm.createContext(context);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../preview/lyrics-quiz.js'),'utf8'),context);
const q=context.window.LyricsQuiz,spot=context.rooms.library.spots[1];
const answers={'metatarsal':'broke a','bouncer':'dance by','parcel':'passing the','rascal':'her little','banana':'end bit','ipad':'Mark Zuckerberg','dead':'day you','ex':'single fucking','ugh':'Fuck you, yeah'};
function randomRound(roll){let first=true;context.Math.random=()=>{if(first){first=false;return roll}return 0.9};q.start()}
function regular(n,artist,skip=false){const found=new Set();for(let i=0;i<n;i++){assert.match(html,new RegExp('QUESTION '+(i+1)+' / '+n));assert.ok(html.includes(artist));const a=Object.keys(answers).find(k=>html.includes(answers[k]));assert.ok(a&&!found.has(a));found.add(a);if(skip)q.skip();else{q.submit(' '+a.toUpperCase()+'! ');assert.match(html,/Correct!/);q.submit(a)}q.next()}return found}
assert.equal(spot[2],'Get the Lyrics Up');spot[3]();assert.match(html,/One song per round/);assert.doesNotMatch(html,/Lynks|Hyphen|Tool|randomly/i);
randomRound(0.9);assert.equal(regular(5,'Lynks — Silly Boy').size,5);assert.match(html,/500 \/ 500/);assert.equal(context.s.lyricsLynksSoloBest,500);assert.doesNotMatch(html,/hyphenForest/);assert.equal(saves,1);q.next();assert.equal(saves,1);
randomRound(0.6);q.submit('wrong');assert.match(html,/Not quite/);q.next();q.skip();assert.match(html,/Skipped/);q.next();for(let i=0;i<3;i++){q.skip();q.next()}assert.match(html,/0 \/ 500/);
context.room='pub';q.start();assert.match(html,/0 \/ 500/);context.room='library';
randomRound(0.2);assert.deepEqual([...regular(4,'Hyphen — I SAID WHAT I SAID')].sort(),['dead','ex','ipad','ugh']);assert.match(html,/hyphenForest/);assert.match(html,/400 \/ 400/);assert.equal(context.s.lyricsHyphenSoloBest,400);assert.equal(context.s.lyricsLynksSoloBest,500);
randomRound(0.59);regular(4,'Hyphen — I SAID WHAT I SAID',true);assert.match(html,/hyphenForest/);assert.match(html,/0 \/ 400/);
randomRound(0.19);assert.match(html,/RARE BONUS ROUND/);assert.match(html,/Tool — The Grudge/);q.submit('LEEEEEETTT');assert.match(html,/Your lungs are now fucked/);q.next();assert.match(html,/300 \/ 300/);assert.doesNotMatch(html,/hyphenForest/);assert.equal(context.s.lyricsToolSoloBest,300);
context.window.location={search:'?lyricsBonus=grudge'};randomRound(0.9);assert.match(html,/Tool — The Grudge/);q.submit('lettuce');assert.match(html,/Not quite/);q.next();assert.match(html,/0 \/ 300/);
randomRound(0.9);q.skip();q.next();assert.match(html,/0 \/ 300/);context.window.location={search:''};
context.s={lyricsBest:4,lyricsBestPoints:800,lyricsHyphenBest:700};randomRound(0.9);regular(5,'Lynks — Silly Boy',true);assert.match(html,/Personal best: 400/);assert.equal(context.s.lyricsBestPoints,800);assert.equal(context.s.lyricsHyphenBest,700);
let callback,drawn=0,requested=0;const sprite={complete:true,naturalWidth:64,naturalHeight:128};const drawing=new Proxy({drawImage:im=>{assert.equal(im,sprite);drawn++}},{get:(o,k)=>o[k]||(()=>{}),set:(o,k,v)=>(o[k]=v,true)});const canvas={isConnected:true,getContext:()=>drawing};
context.document.getElementById=()=>canvas;context.spriteArt={Bianca:sprite};context.modal={open:true};context.performance={now:()=>0};context.requestAnimationFrame=f=>{callback=f;requested++};
randomRound(0.4);regular(4,'Hyphen — I SAID WHAT I SAID',true);assert.equal(requested,1);callback(500);assert.equal(drawn,1);assert.equal(requested,2);context.modal.open=false;callback(1000);assert.equal(requested,2);
console.log('PASS: anonymous opening, random single-song rounds, standalone rare Tool bonus, scores, old saves, Hyphen-only animated forest cutscene.');