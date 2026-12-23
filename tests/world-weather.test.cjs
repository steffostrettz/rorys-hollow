const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const W=require('../world-weather.js');
const root=path.join(__dirname,'..');
const now=Date.parse('2026-12-23T18:00:00Z');
const payload={current:{temperature_2m:5.4,weather_code:63,cloud_cover:90,wind_speed_10m:18,wind_direction_10m:230,precipitation:1.2,rain:1.2,snowfall:0},daily:{time:['2026-12-23','2026-12-24'],sunrise:['2026-12-23T08:08','2026-12-24T08:09'],sunset:['2026-12-23T15:56','2026-12-24T15:57']}};
test('UK clock observes GMT, BST and the two clock-change boundaries',()=>{
 assert.equal(W.londonClock(Date.parse('2026-12-23T18:00:00Z')).label,'18:00');
 assert.equal(W.londonClock(Date.parse('2026-06-23T18:00:00Z')).label,'19:00');
 assert.equal(W.londonClock(Date.parse('2026-03-29T00:59:00Z')).label,'00:59');
 assert.equal(W.londonClock(Date.parse('2026-03-29T01:00:00Z')).label,'02:00');
 assert.equal(W.londonClock(Date.parse('2026-10-25T01:00:00Z')).label,'01:00');
 assert.equal(W.londonClock(Date.parse('2026-06-23T23:30:00Z')).date,'2026-06-24');
});
test('forecast sunrise and sunset determine light; fallback is seasonal and BST-aware',()=>{
 const report=W.readReport(payload,now),clock=W.londonClock(now);
 assert.deepEqual(W.sunFor(clock,report),{rise:488,set:956});
 assert.equal(W.lightFor(720,W.sunFor(clock,report)).phase,'Daytime');
 assert.equal(W.lightFor(488,W.sunFor(clock,report)).phase,'Dawn');
 assert.equal(W.lightFor(956,W.sunFor(clock,report)).phase,'Dusk');
 assert.equal(W.lightFor(1080,W.sunFor(clock,report)).phase,'Night');
 assert.ok(W.lightFor(720,W.sunFor(clock,report)).daylight>.95);
 assert.ok(W.lightFor(1080,W.sunFor(clock,report)).night>.95);
 const winter=W.approximateSun(clock),summer=W.approximateSun(W.londonClock(Date.parse('2026-06-23T12:00:00Z')));
 assert.ok(winter.set>=930&&winter.set<=990,winter.set);
 assert.ok(summer.set>=1250&&summer.set<=1320,summer.set);
 assert.ok(winter.rise>summer.rise);
});
test('WMO conditions map to distinct effects, never assuming snow on failure',()=>{
 for(const [code,kind] of [[0,'clear'],[3,'cloud'],[45,'fog'],[51,'rain'],[63,'rain'],[65,'rain'],[73,'snow'],[86,'snow'],[95,'storm'],[99,'storm'],[999,'unknown']]){
  assert.equal(W.weatherFor(code).kind,kind);
 }
 assert.throws(()=>W.readReport({current:{weather_code:null}},now));
 const report=W.readReport(payload,now);
 const state=W.snapshot(now,report);
 assert.equal(state.weather.kind,'rain');assert.equal(state.temperature,5.4);assert.match(state.label,/18:00 UK · Night · Rain · 5°C/);
 assert.match(W.snapshot(now+16*60000,report).label,/last known/);
 assert.equal(W.snapshot(now+3*60*60000,report).weather.kind,'unknown');
 assert.equal(W.snapshot(now,null).weather.kind,'unknown');
});
test('preview overrides cannot alter the live game clock or weather',()=>{
 assert.deepEqual(W.getOverrides('?time=12:00&weather=snow',false),{});
 assert.deepEqual(W.getOverrides('?time=12:00&weather=snow',true),{minute:720,code:73});
 assert.deepEqual(W.getOverrides('?time=99:20&weather=spoof',true),{minute:undefined,code:undefined});
 const s=W.snapshot(now,W.readReport(payload,now),{minute:720,code:73});
 assert.equal(s.weather.kind,'snow');assert.equal(s.temperature,null);assert.match(s.label,/^Preview · 12:00 UK/);
});
test('the canvas effects stay within the world viewport and preserve rendering state',()=>{
 const calls=[],gradient={addColorStop(){}};
 const ctx=new Proxy({}, {get:(o,k)=>o[k]??((...args)=>{calls.push([k,...args]);if(k==='createRadialGradient'||k==='createLinearGradient')return gradient;})});
 const view={camX:0,camY:-82,zoom:320/704,frame:250};
 const report=W.readReport(payload,now);
 for(const code of [0,3,45,63,73,95,undefined]){
  calls.length=0;
  W.paint(ctx,view,W.snapshot(now,report,{minute:720,code}),true);
  assert.equal(calls[0][0],'save');assert.equal(calls.at(-1)[0],'restore');
  const rect=calls.find(x=>x[0]==='rect');
  assert.equal(rect[1],0);assert.ok(rect[2]>0);assert.ok(rect[2]+rect[4]<=288);
  if(code===63||code===95)assert.ok(calls.some(x=>x[0]==='stroke'),'rain strokes missing');
  if(code===45)assert.ok(calls.some(x=>x[0]==='createLinearGradient'),'fog gradient missing');
 }
});
test('weather fetch is fixed to the local forecast grid and does not share address or browser GPS',()=>{
 const url=new URL(W.endpoint);
 assert.equal(url.hostname,'api.open-meteo.com');
 assert.equal(url.searchParams.get('latitude'),'51.87');
 assert.equal(url.searchParams.get('longitude'),'-0.42');
 assert.equal(url.searchParams.get('timezone'),'Europe/London');
 assert.match(url.searchParams.get('current'),/weather_code/);
 assert.equal(url.searchParams.get('daily'),'sunrise,sunset');
});
test('live and new preview have the outdoor hook, no permanent snowfall, and preserve the existing birthday script',()=>{
 for(const name of ['index.html','preview/v1308-weather.html']){
  const html=fs.readFileSync(path.join(root,name),'utf8');
  assert.match(html,/WorldWeather\?\.drawVillage\(ctx,\{camX,camY,zoom,overview,frame:artFrame\}\)/);
  assert.doesNotMatch(html,/for\(let i=0;i<65;i\+\+\)\{let a=\(i\*83\+artFrame/);
  assert.match(html,/birthday\.js\?v=20261229/);
  assert.match(html,/world-weather\.js\?v=1308/);
  assert.match(html,/if\(room\)\{draw\(\)\}else\{/);
  for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(m[1].trim())new vm.Script(m[1]);}
 }
 assert.doesNotMatch(fs.readFileSync(path.join(root,'index.html'),'utf8'),/data-weather-preview/);
 assert.match(fs.readFileSync(path.join(root,'preview/v1308-weather.html'),'utf8'),/data-weather-preview="true"/);
});
test('browser controller requests weather and falls back without throwing on a failed request',async()=>{
 for(const succeed of [true,false]){
  let called=0,stored=null,resolveDone;
  let done=new Promise(r=>resolveDone=r);
  const win={location:{search:''},document:{hidden:false,addEventListener(){},getElementById(){return null}},localStorage:{getItem(){return null},setItem(k,v){stored=JSON.parse(v)}},
   fetch:async url=>{called++;assert.equal(url,W.endpoint);return succeed?{ok:true,json:async()=>payload}:{ok:false,status:503};},
   setTimeout(){return 1},clearTimeout(){resolveDone()},setInterval(){return 2}};
  const controller=W.mount(win,false);
  await done;
  assert.equal(called,1);
  assert.equal(controller.getState().weather.kind,succeed?'rain':'unknown');
  assert.equal(!!stored,succeed);
 }
});
