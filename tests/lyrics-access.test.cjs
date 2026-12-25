const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let observe,click,button,entered=[],invites=0;
const context={room:null,modal:{open:false},window:{LyricsQuiz:{invite:()=>invites++}},
document:{getElementById:id=>id==='world'?{insertAdjacentElement:(where,b)=>{assert.equal(where,'afterend');button=b}}:{},createElement:()=>({style:{},setAttribute(k,v){this[k]=v},addEventListener:(e,f)=>{assert.equal(e,'click');click=f}})},
MutationObserver:class{constructor(f){observe=f}observe(){}},enterRoom:id=>{entered.push(id);context.room=id;observe()}};
vm.createContext(context);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../preview/lyrics-access.js'),'utf8'),context);
assert.equal(button.hidden,true);assert.equal(button.style.display,'none');
context.room='pub';observe();assert.equal(button.hidden,false);assert.match(button.textContent,/Let’s Go Outside/);click();assert.deepEqual(entered,['library']);assert.match(button.textContent,/GET THE LYRICS UP/);click();assert.equal(invites,1);
context.modal.open=true;click();assert.equal(invites,1);context.modal.open=false;
context.room='shop';observe();assert.equal(button.hidden,true);click();assert.equal(invites,1);assert.deepEqual(entered,['library']);
context.room='library';observe();assert.equal(button.hidden,false);context.room='pub';observe();assert.match(button.textContent,/Let’s Go Outside/);context.room=null;observe();assert.equal(button.hidden,true);
console.log('PASS: room-scoped accessible buttons, tap pub entrance, launch quiz, modal guard, hidden in village and other rooms.');