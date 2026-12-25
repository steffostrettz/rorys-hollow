const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'preview/v1313.html'),'utf8');
const src=fs.readFileSync(path.join(root,'preview/simple-1313-highscores.js'),'utf8');
assert.match(html,/preview\/simple-1313-highscores\.js\?v=1313/);
assert.match(src,/window\.Simple=\{waveGame,barGame,highScores,/);
const scoreCode=src.slice(src.indexOf('function bests()'),src.indexOf('function waveGame(){'));
const invites=src.slice(src.indexOf('function seaSpot(i)'),src.indexOf('function arcade(i)'));
const day='2026-12-25';
function harness(initial={}){
 let displayed='',saved=null,stops=0,saves=0,updates=0;
 const state={gold:0,items:[],...JSON.parse(JSON.stringify(initial))};
 const ctx=vm.createContext({s:state,room:'resort',busStage:()=>6,day:()=>day,esc:v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),show:h=>displayed=h,stopArcade:()=>stops++,save:()=>{saved=JSON.stringify(state);saves++},update:()=>updates++,busReward:n=>{if(!state.items.includes(n))state.items.push(n)}});
 vm.runInContext(scoreCode+invites+';globalThis.api={scoreRows,recordArcadeScore,scoreTable,highScores,finishGame,seaSpot,scoreDate}',ctx);
 return {api:ctx.api,state,display:()=>displayed,saved:()=>saved,saves:()=>saves,stops:()=>stops,updates:()=>updates};
}
const values=(h,kind)=>Array.from(h.api.scoreRows(kind),x=>x.score);
test('Separate leaderboards start empty and show an accessible empty state',()=>{
 const h=harness();assert.deepEqual(values(h,'wave'),[]);assert.deepEqual(values(h,'bar'),[]);h.api.highScores('wave');assert.match(h.display(),/Wave Machine Mayhem/);assert.match(h.display(),/No scores yet/);h.api.highScores('bar');assert.match(h.display(),/Cocktail Bar Chaos/);assert.match(h.display(),/No scores yet/)
});
test('Both arcade invitations expose their own high score button',()=>{
 const h=harness();h.api.seaSpot(1);assert.match(h.display(),/Simple\.highScores\(&quot;wave&quot;\)/);h.api.seaSpot(2);assert.match(h.display(),/Simple\.highScores\(&quot;bar&quot;\)/)
});
test('Ranks are sorted descending, retain ties, and only the top ten are stored',()=>{
 const h=harness();for(const n of [2,600,1,10,22,120,90,4,555,900,900,50,40])h.api.recordArcadeScore('wave',n);
 assert.deepEqual(values(h,'wave'),[900,900,600,555,120,90,50,40,22,10]);assert.equal(h.state.resortBests.wave,900);assert.deepEqual(values(h,'bar'),[]);
 const equal=h.api.recordArcadeScore('wave',900);assert.equal(equal.rank,3);assert.equal(equal.newBest,false);assert.equal(h.api.scoreRows('wave')[2],equal.entry);assert.equal(h.api.recordArcadeScore('wave',0).rank,0);assert.equal(h.state.resortScores.wave.length,10)
});
test('Legacy single best is preserved exactly once in each table without inventing a date',()=>{
 const h=harness({resortBests:{wave:444,bar:88}});assert.deepEqual(values(h,'wave'),[444]);assert.deepEqual(values(h,'bar'),[88]);assert.equal(h.api.scoreRows('wave')[0].played,null);assert.match(h.api.scoreTable('wave'),/Previous best/);h.api.scoreRows('wave');assert.deepEqual(values(h,'wave'),[444]);const result=h.api.recordArcadeScore('wave',333);assert.equal(result.rank,2);assert.equal(h.state.resortBests.wave,444);assert.equal(h.api.recordArcadeScore('wave',555).newBest,true);assert.deepEqual(values(h,'wave'),[555,444,333])
});
test('Completed wave run saves exactly its final score and original rewards',()=>{
 const h=harness();h.api.finishGame('wave',1234);assert.equal(h.stops(),1);assert.deepEqual(values(h,'wave'),[1234]);assert.deepEqual(values(h,'bar'),[]);assert.equal(h.state.gold,123);assert.ok(h.state.items.includes('Golden Science Melon'));assert.ok(h.saves()>0);assert.equal(h.updates(),1);assert.match(h.display(),/NEW PERSONAL BEST!/);assert.match(h.display(),/THIS RUN/);assert.match(h.display(),/1,234/);
 const restored=harness(JSON.parse(h.saved()));assert.deepEqual(values(restored,'wave'),[1234]);assert.equal(restored.api.scoreRows('wave')[0].played,day)
});
test('Completed cocktail run saves score, shows its own leaderboard and preserves rewards',()=>{
 const h=harness({gold:7,resortBests:{wave:500,bar:210}});h.api.finishGame('bar',240);assert.deepEqual(values(h,'bar'),[240,210]);assert.deepEqual(values(h,'wave'),[500]);assert.equal(h.state.gold,31);assert.ok(h.state.items.includes('Legendary Cocktail Glass'));assert.match(h.display(),/Cocktail Bar Chaos/);assert.match(h.display(),/NEW PERSONAL BEST/);assert.match(h.display(),/25\/12\/2026/);assert.match(h.display(),/Simple\.barGame/);assert.match(h.display(),/Return to resort/);assert.equal((h.display().match(/THIS RUN/g)||[]).length,1);assert.doesNotMatch(h.display(),/500/);
 const restored=harness(JSON.parse(h.saved()));assert.deepEqual(values(restored,'bar'),[240,210]);assert.deepEqual(values(restored,'wave'),[500])
});
test('Non-record score highlights its own row only and table navigation does not grant rewards',()=>{
 const h=harness({resortBests:{wave:500,bar:0}});h.api.finishGame('wave',100);assert.match(h.display(),/Rank #2/);assert.equal((h.display().match(/THIS RUN/g)||[]).length,1);const gold=h.state.gold;h.api.highScores('wave');assert.doesNotMatch(h.display(),/THIS RUN/);assert.equal(h.state.gold,gold);assert.match(h.display(),/Simple\.seaSpot\(1\)/)
});
test('A non-qualifying completed run is not retained or highlighted',()=>{
 const h=harness();for(let i=0;i<10;i++)h.api.recordArcadeScore('bar',100+i);
 h.api.finishGame('bar',1);assert.match(h.display(),/Outside the top 10/);assert.doesNotMatch(h.display(),/THIS RUN/);assert.equal(h.state.resortScores.bar.length,10)
});
test('Preview maintains isolated save and arcade score CSS',()=>{
 assert.match(html,/const KEY='rory-hollow-preview-v1313'/);
 assert.match(html,/<base href="..\/">/);
 assert.match(html,/id="arcade-score-style"/);
 assert.match(html,/\.arcadeScores tbody tr\.thisRun/);
});
