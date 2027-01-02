/* Bianca's bag. Uses the existing save object; no separate save slot. */
(()=>{
'use strict';
const crops=['Tomato','Potato','Pea','Herb','Strawberry','Snowdrop'];
const cropNames=['Tomatoes','Potatoes','Peas','Herbs','Strawberries','Snowdrops'];
const residents=[
 ['Shaz','sprite-Shaz.png','The Swan and Tomato'],['Fish','Fish.png','Tech Wizardry'],
 ['Steph','sprite-Steph.png','Hagen Das Boot'],['Sarah','sprite-Sarah.png','Bus stop'],
 ['Dr Nick','sprite-Dr-Nick.png','Audiobook Lounge'],['Rory','rory-idle.gif','Cottage'],
 ['Science Melon','sprite-Science-Melon.png','Resort'],['Luke','sprite-luke-spin.png','Secret kitchen'],
 ['Miniature dragon','cartoon-dragon.gif','Tech Wizardry'],['The Ghost of George Michael','gm_ghost_01.png','Disco toilets'],
 ['Heather','birthday-Mum.png','Birthday party']
];
const usableItems=new Set(['Boot-shaped ice cream','Monster Munch','Onions','Russian spice','Quorn Scotch Eggs','Eyeko Beach Mascara','Spreadsheet potion','Miso Soup','Vogue Menthol','Ancient Key','Impossible key','Mysterious bus ticket','Pickled onion ice cream','Timetable']);
const itemArt={'DS':'nintendo-ds.png','Nintendo DS':'nintendo-ds.png','Boot-shaped ice cream':'boot-ice-cream.png','Monster Munch':'monster-munch.png','Quorn Scotch Eggs':'quorn-scotch-eggs.png','Eyeko Beach Mascara':'eyeko-beach-mascara.png','Spreadsheet potion':'spreadsheet-potion.png','Golden boot collectible':'golden-boot.png','Bicy-Chair':'bicy-chair.png','Rainbow Towel Skirt':'rainbow-towel-skirt.png','Jellyfish Eastpak backpack':'jellyfish-eastpak.png','Michael Flatley’s headband':'michael-flatley-headband.png','Ancient Key':'ancient-key.png','Unlimited supply of Reef':'reef-reward.png'};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const aliases={'Dragon':'Miniature dragon','George Michael':'The Ghost of George Michael','Mum':'Heather'};
const names=new Set(residents.map(r=>r[0]));
function markMet(name){
 name=aliases[name]||name;if(!names.has(name))return;
 if(!s.visits||typeof s.visits!=='object')s.visits={};
 if(!s.visits[name]){s.visits[name]=true;save()}
}
function recordHarvest(i){
 if(!Number.isInteger(i)||i<0||i>=crops.length)return;
 if(!s.harvestJournal||typeof s.harvestJournal!=='object'||Array.isArray(s.harvestJournal))s.harvestJournal={};
 const n=crops[i];s.harvestJournal[n]=Math.max(0,Number(s.harvestJournal[n])||0)+1;
}
function metPeople(){
 const found=new Set();
 for(const [name,seen] of Object.entries(s.visits||{}))if(seen)found.add(aliases[name]||name);
 for(const d of s.simpleHollow?.discoveries||[])if(typeof d==='string'&&d.startsWith('Met ')){const n=d.slice(4);found.add(aliases[n]||n)}
 if(s.pets>0)found.add('Rory');
 return residents.filter(r=>found.has(r[0]));
}
const pal={o:'#382a32',l:'#eed49c',b:'#9a5b3a',d:'#653e35',g:'#65934c',h:'#a4c36d',r:'#d65a48',p:'#f2a28c',w:'#fff2d4',y:'#d8a85c',v:'#a08ec7'};
const art={
 bag:['.....oooooo.....','....ollllo......','....ol..lo......','..oooooooooooo..','.obbllllllbbbo.','.obbbbbbbbbbbbo.','.obboooooobbbo.','.obboddddobbbbo.','.obbodlldobbbbo.','.obbodlldobbbbo.','.obboddddobbbbo.','.obboooooobbbbo.','.oddddddddddddo.','..oooooooooooo..'],
 reward:['.......y........','......yly.......','.....ylyly......','....ylylyly.....','yyyyylylylyyyyy.','.ylylylylylyly..','..ylylylylyly...','...ylylylyly....','...ylylylyly....','...yly...yly....','..yly.....yly...','..yy.......yy...'],
 Tomato:['.......gg.......','....gghghg......','...rrrgggrrr....','..rprrrrrrrrr...','..rprrrrrrrrrr..','..rrrrrrrrrrrr..','...rrrrrrrrrr...','....rrrrrrrr....','.....rrrrrr.....'],
 Potato:['.....oooo.......','...ooyyyyoo.....','..oyyylyyyyo....','.oyyyyyyyyyyo...','.oylyyyyybyyo...','.oyyyyyyyyyyo...','..oyyybyyyyo....','...ooyyyyoo.....','.....oooo.......'],
 Pea:['.........gg.....','........ghg.....','......gghg......','....gghhg.......','...ghhhgg.......','..ghghgg........','.ghghgg.........','.gggg...........','..gg............'],
 Herb:['.......g........','...g...g..g.....','..ghg..g.ghg....','...ghg.gghg.....','....ghgggg......','.......g........','..gg...g....gg..','...ghg.g..ghg...','....ghggghg.....','.......g........','.......g........'],
 Strawberry:['.....gggg.......','...gggghggg.....','..rrrgggrrrr....','..rprrrprrrr....','...rrprrrpr.....','...rrrrprrr.....','....rprrrr......','.....rrpr.......','......rr........'],
 Snowdrop:['.......gg.......','.....ggg.g......','....g....gw.....','....g...www.....','....g..wwwww....','....g..wwwww....','....g...w.w.....','..g.g...........','..ghg...........','...gg...........','....g...........']
};
const icons={};function pixel(name){
 if(icons[name])return icons[name];const rows=art[name]||art.reward,c=document.createElement('canvas');c.width=16;c.height=16;const ctx=c.getContext('2d');
 rows.forEach((row,y)=>[...row].forEach((p,x)=>{if(pal[p]){ctx.fillStyle=pal[p];ctx.fillRect(x,y+1,1,1)}}));return icons[name]=c.toDataURL();
}
const icon=(src,cls='')=>'<img class="bag-icon '+cls+'" src="'+esc(src)+'" alt="" draggable="false">';
const itemIcon=n=>itemArt[n]||((['Onions','Russian spice','Miso Soup','Vogue Menthol','Wingspan','Brain','String vest','Irish passport','New Rock boots'].includes(n))?n.toLowerCase().replaceAll(' ','-')+'.png':pixel('reward'));
const heldItems=()=>[...new Set((s.items||[]).filter(n=>typeof n==='string'))];
const seedCount=i=>Math.max(0,Number(s.cropSeeds?.[crops[i]+' seed'])||0)+(i===5?Math.max(0,Number(s.seeds)||0):0);
const row=(img,title,detail,tail='')=>'<div class="bag-row">'+icon(img)+'<div><strong>'+esc(title)+'</strong>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</div>'+tail+'</div>';
const empty=message=>'<p class="bag-empty">'+esc(message)+'</p>';
function usables(){
 let content=crops.map((n,i)=>seedCount(i)>0?row(n.toLowerCase()+'-seed.png',n+' seeds','Plant at the allotment','<b class="bag-count">×'+esc(seedCount(i))+'</b>'):'').join('');
 for(const n of heldItems().filter(n=>usableItems.has(n)))content+=row(itemIcon(n),n,'In your bag');
 // Quest tools are granted through existing quest flags, rather than s.items.
 const stage=Number(s.outOfTime)||0, bus=Number(s.busQuest)||0;
 if([5,6,7].includes(stage))content+=row('shrinking-potion/shrinking-potion-icon.png','Shrinking potion','Use at the buried key');
 if(stage===7)content+=row('jetpack.png','Jetpack','Use in the underground maze');
 if(bus===2&&!heldItems().includes('Timetable'))content+=row(pixel('reward'),'Sarah’s timetable','Return to Sarah');
 if(bus===4&&!heldItems().includes('Pickled onion ice cream'))content+=row('boot-ice-cream.png','Pickled onion ice cream','Give to Sarah');
 if(!content)content=empty('No usable items yet. Visit Hagen Das Boot for seeds.');
 return content;
}
function rewards(){
 let content=heldItems().filter(n=>!usableItems.has(n)).map(n=>row(itemIcon(n),n,n==='Magic ring'?'Return to the cottage':'Collected',n==='Magic ring'?'<button type="button" class="bag-use" onclick="ringHome()">Use</button>':'')).join('');
 if(Number(s.outOfTime)===9&&!heldItems().includes('Unlimited Time Machine trips'))content+=row(pixel('reward'),'Unlimited Time Machine trips','Unlocked');
 return content||empty('Rewards and keepsakes appear here as you earn them.');
}
function peoplePage(){const met=metPeople();return met.length?met.map(([n,img,place])=>row(img,n,place)).join(''):empty('Meet someone in the village to add them to your book.');}
function produce(){
 let count=crops.filter(n=>Number(s.harvestJournal?.[n])>0).length;
 return '<div class="bag-progress">'+count+' / '+crops.length+' stickers collected</div><div class="bag-stickers">'+crops.map((n,i)=>{
  const total=Math.max(0,Number(s.harvestJournal?.[n])||0),unlocked=total>0;
  return '<div class="bag-sticker '+(unlocked?'unlocked':'locked')+'">'+(unlocked?icon(pixel(n)):'<span class="bag-missing">?</span>')+'<strong>'+esc(cropNames[i])+'</strong><small>'+(unlocked?'Harvested ×'+esc(total):'Not grown yet')+'</small></div>';
 }).join('')+'</div>';
}
const labels=['Usables','Rewards','People','Produce'];
const styles=document.createElement('style');
styles.textContent=`
/* The cover is separate from the paper: leather, stacked leaf edges and a sewn gutter. */
#modal:has(.bianca-bag){width:min(97%,760px);max-height:94dvh;padding:10px 12px 7px;border:0;border-radius:0;background:transparent;color:#e9d6b2;box-shadow:none;overflow:auto}
#modal:has(.bianca-bag)>button{margin-top:12px!important;border:1px solid #92714d;border-radius:3px;background:linear-gradient(#63402d,#3e261e);color:#f4e2bc;padding:10px;box-shadow:inset 0 0 0 2px #302018,0 3px 5px #0008;font:bold 14px Georgia,serif;letter-spacing:.6px}
.bianca-bag{--ink:#493226;--edge:#a98952;--paper:#f0deaf;position:relative;isolation:isolate;font-family:Georgia,'Times New Roman',serif;padding:13px 16px 19px;border:2px solid #281b16;border-radius:9px 10px 10px 9px;background:radial-gradient(ellipse at 12% 5%,#88604644,transparent 60%),repeating-linear-gradient(23deg,#ffffff03 0 1px,#00000007 1px 3px,transparent 3px 6px),linear-gradient(90deg,#5e3729,#79452f 46%,#38231c 49%,#4f3023 52%,#70412e 55%,#573023);box-shadow:inset 0 0 0 2px #aa79523b,inset 0 0 0 6px #301d19,0 5px 0 #2c1c15,0 8px 0 #160f0c,0 20px 45px #000a}
.bianca-bag:before{content:'';position:absolute;inset:7px;border:1px dashed #b58254;pointer-events:none;border-radius:5px;z-index:-1}
.bag-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding:0 12px 0;margin:0 0 -2px;position:relative;z-index:2;align-items:end}
.bag-tabs button{--ribbon:#77543a;min-width:0;position:relative;min-height:42px;padding:8px 2px 12px;font:bold clamp(12px,3.3vw,15px) Georgia,serif;border:1px solid #bda16d;border-bottom:0;border-radius:3px 3px 0 0;color:#f5e1b8;background:repeating-linear-gradient(90deg,transparent 0px 3px,#00000009 3px 4px),linear-gradient(#ffffff13,#00000022),var(--ribbon);box-shadow:inset 0 0 0 2px #37271f55,0 -2px 3px #0005;text-shadow:0 1px #3b251f;transition:transform .15s,background-color .15s}
.bag-tabs button:nth-child(1){--ribbon:#59613d}.bag-tabs button:nth-child(2){--ribbon:#98692c}.bag-tabs button:nth-child(3){--ribbon:#6f4653}.bag-tabs button:nth-child(4){--ribbon:#476168}
.bag-tabs button[aria-selected=true]{min-height:49px;color:#442e20;text-shadow:none;background:linear-gradient(#f3dba7,#d9b77b);border-color:#edce93;box-shadow:inset 0 0 0 2px #f7e5bd88,0 -2px 4px #0006}
.bag-spread{position:relative;display:grid;grid-template-columns:minmax(95px,39%) minmax(0,1fr);min-height:355px;color:var(--ink);border:1px solid #9a794b;border-radius:4px 7px 5px 4px;background:var(--paper);box-shadow:0 2px 0 #d8c292,0 3px 0 #9e8256,0 5px 0 #d5bd8a,0 6px 0 #8d714a,0 8px 0 #c4a975,0 10px 0 #7c5d3a,0 11px 4px #23160f66}
.bag-spread:after{content:'';position:absolute;top:0;bottom:0;left:39%;width:15px;transform:translateX(-50%);pointer-events:none;background:linear-gradient(90deg,transparent,#6b432929 28%,#4a281854 49%,#936b3d32 52%,#fff1c744 75%,transparent);z-index:1}
.bag-player,.bag-leaf{position:relative;min-width:0;background-color:#eee0b6;background-image:radial-gradient(ellipse at 0% 95%,#b27c3a26,transparent 44%),radial-gradient(ellipse at 100% 0%,#99703f1f,transparent 53%),repeating-linear-gradient(9deg,#7b4e2510 0 1px,transparent 1px 5px),linear-gradient(90deg,#d6bb83 0%,#f5e9c3 7%,#f3e3ba 77%,#c6a36e 100%)}
.bag-player{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:19px 12px 13px;border-radius:4px 0 0 4px;border-right:1px solid #aa8651;text-align:center;overflow:hidden}
.bag-player:before{content:'';position:absolute;inset:9px 10px 9px 8px;border:3px double #ad8c57;pointer-events:none;border-radius:2px}
.bag-player:after{content:'';position:absolute;left:8px;right:10px;top:9px;height:calc(100% - 18px);pointer-events:none;background:linear-gradient(#8e623b,#8e623b) 0 0/14px 2px,linear-gradient(#8e623b,#8e623b) 0 0/2px 14px,linear-gradient(#8e623b,#8e623b) 100% 0/14px 2px,linear-gradient(#8e623b,#8e623b) 100% 0/2px 14px,linear-gradient(#8e623b,#8e623b) 0 100%/14px 2px,linear-gradient(#8e623b,#8e623b) 0 100%/2px 14px,linear-gradient(#8e623b,#8e623b) 100% 100%/14px 2px,linear-gradient(#8e623b,#8e623b) 100% 100%/2px 14px;background-repeat:no-repeat}
.bag-heading{position:relative;margin:0;text-align:center;max-width:100%}
.bag-heading h2{font:bold clamp(18px,4.7vw,29px)/1.03 Georgia,serif;margin:0;color:#573726;letter-spacing:-.25px;text-shadow:0 1px #fff3cf}
.bag-heading .bag-icon{display:block;width:28px;height:28px;image-rendering:pixelated;margin:0 auto 5px}
.bag-heading:after,.bag-page h3:after{content:'';display:block;margin:7px auto 0;width:75%;height:5px;background:linear-gradient(90deg,transparent,#987141 30%,#987141 70%,transparent) center/100% 1px no-repeat,linear-gradient(45deg,transparent 35%,#987141 36% 64%,transparent 65%) center/6px 6px no-repeat}
.bag-portrait{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;width:86%;max-width:190px;min-height:165px;padding:12px 4px 8px;border:1px solid #b39a6a;box-shadow:0 0 0 3px #edddaf,0 0 0 4px #9c8055,inset 0 0 12px #a17b4333;background:radial-gradient(ellipse at 50% 45%,#f0e2b6,#ddc38e);border-radius:48% 48% 5px 5px / 16% 16% 5px 5px}
.bag-player .bag-bianca{height:clamp(140px,34vw,245px);max-width:95%;width:auto;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(3px 3px 0 #94754a4d)}
.bag-player .bag-floor{width:70%;height:4px;border-top:1px solid #9c7d4f;border-bottom:1px solid #b39a6b;background:transparent;margin-top:4px}
.bag-gold{white-space:normal;overflow-wrap:anywhere;border-top:1px solid #c5a66c;padding-top:6px;font:bold clamp(11px,2.8vw,15px) Georgia,serif;color:#705025}
.bag-leaf{display:flex;flex-direction:column;min-height:0;border-radius:0 5px 5px 0;background-image:radial-gradient(ellipse at 95% 98%,#a7763d22,transparent 48%),repeating-linear-gradient(9deg,#8c4e2510 0 1px,transparent 1px 5px),linear-gradient(90deg,#c5a06a 0%,#f1e2b9 6%,#f7ebc9 90%,#ddc291 100%);box-shadow:inset -3px 0 #af8d5677}
.bag-page{flex:1;min-width:0;padding:18px 20px 10px;max-height:min(55dvh,440px);overflow-y:auto;overscroll-behavior:contain;scrollbar-color:#a4814c #e7d2a5;scrollbar-width:thin}
.bag-page h3{font:bold clamp(17px,4.2vw,25px)/1.1 Georgia,serif;margin:0 0 12px;color:#593b2a;text-align:center;text-shadow:0 1px #fff5d6}
.bag-page h3:after{width:100%;margin-top:9px}
.bag-row{display:grid;grid-template-columns:43px minmax(0,1fr) auto;gap:9px;align-items:center;border-bottom:1px solid #be9f696e;min-height:62px;padding:7px 0;overflow-wrap:anywhere}
.bag-row strong,.bag-sticker strong{font-size:clamp(13px,3.5vw,16px);display:block;line-height:1.18}
.bag-row small,.bag-sticker small{font:italic 11px/1.25 Georgia,serif;color:#795c43;display:block;margin-top:3px}
.bag-icon{height:42px;width:42px;object-fit:contain;image-rendering:pixelated}
.bag-count{font:bold 13px Georgia,serif;color:#644523;padding:5px 4px;border:1px solid #aa8a50;border-radius:2px;background:#e2c78b;box-shadow:inset 0 0 0 1px #f4e4bf}
.bag-use{padding:7px;font:12px Georgia,serif;border-radius:2px;border-color:#806849;background:#656541;color:#fae8bd}
.bag-empty{font:italic 15px/1.6 Georgia,serif;color:#73543d;text-align:center;padding:12px 3px}
.bag-progress{font:italic 13px Georgia,serif;margin-bottom:11px;color:#785b40;text-align:center}
.bag-stickers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.bag-sticker{min-width:0;display:flex;align-items:center;flex-direction:column;text-align:center;background:#e2cfa13b;border:1px dashed #ad8b54;padding:8px 3px;min-height:90px;justify-content:center;border-radius:2px}
.bag-sticker.unlocked{background:linear-gradient(#faf1d5,#e9d4a0);border:3px double #a88a52;box-shadow:1px 3px 1px #b39a66;transform:rotate(-1deg)}
.bag-sticker.unlocked:nth-child(even){transform:rotate(1deg)}
.bag-sticker.unlocked .bag-icon{width:48px;height:48px;filter:drop-shadow(2px 2px 0 #fff9e9)}
.bag-missing{display:grid;place-items:center;width:41px;height:43px;border:1px solid #bda370;color:#9b7b49;font:italic 27px Georgia,serif;margin-bottom:4px;background:#ddc79a77;border-radius:50% 50% 3px 3px}
.bag-sticker.locked{color:#765e4b}
.bag-foot{display:flex;justify-content:space-between;align-items:center;gap:5px;color:#7a5a35;font:italic 12px Georgia,serif;padding:7px 14px 10px 20px;border-top:1px solid #b99a6366}
.bag-foot button{font:12px Georgia,serif;padding:6px 5px;color:#61432b;background:transparent;border:1px solid #b29a67;border-radius:2px}
.bag-ribbon{position:absolute;bottom:-15px;left:calc(39% - 8px);width:15px;height:40px;z-index:3;background:linear-gradient(90deg,#662934,#a44848 40%,#793039 75%,#58272b);clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%);pointer-events:none;box-shadow:1px 1px #36231e}
.bag-nav-icon{width:20px;height:20px;vertical-align:middle;margin-right:4px;image-rendering:pixelated}
@media(max-width:480px){#modal:has(.bianca-bag){padding:6px;width:98%}.bianca-bag{padding:9px 8px 16px}.bag-tabs{gap:3px;padding:0 3px}.bag-tabs button{min-height:41px}.bag-tabs button[aria-selected=true]{min-height:45px}.bag-spread{grid-template-columns:minmax(84px,35%) minmax(0,1fr);min-height:280px}.bag-spread:after{left:35%;width:10px}.bag-ribbon{left:calc(35% - 6px);width:12px}.bag-player{padding:15px 6px 12px;gap:10px}.bag-player:before{inset:6px 5px}.bag-player:after{inset:6px 5px;height:calc(100% - 12px)}.bag-heading h2{font-size:clamp(15px,4.3vw,19px);overflow-wrap:normal}.bag-heading .bag-icon{height:24px;width:24px}.bag-portrait{width:85%;min-height:125px;padding:8px 1px}.bag-player .bag-bianca{height:clamp(112px,31vw,155px);max-width:98%}.bag-page{padding:13px 9px 7px;max-height:min(50dvh,390px)}.bag-page h3{font-size:clamp(15px,4.4vw,20px);margin-bottom:7px}.bag-row{grid-template-columns:30px minmax(0,1fr) auto;gap:5px;min-height:48px}.bag-row strong{font-size:12px}.bag-row small{font-size:10px}.bag-icon{height:29px;width:29px}.bag-count{font-size:11px;padding:4px 2px}.bag-use{padding:5px 3px;font-size:10px}.bag-stickers{gap:5px}.bag-sticker{min-height:80px;padding:6px 2px}.bag-sticker strong{font-size:11px;overflow-wrap:anywhere}.bag-sticker small{font-size:10px}.bag-sticker.unlocked .bag-icon{width:40px;height:40px}.bag-foot{padding:6px 7px 8px;font-size:10px}.bag-foot button{font-size:10px;padding:6px 3px}.bag-empty{font-size:13px}.bag-progress{font-size:11px}}
@media(max-height:450px) and (min-width:481px){.bag-spread{min-height:200px}.bag-player .bag-bianca{height:105px}.bag-portrait{min-height:0}.bag-page{max-height:42dvh}.bag-player{gap:5px;padding:12px 9px}.bag-heading h2{font-size:19px}.bag-heading .bag-icon{height:20px;width:20px}}
@media(prefers-reduced-motion:no-preference){.bianca-bag{animation:bagOpen .18s ease-out}@keyframes bagOpen{from{opacity:.35;transform:scale(.98)}to{opacity:1;transform:scale(1)}}}
`;document.head.append(styles);
let tab=0;
function open(i=0){
 tab=Math.max(0,Math.min(3,Number(i)||0));const pages=[usables,rewards,peoplePage,produce];
 show('<section class="bianca-bag"><div class="bag-tabs" role="tablist" aria-label="Bag categories">'+labels.map((label,j)=>'<button type="button" id="bag-tab-'+j+'" role="tab" aria-selected="'+(tab===j)+'" aria-controls="bag-page" onclick="Bag.open('+j+')">'+label+'</button>').join('')+'</div><div class="bag-spread"><aside class="bag-player"><div class="bag-heading"><h2>'+icon(pixel('bag'))+'Bianca’s<br>bag</h2></div><div class="bag-portrait"><img class="bag-bianca" src="sprite-Bianca.png" alt="Bianca, full body"><div class="bag-floor" aria-hidden="true"></div></div><span class="bag-gold">◉ '+esc(Number(s.gold||0).toLocaleString())+' gold</span></aside><div class="bag-leaf"><section id="bag-page" class="bag-page" role="tabpanel" aria-labelledby="bag-tab-'+tab+'"><h3>'+['In your bag','Your rewards','People you’ve met','Harvest sticker book'][tab]+'</h3>'+pages[tab]()+'</section><div class="bag-foot"><span>Page '+(tab+1)+' of 4</span><button type="button" onclick="Simple.discoveries()">Discoveries</button></div></div><span class="bag-ribbon" aria-hidden="true"></span></div></section>');
}
window.Bag={open,markMet,recordHarvest,registerResident(name,img,place){if(!names.has(name)){names.add(name);residents.push([name,img,place]);}}};
const nav=document.querySelector('nav button[onclick="Simple.collection()"]');
if(nav){nav.innerHTML='<img class="bag-nav-icon" src="'+pixel('bag')+'" alt="">Bag';nav.setAttribute('aria-label','Open Bianca’s bag');}
inventory=()=>open();Simple.collection=()=>open();
})();
