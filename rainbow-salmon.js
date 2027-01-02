/* Sunday resident and persistent 12-hour rainbow power. */
(() => {
  'use strict';
  const NAME = 'Gay rainbow salmon';
  const BRIDGE = [358, 346], WATER = [362, 408];
  const HOURS = 12 * 60 * 60 * 1000;
  const preview = location.pathname.includes('/dev/') && new URLSearchParams(location.search).get('previewSalmon') === '1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const londonDate = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short'
  });
  const questions = [
    { question: 'In which year was the original rainbow Pride flag first flown in San Francisco?',
      options: ['1969', '1972', '1978', '1984'], answer: 2,
      fact: 'In 1978, Gilbert Baker, Lynn Segerblom, James McNamara and other volunteers created the original eight-colour flag.',
      source: 'https://americanhistory.si.edu/explore/stories/reading-rainbow-origins-pride-symbol' },
    { question: 'In which year did the first official UK Pride march take place in London?',
      options: ['1972', '1967', '1982', '1991'], answer: 0,
      fact: 'The march took place on 1 July 1972, as part of the movement for LGBTQ+ liberation.',
      source: 'https://lordslibrary.parliament.uk/pride-in-the-uk-50-years/' },
    { question: 'In which city did the 1969 Stonewall uprising take place?',
      options: ['London', 'San Francisco', 'Chicago', 'New York City'], answer: 3,
      fact: 'The uprising began at the Stonewall Inn in New York City in June 1969, becoming a landmark in the fight for LGBTQ+ rights.',
      source: 'https://www.londonmuseum.org.uk/collections/london-stories/how-london-pride-began/' },
    { question: 'How many stripes did the original 1978 rainbow Pride flag have?',
      options: ['Six', 'Eight', 'Five', 'Seven'], answer: 1,
      fact: 'The original flag had eight colours, including pink and turquoise.',
      source: 'https://americanhistory.si.edu/explore/stories/reading-rainbow-origins-pride-symbol' }
  ];
  let cachedAt = -Infinity, cachedDate;
  function dateAt(ms = Date.now()) {
    const parts = Object.fromEntries(londonDate.formatToParts(ms).map(p => [p.type, p.value]));
    const day = Date.UTC(+parts.year, +parts.month - 1, +parts.day);
    const week = Math.floor((day - Date.UTC(2027, 0, 3)) / 604800000);
    return { sunday: parts.weekday === 'Sun', key: parts.year + '-' + parts.month + '-' + parts.day, week };
  }
  function currentDay() {
    const now = Date.now();
    if (!cachedDate || now < cachedAt || now - cachedAt >= 1000) {
      cachedAt = now; cachedDate = dateAt(now);
    }
    return preview ? { ...cachedDate, sunday: true, key: 'preview:' + cachedDate.key, week: 0 } : cachedDate;
  }
  function power() {
    return s.rainbowSalmon && typeof s.rainbowSalmon === 'object' && !Array.isArray(s.rainbowSalmon) ? s.rainbowSalmon : {};
  }
  function active() { return Number.isFinite(power().until) && Date.now() < power().until; }
  function near() {
    return s.started && !room && !s.roryMode && currentDay().sunday &&
      Math.hypot(ax - BRIDGE[0], ay - BRIDGE[1]) <= 57;
  }
  function nowQuestion(day) { return questions[((day.week % questions.length) + questions.length) % questions.length]; }
  function claimed(day) { return power()[preview ? 'previewClaim' : 'lastClaim'] === day.key; }

  // A single original, transparent pixel sprite; also used in the resident card.
  const sprite = document.createElement('canvas'); sprite.width = 32; sprite.height = 18;
  const g = sprite.getContext('2d');
  const outline = '#35253f';
  const colors = ['#a761db','#5b81eb','#59bcd0','#78c87c','#f1d365','#f3a05b','#ee6d7c'];
  const dot = (x,y,w,h,c) => { g.fillStyle=c;g.fillRect(x,y,w,h); };
  // Tail and fins.
  dot(0,3,3,12,outline); dot(3,5,3,8,outline); dot(6,7,4,4,outline);
  dot(1,4,2,10,'#a761d0'); dot(3,6,3,6,'#6c8ad9'); dot(6,8,3,2,'#6aade2');
  dot(12,2,8,3,outline);dot(14,0,4,2,outline);dot(13,2,6,2,'#b6d66c');dot(15,1,2,1,'#e9d474');
  dot(13,13,7,4,outline);dot(15,14,4,2,'#68a9cd');
  // Streamlined silver-rainbow body, with a rounded salmon head.
  const silhouette = [[7,6,11],[8,5,12],[9,4,13],[10,4,13],[11,3,14],[12,3,14],[13,3,14],[14,3,14],[15,3,14],[16,3,14],[17,3,14],[18,3,14],[19,3,14],[20,3,14],[21,3,14],[22,4,13],[23,4,13],[24,4,13],[25,5,12],[26,5,12],[27,6,12],[28,6,11],[29,7,11],[30,8,10]];
  for(const [x,top,bottom] of silhouette) {
    dot(x,top,1,bottom-top+1,outline);
    if(x===30)continue;
    const c=colors[Math.min(6,Math.floor((x-7)/3.3))];
    dot(x,top+1,1,bottom-top-1,c);
    if(bottom-top>5) {
      dot(x,top+1,1,1,'#f8e5c8');
      dot(x,bottom-1,1,1,'#a3c5cc');
    }
  }
  dot(11,7,2,1,'#d3e7ec');dot(15,6,1,1,'#fff0c5');dot(18,8,2,1,'#f9f4db');
  dot(22,8,1,3,'#a6576d');dot(25,7,3,3,'#fff4d9');dot(26,7,2,2,outline);dot(26,7,1,1,'#fff5ee');
  dot(29,10,2,1,outline);dot(18,10,4,2,outline);dot(18,10,3,1,'#f4d18c');
  const portrait = sprite.toDataURL('image/png');

  let enteredAt = null;
  function drawVillage() {
    if(!near()) { enteredAt = null; return; }
    const now = performance.now();
    if(enteredAt===null) enteredAt=now;
    const t = ((now-enteredAt)%2100)/2100;
    const jumping = reduced.matches || t<.76;
    const p = reduced.matches ? .43 : Math.min(1,t/.76);
    const lift = reduced.matches ? 13 : Math.sin(p*Math.PI)*23;
    const drift = (p-.5)*19;
    const [wx,wy] = WATER;
    ctx.save();ctx.imageSmoothingEnabled=false;
    // Ripples and little droplets remain anchored in the river.
    ctx.strokeStyle='#a6d7ef';ctx.lineWidth=1.4;ctx.globalAlpha=.72;
    ctx.beginPath();ctx.ellipse(wx,wy+2,9+(reduced.matches?3:Math.sin(t*Math.PI)*11),3.2,0,0,Math.PI*2);ctx.stroke();
    ctx.globalAlpha=1;
    if(jumping){
      ctx.save();ctx.translate(wx+drift,wy-lift-6);ctx.rotate(reduced.matches?-.12:(p-.5)*.78);
      ctx.drawImage(sprite,-18,-10,36,20);ctx.restore();
    }
    if(!reduced.matches&&(p<.19||p>.77)) {
      const phase=p<.19?p/.19:(p-.77)/.23;
      ctx.fillStyle='#e0f6ff';
      for(let j=0;j<6;j++){const a=(j-2.5)*5;ctx.fillRect(wx+a*phase,wy-3-Math.sin(phase*Math.PI)*(7+j%3*3),2,2);}
    }
    const bx=wx,by=wy-55;
    ctx.fillStyle='#282235ee';ctx.fillRect(bx-19,by-8,38,15);
    ctx.strokeStyle='#e6c391';ctx.lineWidth=.8;ctx.strokeRect(bx-19,by-8,38,15);
    ctx.fillStyle='#ffe8b8';ctx.font='bold 9px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Talk',bx,by);
    ctx.restore();
  }

  const style=document.createElement('style');
  style.textContent = '.salmon-card{padding:12px;border:3px double #b88f6d;background:linear-gradient(160deg,#342c45,#26293d);border-radius:7px;color:#f5e7cf}.salmon-intro{display:flex;align-items:center;gap:15px;min-height:85px}.salmon-intro img{width:120px;max-width:43%;height:auto;image-rendering:pixelated;flex:none}.salmon-intro h2{margin:0 0 6px;font: bold 20px Georgia,serif}.salmon-intro p{margin:0}.salmon-choices{display:grid;grid-template-columns:1fr 1fr;gap:8px}.salmon-choices button{min-height:44px}.salmon-choices button:disabled{opacity:.65}.salmon-history{border-top:1px solid #846e81;padding-top:10px;margin-top:10px}.salmon-history a{color:#d4dbe9;font-size:12px}.salmon-pride{background:linear-gradient(90deg,#ee7584,#f4b26e,#f5de83,#89d39c,#85b9ef,#b792df);height:5px;border-radius:2px;margin:10px 0}.salmon-power{display:flex;align-items:center;width:max-content;max-width:100%;gap:7px;border:1px solid #a88bb8;background:#322b40;color:#f6e8cf;border-radius:6px;padding:5px 9px;margin:0 0 8px;font-size:12px}.salmon-power[hidden]{display:none}.salmon-power i{width:20px;height:12px;flex:none;background:linear-gradient(90deg,#e77483,#e8b16e,#f2d875,#83c995,#80b3e0,#b38bd9);border-radius:2px}.salmon-success{color:#c6e9b6}.salmon-wrong{color:#f1c5a3}';
  document.head.append(style);
  const status=document.createElement('div');status.id='salmonPower';status.className='salmon-power';status.hidden=true;
  status.innerHTML='<i aria-hidden="true"></i><span></span>';
  $('hud').insertAdjacentElement('afterend',status);
  function updateStatus(){
    const on=active();status.hidden=!on;
    if(on){
      const mins=Math.max(1,Math.ceil((power().until-Date.now())/60000));
      status.lastElementChild.textContent='Rainbow power · '+Math.floor(mins/60)+'h '+String(mins%60).padStart(2,'0')+'m left';
    }
  }
  setInterval(updateStatus,1000);
  updateStatus();

  let openedDay=null;
  function stopWalking(){artRoute=[];artAction=null;held={};}
  function intro(text) {
    return '<div class="salmon-intro"><img src="'+portrait+'" alt="Rainbow salmon"><div><h2>'+NAME+'</h2><p>'+text+'</p></div></div><div class="salmon-pride" aria-hidden="true"></div>';
  }
  function finishCard(q,text){
    show('<section class="salmon-card"><small>SUNDAY RESIDENT</small>'+intro(text)+
      '<p class="salmon-success"><strong>🌈 Rainbow power!</strong> A full 12 hours of colour for Bianca.</p><div class="salmon-history"><p>'+q.fact+'</p><a href="'+q.source+'" target="_blank" rel="noopener noreferrer">Read the history</a></div></section>');
  }
  function talk() {
    if(!near()||modal.open)return;
    stopWalking();const day=currentDay();openedDay=day.key;
    window.Bag?.registerResident?.(NAME,portrait,'Town river · Sundays');
    if(!s.visits||typeof s.visits!=='object'||Array.isArray(s.visits))s.visits={};
    if(!s.visits[NAME]){s.visits[NAME]=true;save();}
    const q=nowQuestion(day);
    if(claimed(day)){
      show('<section class="salmon-card"><small>SUNDAY RESIDENT</small>'+intro('Darling, you’ve already had your rainbow this Sunday. See you next week!')+'<div class="salmon-history"><p>'+q.fact+'</p><a href="'+q.source+'" target="_blank" rel="noopener noreferrer">Read the history</a></div></section>');
      return;
    }
    show('<section class="salmon-card"><small>SUNDAY RESIDENT</small>'+intro("Hello, I'm the Gay Rainbow Salmon. Thanks for not eating me. Answer correctly and I'll grant you a superpower for 12 hours.")+
      '<p><strong>'+q.question+'</strong></p><div class="salmon-choices">'+q.options.map((o,i)=>'<button type="button" data-salmon-answer="'+i+'">'+o+'</button>').join('')+
      '</div><p id="salmonFeedback" role="status" aria-live="polite"></p></section>');
    $('content').querySelectorAll('[data-salmon-answer]').forEach(btn=>btn.onclick=()=>answer(Number(btn.dataset.salmonAnswer),btn));
  }
  function answer(i,btn){
    const day=currentDay();
    if(!modal.open||!near()||!day.sunday||openedDay!==day.key||claimed(day)){
      closeModal();toast('The salmon has gone for a swim.');return;
    }
    const q=nowQuestion(day);
    if(i!==q.answer){
      btn.disabled=true;
      const f=$('salmonFeedback');f.textContent='Not quite, darling. Try again!';f.className='salmon-wrong';return;
    }
    const until=Date.now()+HOURS;
    s.rainbowSalmon={...power(),until,[preview?'previewClaim':'lastClaim']:day.key};
    save();updateStatus();
    finishCard(q,'Correct! You’re fabulous. Go forth and be rainbow.');
  }

  const previousClick=C.onclick,previousInteract=$('interact').onclick;
  C.onclick=e=>{
    if(near()&&!modal.open){
      const b=C.getBoundingClientRect(),wx=camX+(e.clientX-b.left)*320/b.width/zoom,wy=camY+(e.clientY-b.top)*288/b.height/zoom;
      if(Math.abs(wx-WATER[0])<=30&&wy>=WATER[1]-64&&wy<=WATER[1]+8){talk();return;}
    }
    return previousClick(e);
  };
  $('interact').onclick=()=>near()&&!modal.open?talk():previousInteract();

  // Pixel-by-pixel colour overlays preserve the original silhouette, alpha and shading.
  // No dependence on CanvasRenderingContext2D.filter (not supported by some WebKit builds).
  const variants=new WeakMap();
  function rainbowFrames(im){
    if(variants.has(im))return variants.get(im);
    const list=[];
    try{
      const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;
      const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0);
      const original=cx.getImageData(0,0,cv.width,cv.height),src=original.data;
      const count=18;
      const palette=[[239,94,119],[243,163,82],[244,221,91],[92,205,127],[78,164,237],[174,120,230]];
      for(let f=0;f<count;f++){
        const out=document.createElement('canvas');out.width=cv.width;out.height=cv.height;
        const oc=out.getContext('2d'),image=oc.createImageData(out.width,out.height),d=image.data;
        for(let i=0;i<src.length;i+=4){
          const a=src[i+3];d[i+3]=a;if(!a)continue;
          const y=Math.floor((i/4)/out.width),x=(i/4)%out.width;
          const pos=((y/out.height*6+x/out.width*.6+f/count*6)%6+6)%6,base=Math.floor(pos),mix=pos-base;
          const q=palette[base],n=palette[(base+1)%6],l=(src[i]*.2126+src[i+1]*.7152+src[i+2]*.0722)/255;
          const shade=.45+.67*l,blend=l<.15?.54:.82;
          for(let c=0;c<3;c++)d[i+c]=Math.min(255,Math.round(src[i+c]*(1-blend)+(q[c]*(1-mix)+n[c]*mix)*shade*blend));
        }
        oc.putImageData(image,0,0);
        // Birthday rendering also expects image-style intrinsic dimensions.
        out.complete=true;out.naturalWidth=out.width;out.naturalHeight=out.height;
        list.push(out);
      }
    }catch(e){return [];}
    variants.set(im,list);return list;
  }
  const originalReady=readySprite;
  readySprite=function(n){
    const im=originalReady(n);
    if(n!=='Bianca'||!im||!active())return im;
    const list=rainbowFrames(im);
    return list.length?list[reduced.matches?0:Math.floor(performance.now()/180)%list.length]:im;
  };

  window.Bag?.registerResident?.(NAME,portrait,'Town river · Sundays');
  window.RainbowSalmon={near,active,drawVillage,portrait,dateAt,preview,diagnostics:()=>({
    day:currentDay(),claimed:claimed(currentDay()),until:power().until||0,active:active(),near:near()
  })};
})();
