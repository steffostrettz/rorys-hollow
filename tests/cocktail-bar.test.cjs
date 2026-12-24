const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'preview/v1312.html'),'utf8');
const script=html.match(/<script src="(preview\/simple-1312-cocktail\.js)\?v=1312">/);
assert.ok(script,'Preview must load the patched arcade');
const src=fs.readFileSync(path.join(root,script[1]),'utf8');
const arcade=src.slice(src.indexOf('const recipes='),src.indexOf('window.Simple='));
assert.ok(arcade.includes('function barGame()'));

function harness(){
 let now=100000,tick,inputs=[],finished=[];
 const nodes=new Map();
 const element=(id='')=>({id,textContent:'',dataset:{},style:{},disabled:false,remove(){nodes.delete(this.id);if(this.id==='barScreen')for(const key of nodes.keys())if(key.startsWith('bar'))nodes.delete(key)},set innerHTML(html){this.html=html;for(const m of html.matchAll(/id="([^"]+)"/g))nodes.set(m[1],element(m[1]));inputs=[...html.matchAll(/data-bar-ing="([^"]+)"/g)].map(m=>({...element(),disabled:true,dataset:{barIng:m[1]}}));nodes.get('barChosen').textContent='Glass: Empty';nodes.get('barHint').textContent=html.match(/id="barHint">([^<]*)/)[1];},get innerHTML(){return this.html}});
 const document={getElementById:id=>nodes.get(id)||null,createElement:()=>element(),body:{appendChild(el){nodes.set(el.id,el)}},querySelectorAll:()=>inputs};
 const ctx=vm.createContext({document,Date:{now:()=>now},setInterval:f=>{tick=f;return 1},stopArcade(){nodes.get('barScreen')?.remove();tick=null},finishGame(kind,score){finished.push({kind,score});nodes.get('barScreen')?.remove();tick=null},closeModal(){},esc:s=>s,room:'resort',gameTimer:0,Simple:{seaside(){}}});
 vm.runInContext(arcade+';globalThis.api={barGame,serveDrink,ingredient,clearDrink,exitBar,get state(){return {order,chosen,barScore,combo,deadline,barLives,orderEnd,studyEnd,resultUntil,feedback,served,choices}},setOrder(name){order=recipes.find(r=>r[0]===name);chosen=[];choices=[...order.slice(1),...recipes.flatMap(r=>r.slice(1)).filter(n=>!order.includes(n)).slice(0,3)];barDraw()}}',ctx);
 const api=ctx.api, state=()=>api.state, el=id=>nodes.get(id);
 const advance=ms=>{now+=ms;tick?.()};
 const start=(name='Frozen Reef')=>{api.barGame();api.setOrder(name);advance(3100)};
 const fill=()=>state().order.slice(1).forEach(n=>api.ingredient(n));
 const result=(expected,style,life,score)=>{assert.equal(el('barFeedback').textContent,expected);assert.equal(el('barScreen').dataset.result,style);assert.equal(state().barLives,life);assert.equal(state().barScore,score);assert.ok(el('barClock').textContent.startsWith('♥'.repeat(life)+' · '));assert.ok(el('barClock').textContent.includes('Score '+score+' ·'));assert.ok(inputs.every(b=>b.disabled))};
 const next=()=>{const previous=state().order[0];advance(1500);assert.notEqual(state().order[0],previous);assert.equal(el('barFeedback').textContent,'');assert.equal(el('barScreen').dataset.result,'');assert.equal(el('barChosen').textContent,'Glass: Empty');assert.equal(state().chosen.length,0);assert.ok(el('barClock').textContent.includes('Score '+state().barScore+' ·'));assert.ok(inputs.every(b=>b.disabled))};
 return {api,state,el,advance,start,fill,result,next,finished,inputs:()=>inputs,now:()=>now,setTime:t=>now=t};
}
test('HUD shows three lives and score immediately on starting the game; recipes are locked during study',()=>{
 const h=harness();h.api.barGame();assert.match(h.el('barClock').textContent,/^♥♥♥ · 60s · Score 0/);assert.ok(h.inputs().every(b=>b.disabled));h.api.ingredient(h.state().order[1]);assert.equal(h.state().chosen.length,0);h.advance(3100);assert.ok(h.inputs().every(b=>!b.disabled))
});
for(const [name,points] of [['Breakfast Negroni',40],['Pornstar Martini',20],['White Claw Special',20],['Frozen Reef',20],['Watermelon Daiquiri',20]]){
 test(name+': correct recipe immediately updates score and resets feedback for next order',()=>{
  const h=harness();h.start(name);h.fill();assert.ok(parseFloat(h.el('barLiquid').style.height)>0);h.api.serveDrink();h.result(points===40?'🌈 Rainbow bonus!':'Perfect cocktail!',points===40?'rainbow':'good',3,points);const hud=h.el('barClock').textContent;h.api.serveDrink();h.advance(100);assert.equal(h.state().barScore,points);assert.equal(h.el('barClock').textContent,hud);h.advance(1400);assert.equal(h.el('barFeedback').textContent,'');assert.equal(h.el('barChosen').textContent,'Glass: Empty');assert.equal(h.el('barScreen').dataset.result,'');assert.ok(h.el('barClock').textContent.includes('Score '+points+' ·'))
 });
}
test('A correct drink submitted one millisecond before order deadline is accepted',()=>{const h=harness();h.start();h.fill();h.setTime(h.state().orderEnd-1);h.api.serveDrink();h.result('Perfect cocktail!','good',3,20)});
for(const offset of [0,1,99]){
 test('A correctly mixed drink submitted '+offset+'ms after/equal to the order deadline is rejected before timer polling',()=>{
  const h=harness();h.start();h.fill();h.setTime(h.state().orderEnd+offset);h.api.serveDrink();h.result('Too slow!','bad',2,0);h.advance(100);h.api.serveDrink();assert.equal(h.state().barLives,2);assert.equal(h.state().barScore,0);h.advance(1400);assert.equal(h.el('barFeedback').textContent,'');assert.equal(h.el('barChosen').textContent,'Glass: Empty')
 });
}
test('Late ingredient selection and clear actions use the same deadline guard',()=>{
 for(const action of ['ingredient','clearDrink']){const h=harness();h.start();h.api.ingredient('Reef');h.setTime(h.state().orderEnd);h.api[action]('Orange');h.result('Too slow!','bad',2,0);assert.deepEqual(Array.from(h.state().chosen),['Reef'])}
});
test('Incorrect serve immediately reflects lost life and cannot be double-counted',()=>{const h=harness();h.start();h.api.ingredient(h.state().choices.find(n=>!h.state().order.includes(n)));h.api.serveDrink();h.result('Wrong ingredients! Life lost.','bad',2,0);h.api.serveDrink();assert.equal(h.state().barLives,2);h.next()});
test('Timer-driven timeout immediately reflects lost life and resets next order',()=>{const h=harness();h.start();h.setTime(h.state().orderEnd);h.advance(0);h.result('Too slow!','bad',2,0);h.api.serveDrink();assert.equal(h.state().barLives,2);h.next()});
test('Result display pauses session timer without increasing visible remaining seconds',()=>{const h=harness();h.start();h.fill();const before=h.el('barClock').textContent.match(/\d+s/)[0];h.api.serveDrink();assert.equal(h.el('barClock').textContent.match(/\d+s/)[0],before);h.next()});
test('Empty glass clears ingredients and allows reuse',()=>{const h=harness();h.start();h.api.ingredient('Reef');h.api.ingredient('Reef');assert.equal(h.state().chosen.length,1);h.api.clearDrink();assert.equal(h.state().chosen.length,0);assert.equal(h.el('barLiquid').style.height,'0%');h.api.ingredient('Reef');assert.equal(h.state().chosen.length,1)});
test('Global deadline rejects submission even if individual order is open',()=>{const h=harness();h.start();h.fill();h.setTime(h.state().deadline);h.api.serveDrink();assert.equal(h.finished.length,1);assert.equal(h.finished[0].score,0);assert.equal(h.el('barScreen'),undefined)});
test('Three losses end game and restart resets scoreboard',()=>{const h=harness();h.start();for(let i=0;i<3;i++){h.api.serveDrink();assert.equal(h.state().barLives,2-i);h.advance(1500);if(i<2)h.advance(3000)}assert.equal(h.finished.length,1);h.api.barGame();assert.match(h.el('barClock').textContent,/^♥♥♥ · 60s · Score 0/);assert.equal(h.el('barFeedback').textContent,'')});
