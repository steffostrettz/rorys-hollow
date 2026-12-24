const assert=require('node:assert/strict'),vm=require('node:vm');
const fs=require('node:fs');let html='',saves=0;
const context={window:{},room:'library',s:{},save:()=>saves++,show:v=>html=v,rooms:{library:{spots:[[225,177,'Disco switch',()=>{}],[160,220,'Dance floor',()=>{}]]}},Math:Object.assign(Object.create(Math),{random:()=>0.5}),URLSearchParams};
vm.createContext(context);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../preview/lyrics-quiz.js'),'utf8'),context);
const q=context.window.LyricsQuiz, spot=context.rooms.library.spots[1];
assert.equal(spot[2],'Get the Lyrics Up');spot[3]();assert.match(html,/Starter round/);q.start();
const answers={'metatarsal':'broke a','bouncer':'dance by','parcel':'passing the','rascal':'her little','banana':'end bit'};
const seen=new Set();
for(let i=0;i<5;i++){assert.match(html,new RegExp('QUESTION '+(i+1)+' / 5'));const a=Object.keys(answers).find(k=>html.includes(answers[k]));assert.ok(a);seen.add(a);q.submit(' '+a.toUpperCase()+'! ');assert.match(html,/Correct!/);q.submit(a);q.next()}
assert.equal(seen.size,5);assert.match(html,/500 \/ 500/);assert.equal(context.s.lyricsBestPoints,500);assert.equal(saves,1);q.next();assert.equal(saves,1);
q.start();q.submit('wrong');assert.match(html,/Not quite/);q.next();q.skip();assert.match(html,/Skipped/);q.next();for(let i=0;i<3;i++){q.skip();q.next()}assert.match(html,/0 \/ 500/);assert.equal(context.s.lyricsBestPoints,500);context.room='pub';q.start();assert.match(html,/0 \/ 500/);console.log('PASS: invitation, shuffled non-repeating questions, normalized answers, double submission guard, skip, wrong answer, best score, replay, room guard.');
// Random and forced bonus rounds; keep the old personal-best field compatible.
context.room='library';context.s={lyricsBest:4};spot[3]();assert.match(html,/Best score: 400/);
context.Math.random=()=>0.1;q.start();
for(let i=0;i<5;i++){q.skip();q.next()}
assert.match(html,/RARE BONUS QUESTION/);assert.match(html,/Tool — The Grudge/);
q.submit(' LEEEEEEEEETTTTT!!! ');assert.match(html,/Correct! \+300 points/);assert.match(html,/Your lungs are now fucked/);
q.submit('let');q.next();assert.match(html,/300 \/ 800/);assert.equal(context.s.lyricsBest,4);
context.Math.random=()=>0.5;context.window.location={search:'?lyricsBonus=grudge'};q.start();
for(let i=0;i<5;i++){const a=Object.keys(answers).find(k=>html.includes(answers[k]));q.submit(a);q.next()}
q.submit('LET');q.next();assert.match(html,/800 \/ 800/);assert.equal(context.s.lyricsBestPoints,800);
q.start();for(let i=0;i<5;i++){q.skip();q.next()}q.submit('lettuce');assert.match(html,/Not quite/);q.next();assert.match(html,/0 \/ 800/);
q.start();for(let i=0;i<5;i++){q.skip();q.next()}q.skip();assert.match(html,/Skipped/);q.next();assert.match(html,/0 \/ 800/);
console.log('PASS: rare bonus, force-preview, elongated answer, rejection, skip, old save migration and bonus scoring.');