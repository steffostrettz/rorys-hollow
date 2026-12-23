const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
test('Science Melon has a transparent standalone PNG asset',()=>{
 const img=fs.readFileSync(path.join(root,'sprite-Science-Melon.png'));
 assert.equal(img.subarray(1,4).toString(),'PNG');
 assert.equal(img.readUInt32BE(16),44);
 assert.equal(img.readUInt32BE(20),46);
 assert.equal(img[25],6,'PNG must have RGBA transparency');
});
test('live and birthday preview use the same foot-anchored sprite',()=>{
 for(const file of ['index.html','preview/v1307-melon.html']){
  const html=fs.readFileSync(path.join(root,file),'utf8');
  assert.match(html,/\['Bianca','Fish','Shaz','Sarah','Steph','Dr-Nick','Rory','Science-Melon'\]/);
  const snippet=html.match(/function residentSprite\(name,x,y\)\{[^\n]+\}/)[0];
  const calls=[];const box={humanSprite:(...args)=>{calls.push(args);return true}};
  vm.createContext(box);
  vm.runInContext(snippet+';residentSprite("Science Melon",394,266)',box);
  assert.equal(calls.length,1);
  assert.deepEqual(calls[0],['Science-Melon',394,266,29,false]);
  assert.doesNotMatch(snippet,/ctx\.ellipse/);
 }
});
