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
#modal:has(.bianca-bag){width:min(96%,660px);max-height:90dvh;padding:12px;border:3px solid #b89863;border-radius:0;background:#302b32;color:#f7e9cb;box-shadow:0 0 0 3px #493c3b,0 0 0 5px #9d825b,0 14px 40px #000a;overflow:auto}
#modal:has(.bianca-bag)>button{margin-top:10px!important;border:2px solid #947551;border-radius:0;background:#534439;padding:9px}
.bianca-bag{font-family:Georgia,serif;border:2px solid #8c704b;background:#342e35;padding:8px;box-shadow:inset 0 0 0 2px #201e26}
.bag-heading{display:flex;align-items:center;justify-content:space-between;padding:3px 4px 10px;gap:8px}
.bag-heading h2{font:bold clamp(18px,5vw,25px) Georgia;margin:0;color:#f2d7a1;display:flex;align-items:center;gap:7px}
.bag-heading img{width:32px;height:32px;image-rendering:pixelated}
.bag-gold{white-space:nowrap;color:#f3ce80;font-weight:bold;font-size:13px}
.bag-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;margin:0 0 4px}
.bag-tabs button{min-width:0;padding:10px 1px;font:bold clamp(11px,3vw,15px) Georgia;border:2px solid #967b58;border-radius:0;background:#50423d;color:#e5cdaa}
.bag-tabs button[aria-selected=true]{background:#e7d3a8;color:#372b2c;border-color:#e6c58a;box-shadow:inset 0 -3px #ad885a}
.bag-spread{display:grid;grid-template-columns:minmax(82px,32%) minmax(0,1fr);min-height:300px;border:3px solid #b79760;background:#dfcea9;box-shadow:inset 0 0 0 2px #b4976a;color:#392c2c}
.bag-player{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;gap:9px;padding:9px 3px;background:repeating-linear-gradient(0deg,#34444a 0px,#34444a 24px,#35464c 24px,#35464c 48px);border-right:4px double #9b7950;color:#f5e4bf}
.bag-player .bag-bianca{height:clamp(132px,37vw,248px);max-width:94%;width:auto;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(3px 4px 0 #1f2930)}
.bag-player strong{font-size:15px;letter-spacing:1px}
.bag-player .bag-floor{width:75%;height:5px;background:#26343b;box-shadow:0 3px #4d5855}
.bag-page{min-width:0;padding:10px 8px;max-height: min(55dvh,390px);overflow-y:auto;overscroll-behavior:contain;scrollbar-color:#96764f #dbca9e;background:repeating-linear-gradient(0deg,#e5d5ad 0px,#e5d5ad 26px,#e2d0a6 26px,#e2d0a6 27px)}
.bag-page h3{font:bold clamp(16px,4vw,21px) Georgia;margin:1px 0 9px;color:#533c32;border-bottom:2px solid #b49970;padding-bottom:7px}
.bag-row{display:grid;grid-template-columns:36px minmax(0,1fr) auto;gap:7px;align-items:center;border-bottom:1px dashed #ad956d;min-height:58px;padding:5px 0;overflow-wrap:anywhere}
.bag-row strong,.bag-sticker strong{font-size:clamp(12px,3.5vw,15px);display:block;line-height:1.14}
.bag-row small,.bag-sticker small{font:11px Georgia;color:#6c5444;display:block;margin-top:3px}
.bag-icon{height:36px;width:36px;object-fit:contain;image-rendering:pixelated}
.bag-count{font: bold 12px Georgia;background:#bfa577;color:#3e2d25;padding:5px 4px;border:1px solid #94744d}
.bag-use{padding:6px;font-size:12px;border-radius:0;border-color:#806849;background:#695a3d}
.bag-empty{font:14px/1.5 Georgia;color:#6b5042}
.bag-progress{font:12px Georgia;margin-bottom:10px;color:#6b4d3f}
.bag-stickers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.bag-sticker{min-width:0;display:flex;align-items:center;flex-direction:column;text-align:center;background:#eadbb8;border:1px dashed #aa9063;padding:7px 2px;min-height:92px;justify-content:center}
.bag-sticker.unlocked{background:#f4e6c3;border:2px solid #a78b59;box-shadow:1px 2px #bba37a;transform:rotate(-1deg)}
.bag-sticker.unlocked .bag-icon{width:45px;height:45px;filter:drop-shadow(2px 2px 0 #fff9e9)}
.bag-missing{display:grid;place-items:center;width:40px;height:42px;border:1px dashed #b29c75;color:#a18a62;font-size:27px;margin-bottom:4px;background:#d9c7a0}
.bag-sticker.locked{color:#765e4b}
.bag-foot{margin-top:8px;display:flex;justify-content:space-between;align-items:center;color:#cdb591;font-size:11px;padding:0 2px}
.bag-foot button{font:12px Georgia;padding:6px 8px;background:#4e423d;border:1px solid #967b58;border-radius:0}
.bag-nav-icon{width:20px;height:20px;vertical-align:middle;margin-right:4px;image-rendering:pixelated}
@media(max-width:390px){#modal:has(.bianca-bag){padding:7px}.bianca-bag{padding:5px}.bag-page{padding:7px 5px}.bag-row{grid-template-columns:29px minmax(0,1fr) auto;gap:4px}.bag-icon{height:29px;width:29px}.bag-sticker strong{font-size:11px}.bag-sticker small{font-size:10px}}
@media(prefers-reduced-motion:no-preference){.bianca-bag{animation:bagOpen .18s ease-out}@keyframes bagOpen{from{opacity:.35;transform:scale(.98)}to{opacity:1;transform:scale(1)}}}
`;document.head.append(styles);
let tab=0;
function open(i=0){
 tab=Math.max(0,Math.min(3,Number(i)||0));const pages=[usables,rewards,peoplePage,produce];
 show('<section class="bianca-bag"><div class="bag-heading"><h2>'+icon(pixel('bag'))+'Bianca’s bag</h2><span class="bag-gold">◉ '+esc(Number(s.gold||0).toLocaleString())+' gold</span></div><div class="bag-tabs" role="tablist" aria-label="Bag categories">'+labels.map((label,j)=>'<button type="button" id="bag-tab-'+j+'" role="tab" aria-selected="'+(tab===j)+'" aria-controls="bag-page" onclick="Bag.open('+j+')">'+label+'</button>').join('')+'</div><div class="bag-spread"><aside class="bag-player"><img class="bag-bianca" src="sprite-Bianca.png" alt="Bianca, full body"><div class="bag-floor"></div><strong>Bianca</strong></aside><section id="bag-page" class="bag-page" role="tabpanel" aria-labelledby="bag-tab-'+tab+'"><h3>'+['In your bag','Your rewards','People you’ve met','Harvest sticker book'][tab]+'</h3>'+pages[tab]()+'</section></div><div class="bag-foot"><span>Page '+(tab+1)+' of 4</span><button type="button" onclick="Simple.discoveries()">Discoveries</button></div></section>');
}
window.Bag={open,markMet,recordHarvest};
const nav=document.querySelector('nav button[onclick="Simple.collection()"]');
if(nav){nav.innerHTML='<img class="bag-nav-icon" src="'+pixel('bag')+'" alt="">Bag';nav.setAttribute('aria-label','Open Bianca’s bag');}
inventory=()=>open();Simple.collection=()=>open();
})();
