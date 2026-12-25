const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let html='',saves=0,now=new Date('2026-12-25T12:00:00Z');
class Clock extends Date{constructor(...args){super(...(args.length?args:[now.getTime()]))}}
const context={document:{getElementById:()=>null},window:{},room:'library',s:{},save:()=>saves++,show:v=>html=v,rooms:{library:{spots:[[225,177,'Disco switch',()=>{}],[160,220,'Dance floor',()=>{}]]}},Math:Object.assign(Object.create(Math),{random:()=>0.8}),URLSearchParams,Date:Clock,Intl};
vm.createContext(context);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../preview/lyrics-quiz.js'),'utf8'),context);
const q=context.window.LyricsQuiz,spot=context.rooms.library.spots[1];
const answers={'metatarsal':'broke a','bouncer':'dance by','parcel':'passing the','rascal':'her little','banana':'end bit','ipad':'Mark Zuckerberg','dead':'day you','ex':'single fucking','ugh':'Fuck you, yeah'};
function randomRound(roll){const mode=roll<0.2?'tool':roll<0.6?'hyphen':'lynks';context.s.lyricsRotation={day:'2026-12-25',nextRegular:mode==='hyphen'?'hyphen':'lynks',queue:[mode],last:null};context.Math.random=()=>0.9;q.start()}
function regular(n,artist,skip=false){const found=new Set();for(let i=0;i<n;i++){assert.match(html,new RegExp('QUESTION '+(i+1)+' / '+n));assert.ok(html.includes(artist));const a=Object.keys(answers).find(k=>html.includes(answers[k]));assert.ok(a&&!found.has(a));found.add(a);if(skip)q.skip();else{q.submit(' '+a.toUpperCase()+'! ');assert.match(html,/Correct!/);q.submit(a)}q.next()}return found}
assert.equal(spot[2],'Get the Lyrics Up');spot[3]();assert.match(html,/One song per round/);assert.doesNotMatch(html,/Lynks|Hyphen|Tool|randomly/i);
randomRound(0.9);assert.equal(regular(5,'Lynks — Silly Boy').size,5);assert.match(html,/500 \/ 500/);assert.equal(context.s.lyricsLynksSoloBest,500);assert.doesNotMatch(html,/hyphenForest/);assert.equal(saves,2);q.next();assert.equal(saves,2);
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
// The real daily selection uses one bonus and alternating regular songs per batch.
context.document.getElementById=()=>null;context.s={};let seed=1249;
context.Math.random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
const modeFromHtml=()=>html.includes('Tool — The Grudge')?'tool':html.includes('Hyphen — I SAID WHAT I SAID')?'hyphen':html.includes('Lynks — Silly Boy')?'lynks':null;
const modes=[];
for(let i=0;i<50;i++){q.start();modes.push(modeFromHtml());assert.ok(modes[i]);assert.equal(context.s.lyricsRotation.last,modes[i]);if(i)assert.notEqual(modes[i],modes[i-1]);if(i%5===4)assert.equal(modes.slice(i-4,i+1).filter(x=>x==='tool').length,1);}
const regularModes=modes.filter(x=>x!=='tool');for(let i=1;i<regularModes.length;i++)assert.notEqual(regularModes[i],regularModes[i-1]);
// Reload the script into a fresh browser VM with a serialized save. Closing a round doesn't reset the queue.
const snapshot=JSON.parse(JSON.stringify(context.s));const oldLast=snapshot.lyricsRotation.last;
context.s=snapshot;context.window={};context.rooms.library.spots[1]=[160,220,'Dance floor',()=>{}];vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../preview/lyrics-quiz.js'),'utf8'),context);
const replay=context.window.LyricsQuiz;replay.invite();replay.start();assert.notEqual(modeFromHtml(),oldLast);
const before=JSON.stringify(context.s.lyricsRotation);context.window.location={search:'?lyricsBonus=grudge'};replay.start();assert.equal(modeFromHtml(),'tool');assert.equal(JSON.stringify(context.s.lyricsRotation),before);context.window.location={search:''};
// UK midnight is also correct in summer (BST); previous daily save is reset.
now=new Date('2027-07-02T22:59:00Z');replay.start();assert.equal(context.s.lyricsRotation.day,'2027-07-02');now=new Date('2027-07-02T23:00:00Z');replay.start();assert.equal(context.s.lyricsRotation.day,'2027-07-03');assert.equal(context.s.lyricsRotation.queue.length,4);
console.log('PASS: 50 daily starts, no adjacent repeats, alternating regular songs, one rare bonus per five, reload persistence, forced preview isolation and UK midnight reset.');