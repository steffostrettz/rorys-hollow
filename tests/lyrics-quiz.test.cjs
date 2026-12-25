const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let html='',saves=0,now=new Date('2026-12-25T12:00:00Z');
class Clock extends Date{constructor(...args){super(...(args.length?args:[now.getTime()]))}}
const context={document:{getElementById:()=>null},window:{},room:'library',s:{},save:()=>saves++,show:v=>html=v,rooms:{library:{spots:[[225,177,'Disco switch',()=>{}],[160,220,'Dance floor',()=>{}]]}},Math:Object.assign(Object.create(Math),{random:()=>0.8}),URLSearchParams,Date:Clock,Intl};
vm.createContext(context);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../preview/lyrics-quiz.js'),'utf8'),context);
const q=context.window.LyricsQuiz,spot=context.rooms.library.spots[1];
const answers={'metatarsal':'broke a','bouncer':'dance by','parcel':'passing the','rascal':'her little','banana':'end bit','ipad':'Mark Zuckerberg','dead':'day you','ex':'single fucking','ugh':'Fuck you, yeah'};
function forceRound(mode){context.s.lyricsRotation={version:2,day:'2026-12-25',regularCatalog:['lynks','hyphen','sleepToken','electricCallboy','arcaneRoots','nickelback','systemOfADown','architects','einsturzendeNeubauten'],regularQueue:mode==='tool'?[]:[mode],position:1,bonusAt:mode==='tool'?1:4,last:null,lastRegular:null};context.Math.random=()=>0.9;q.start()}
function randomRound(roll){forceRound(roll<0.2?'tool':roll<0.6?'hyphen':'lynks')}
function regular(n,artist,skip=false){const found=new Set();for(let i=0;i<n;i++){assert.match(html,new RegExp('QUESTION '+(i+1)+' / '+n));assert.ok(html.includes(artist));const a=Object.keys(answers).find(k=>html.includes(answers[k]));assert.ok(a&&!found.has(a));found.add(a);if(skip)q.skip();else{q.submit(' '+a.toUpperCase()+'! ');assert.match(html,/Correct!/);q.submit(a)}q.next()}return found}
assert.equal(spot[2],'Get the Lyrics Up');spot[3]();assert.match(html,/One song per round/);assert.match(html,/View High Scores/);q.highScores();assert.match(html,/No scores yet/);assert.equal(saves,0);q.highScores('songs');assert.match(html,/0 \/ 10 songs perfected/);assert.equal((html.match(/Not played yet/g)||[]).length,10);q.invite();assert.doesNotMatch(html,/Lynks|Hyphen|Tool|randomly/i);
randomRound(0.9);assert.equal(regular(5,'Lynks — Silly Boy').size,5);assert.match(html,/500 \/ 500/);assert.equal(context.s.lyricsLynksSoloBest,500);assert.doesNotMatch(html,/hyphenForest/);assert.equal(saves,2);assert.equal(context.s.lyricsScoreCard.entries.length,1);assert.match(html,/100% complete/);q.next();assert.equal(saves,2);assert.equal(context.s.lyricsScoreCard.entries.length,1);q.highScores();assert.match(html,/#1<\/strong> Lynks — Silly Boy/);assert.match(html,/1 \/ 10 songs perfected/);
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
// All seven added songs use their supplied lines verbatim around one missing word.
const extra=[{"mode":"sleepToken","artist":"Sleep Token — The Offering","key":"lyricsSleepTokenSoloBest","questions":[["And you are a ____, entwined with all","garden"],["You are the silence on sacred ____","shores"],["You've got diamonds for ____, my love","teeth"],["So take a ____ of","bite"],["I want to turn the ____ once again, oh","page"]]},{"mode":"electricCallboy","artist":"Electric Callboy — Operator Elevator","key":"lyricsElectricCallboySoloBest","questions":[["I wanna show you my ____","world"],["Where the ____ goes up and down","beat"],["Let me open the ____","door"],["Down, ____","down"]]},{"mode":"arcaneRoots","artist":"Arcane Roots — You Are","key":"lyricsArcaneRootsSoloBest","questions":[["So let's build a ____ though I don't know how","house"],["Let's make it some ____","place"],["That we'll call ____","home"]]},{"mode":"nickelback","artist":"Nickelback — Rockstar","key":"lyricsNickelbackSoloBest","questions":[["I wanna be great like Elvis without the ____","tassels"],["Hire eight bodyguards that love to beat up ____","assholes"],["Sign a couple autographs, so I can eat my meals for ____","free"],["(I'll have the ____, ha, ha)","quesadilla"]]},{"mode":"systemOfADown","artist":"System of a Down — Radio/Video","key":"lyricsSystemOfADownSoloBest","questions":[["They take me ____ from","away"],["The strangest ____","places"],["Sweet Danny and ____","Lisa"]]},{"mode":"architects","artist":"Architects — Black Lungs","key":"lyricsArchitectsSoloBest","questions":[["You wanna make your Hell a ____?","reality"],["Black lungs for the young if they dare to ____","breathe"],["Sure sounds like ____ to me","heaven"],["You've gotta cut the roots to kill the ____","weeds"],["No place to go if we don't ____","believe"],["Good Lord, it's enough to plague a ____","saint"]]},{"mode":"einsturzendeNeubauten","artist":"Einstürzende Neubauten — Silence is Sexy","key":"lyricsEinsturzendeNeubautenSoloBest","questions":[["____ is sexy","Silence"],["So ____","sexy"],["Silence is ____ sexy at all","not"]]}];
for(const song of extra){
 forceRound(song.mode);const seen=new Set();
 for(let i=0;i<song.questions.length;i++){
   assert.match(html,new RegExp('QUESTION '+(i+1)+' / '+song.questions.length));assert.ok(html.includes(song.artist));
   const entry=song.questions.find(([lyric])=>html.includes(lyric));assert.ok(entry&&!seen.has(entry[0]));seen.add(entry[0]);
   q.submit(' '+entry[1].toUpperCase()+'! ');assert.match(html,/Correct!/);q.next();
 }
 assert.ok(html.includes((song.questions.length*100)+' / '+(song.questions.length*100)));
 assert.equal(context.s[song.key],song.questions.length*100);assert.doesNotMatch(html,/hyphenForest/);
}
// The real daily selection covers all nine regular songs before repeating; Tool is one per five starts.
context.document.getElementById=()=>null;context.s={};let seed=1249;
context.Math.random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
const songs={'Tool — The Grudge':'tool','Hyphen — I SAID WHAT I SAID':'hyphen','Lynks — Silly Boy':'lynks',...Object.fromEntries(extra.map(s=>[s.artist,s.mode]))};
const modeFromHtml=()=>Object.keys(songs).find(a=>html.includes(a))?songs[Object.keys(songs).find(a=>html.includes(a))]:null;
const modes=[];
for(let i=0;i<100;i++){q.start();modes.push(modeFromHtml());assert.ok(modes[i]);assert.equal(context.s.lyricsRotation.last,modes[i]);if(i)assert.notEqual(modes[i],modes[i-1]);if(i%5===4)assert.equal(modes.slice(i-4,i+1).filter(x=>x==='tool').length,1);}
const regularModes=modes.filter(x=>x!=='tool');for(let i=1;i<regularModes.length;i++)assert.notEqual(regularModes[i],regularModes[i-1]);
for(let i=0;i+9<=regularModes.length;i+=9)assert.equal(new Set(regularModes.slice(i,i+9)).size,9);
const snapshot=JSON.parse(JSON.stringify(context.s));const oldLast=snapshot.lyricsRotation.last;
context.s=snapshot;context.window={};context.rooms.library.spots[1]=[160,220,'Dance floor',()=>{}];vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../preview/lyrics-quiz.js'),'utf8'),context);
const replay=context.window.LyricsQuiz;replay.invite();replay.start();assert.notEqual(modeFromHtml(),oldLast);
const before=JSON.stringify(context.s.lyricsRotation);context.window.location={search:'?lyricsBonus=grudge'};replay.start();assert.equal(modeFromHtml(),'tool');assert.equal(JSON.stringify(context.s.lyricsRotation),before);context.window.location={search:''};
// Migrate the old daily rotation without repeating its last song or granting an extra bonus.
context.s.lyricsRotation={day:'2026-12-25',nextRegular:'lynks',queue:['lynks','hyphen','tool'],last:'hyphen'};replay.start();assert.notEqual(modeFromHtml(),'hyphen');assert.equal(context.s.lyricsRotation.version,2);assert.equal(context.s.lyricsRotation.position,3);
context.s.lyricsRotation={day:'2026-12-25',nextRegular:'lynks',queue:[],last:'tool'};replay.start();assert.notEqual(modeFromHtml(),'tool');
// UK midnight in the summer is 23:00 UTC.
now=new Date('2027-07-02T22:59:00Z');replay.start();assert.equal(context.s.lyricsRotation.day,'2027-07-02');now=new Date('2027-07-02T23:00:00Z');replay.start();assert.equal(context.s.lyricsRotation.day,'2027-07-03');assert.equal(context.s.lyricsRotation.position,1);
console.log('PASS: all seven new song rounds and scoring; 100 starts without immediate repeats; all nine regular songs cycle before repeat; rare bonus frequency, old save migration, reload and UK midnight.');
// Mid-day catalogue update keeps the old queue and inserts both unplayed new tracks before any replay.
now=new Date('2026-12-25T12:00:00Z');context.s.lyricsRotation={version:2,day:'2026-12-25',regularQueue:['arcaneRoots','nickelback'],position:2,bonusAt:4,last:'hyphen',lastRegular:'hyphen'};
const remaining=new Set();for(let i=0;i<5;i++){replay.start();const mode=modeFromHtml();if(mode!=='tool')remaining.add(mode)}
assert.deepEqual([...remaining].sort(),['arcaneRoots','architects','einsturzendeNeubauten','nickelback']);assert.equal(context.s.lyricsRotation.regularCatalog.length,9);
console.log('PASS: updated catalogue inserts both new songs into an existing daily sequence without discarding unplayed songs.');
 // Scorecard preserves all old bests, tracks completed rounds once, and does not advance rotation.
 now=new Date('2026-12-25T12:00:00Z');
 context.s={lyricsBest:4,lyricsHyphenSoloBest:400,lyricsArchitectsSoloBest:600};
 replay.invite();const initial=JSON.stringify(context.s);
 replay.highScores();assert.match(html,/#1<\/strong> Architects — Black Lungs/);
 assert.match(html,/2 \/ 10 songs perfected/);assert.match(html,/400 \/ 500/);
 assert.equal(JSON.stringify(context.s),initial);
 replay.highScores('songs');assert.equal((html.match(/100% complete/g)||[]).length,2);assert.equal((html.match(/Not played yet/g)||[]).length,7);
 // A zero-point completed song is distinguished from an unplayed one.
 function scoreRound(mode,correctCount){
   context.s.lyricsRotation={version:2,day:'2026-12-25',regularCatalog:['lynks','hyphen',...extra.map(s=>s.mode)],regularQueue:mode==='tool'?[]:[mode],position:1,bonusAt:mode==='tool'?1:4,last:null,lastRegular:null};
   context.Math.random=()=>0.9;replay.start();
   const song=extra.find(v=>v.mode===mode),count=mode==='tool'?1:mode==='lynks'?5:mode==='hyphen'?4:song.questions.length;
   for(let i=0;i<count;i++){
     if(i<correctCount){
       const ans=mode==='tool'?'LET':song?song.questions.find(([line])=>html.includes(line))[1]:Object.keys(answers).find(k=>html.includes(answers[k]));
       replay.submit(ans);
     }else replay.skip();
     replay.next();
   }
 }
 scoreRound('arcaneRoots',0);assert.equal(context.s.lyricsScoreCard.entries.length,4);
 replay.highScores('songs');assert.match(html,/Arcane Roots — You Are<\/strong><br><small[^>]*>0% correct/);
 assert.equal((html.match(/Not played yet/g)||[]).length,6);
 for(let i=0;i<12;i++)scoreRound('sleepToken',i%6);
 assert.equal(context.s.lyricsScoreCard.entries.length,10);
 assert.equal(context.s.lyricsSleepTokenSoloBest,500);
 assert.equal(context.s.lyricsScoreCard.entries[0].score,600);
 assert.ok(context.s.lyricsScoreCard.entries.every((e,i,a)=>!i||a[i-1].score>=e.score));
 const persisted=JSON.stringify(context.s);replay.next();assert.equal(JSON.stringify(context.s),persisted);
 replay.highScores();assert.equal((html.match(/#[0-9]+<\/strong>/g)||[]).length,10);assert.equal(JSON.stringify(context.s),persisted);
 replay.highScores('songs');assert.match(html,/3 \/ 10 songs perfected/);assert.equal(JSON.stringify(context.s),persisted);
 // Reload: persistent scorecard and song bests render, outside the disco scorecard cannot open.
 context.s=JSON.parse(persisted);context.window={};vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../preview/lyrics-quiz.js'),'utf8'),context);
 const afterReload=context.window.LyricsQuiz;afterReload.invite();afterReload.highScores();assert.match(html,/#1<\/strong> Architects — Black Lungs/);assert.equal((html.match(/#[0-9]+<\/strong>/g)||[]).length,10);
 afterReload.highScores('songs');assert.match(html,/3 \/ 10 songs perfected/);assert.match(html,/Arcane Roots — You Are<\/strong><br><small[^>]*>0% correct/);
 context.room='pub';const rendered=html;afterReload.highScores();assert.equal(html,rendered);
 console.log('PASS: scorecard entry points, historical personal bests, top ten ranking and cap, perfect songs, zero-score tracking, reload, rotation unchanged and room gating.');
