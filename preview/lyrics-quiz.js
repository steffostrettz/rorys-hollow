/* Get the Lyrics Up — secret disco toilets, text-only mini-game.
   Starter questions use only lyric text supplied by the player for Rory's Hollow. */
(() => {
  'use strict';
  const bank = [
    { lyric: 'started a fight and broke a ____', answer: 'metatarsal' },
    { lyric: 'kicked out of the dance by the ____', answer: 'bouncer' },
    { lyric: 'since passing the ____', answer: 'parcel' },
    { lyric: 'he’s just her little ____', answer: 'rascal' },
    { lyric: 'the end bit of the ____ when you peel it', answer: 'banana' },
    {"artist":"Hyphen — I SAID WHAT I SAID","lyric":"If I see Mark Zuckerberg I'd slap him with a ____","answer":"iPad"},
    {"artist":"Hyphen — I SAID WHAT I SAID","lyric":"Tell a billionaire that no ones shedding tears on the day you're ____","answer":"dead"},
    {"artist":"Hyphen — I SAID WHAT I SAID","lyric":"Not your mother, not your father, not a single fucking ____","answer":"ex"},
    {"artist":"Hyphen — I SAID WHAT I SAID","lyric":"Fuck you, yeah I said what I said, ____","answer":"ugh"}
  ];
  const roundSize = 5;
  const grudge = { artist: 'Tool — The Grudge', lyric: '________!', hint: 'Imagine Maynard screaming for an unnecessarily long time.', answer: 'LET', bonus: true, points: 300 };
  const bonusPreview = () => new URLSearchParams(window.location?.search || '').get('lyricsBonus') === 'grudge';
  const normalise = value => String(value ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
  let round = null;
  const hyphenBank = bank.filter(q=>q.artist?.startsWith('Hyphen —'));
  const lynksBank = bank.filter(q=>!q.artist);
  const songModes = {lynks:{artist:'Lynks — Silly Boy',questions:lynksBank,key:'lyricsLynksSoloBest'},hyphen:{artist:'Hyphen — I SAID WHAT I SAID',questions:hyphenBank,key:'lyricsHyphenSoloBest'},tool:{artist:'Tool — The Grudge',questions:[grudge],key:'lyricsToolSoloBest'}};
  // Additional rounds use only the supplied lyric lines.
  const extraSongs = [
    {
      "mode": "sleepToken",
      "artist": "Sleep Token — The Offering",
      "key": "lyricsSleepTokenSoloBest",
      "questions": [
        [
          "And you are a ____, entwined with all",
          "garden"
        ],
        [
          "You are the silence on sacred ____",
          "shores"
        ],
        [
          "You've got diamonds for ____, my love",
          "teeth"
        ],
        [
          "So take a ____ of",
          "bite"
        ],
        [
          "I want to turn the ____ once again, oh",
          "page"
        ]
      ]
    },
    {
      "mode": "electricCallboy",
      "artist": "Electric Callboy — Operator Elevator",
      "key": "lyricsElectricCallboySoloBest",
      "questions": [
        [
          "I wanna show you my ____",
          "world"
        ],
        [
          "Where the ____ goes up and down",
          "beat"
        ],
        [
          "Let me open the ____",
          "door"
        ],
        [
          "Down, ____",
          "down"
        ]
      ]
    },
    {
      "mode": "arcaneRoots",
      "artist": "Arcane Roots — You Are",
      "key": "lyricsArcaneRootsSoloBest",
      "questions": [
        [
          "So let's build a ____ though I don't know how",
          "house"
        ],
        [
          "Let's make it some ____",
          "place"
        ],
        [
          "That we'll call ____",
          "home"
        ]
      ]
    },
    {
      "mode": "nickelback",
      "artist": "Nickelback — Rockstar",
      "key": "lyricsNickelbackSoloBest",
      "questions": [
        [
          "I wanna be great like Elvis without the ____",
          "tassels"
        ],
        [
          "Hire eight bodyguards that love to beat up ____",
          "assholes"
        ],
        [
          "Sign a couple autographs, so I can eat my meals for ____",
          "free"
        ],
        [
          "(I'll have the ____, ha, ha)",
          "quesadilla"
        ]
      ]
    },
    {
      "mode": "systemOfADown",
      "artist": "System of a Down — Radio/Video",
      "key": "lyricsSystemOfADownSoloBest",
      "questions": [
        [
          "They take me ____ from",
          "away"
        ],
        [
          "The strangest ____",
          "places"
        ],
        [
          "Sweet Danny and ____",
          "Lisa"
        ]
      ]
    },
    {
      "mode": "architects",
      "artist": "Architects — Black Lungs",
      "key": "lyricsArchitectsSoloBest",
      "questions": [
        [
          "You wanna make your Hell a ____?",
          "reality"
        ],
        [
          "Black lungs for the young if they dare to ____",
          "breathe"
        ],
        [
          "Sure sounds like ____ to me",
          "heaven"
        ],
        [
          "You've gotta cut the roots to kill the ____",
          "weeds"
        ],
        [
          "No place to go if we don't ____",
          "believe"
        ],
        [
          "Good Lord, it's enough to plague a ____",
          "saint"
        ]
      ]
    },
    {
      "mode": "einsturzendeNeubauten",
      "artist": "Einstürzende Neubauten — Silence is Sexy",
      "key": "lyricsEinsturzendeNeubautenSoloBest",
      "questions": [
        [
          "____ is sexy",
          "Silence"
        ],
        [
          "So ____",
          "sexy"
        ],
        [
          "Silence is ____ sexy at all",
          "not"
        ]
      ]
    }
  ];
  for(const song of extraSongs) songModes[song.mode]={artist:song.artist,key:song.key,questions:song.questions.map(([lyric,answer])=>({artist:song.artist,lyric,answer}))};
  const regularModes=Object.keys(songModes).filter(mode=>mode!=='tool');
  const priorRegularModes=['lynks','hyphen','sleepToken','electricCallboy','arcaneRoots','nickelback','systemOfADown'];
  const shuffled=items=>{const result=items.slice();for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;};
  const ukDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(p=>p.type!=='literal').map(p=>p.value).join('-');
  function chooseDailySong(){
    if(bonusPreview())return 'tool';
    const day=ukDay(),old=s.lyricsRotation;
    const validRegular=mode=>regularModes.includes(mode);
    const validMode=mode=>Object.hasOwn(songModes,mode);
    const sameDay=old?.day===day;
    let cycle=old;
    const valid=sameDay&&cycle.version===2&&Number.isInteger(cycle.position)&&cycle.position>=0&&cycle.position<5&&
      (cycle.position===0||Number.isInteger(cycle.bonusAt)&&cycle.bonusAt>=0&&cycle.bonusAt<5)&&
      Array.isArray(cycle.regularQueue)&&cycle.regularQueue.every(validRegular)&&new Set(cycle.regularQueue).size===cycle.regularQueue.length&&
      (cycle.last===null||validMode(cycle.last))&&(cycle.lastRegular===null||validRegular(cycle.lastRegular))&&
      !(cycle.regularQueue.length&&cycle.regularQueue[0]===cycle.lastRegular);
    if(!valid){
      const last=sameDay&&validMode(old.last)?old.last:null;
      const lastRegular=sameDay&&validRegular(old.lastRegular)?old.lastRegular:validRegular(last)?last:null;
      let position=0,bonusAt=null;
      // Migrate the previous daily batch without forcing a repeated song or a second bonus.
      if(sameDay&&Array.isArray(old.queue)&&old.queue.length<5&&old.queue.length>0&&old.queue.every(validMode)){
        position=5-old.queue.length;
        const pending=old.queue.indexOf('tool');
        bonusAt=pending>=0?position+pending:0;
      }
      cycle={version:2,day,regularCatalog:regularModes.slice(),regularQueue:[],position,bonusAt,last,lastRegular};
    }
    // Newly added songs join the unplayed portion of today's current rotation.
    const priorCatalog=Array.isArray(cycle.regularCatalog)?cycle.regularCatalog:priorRegularModes;
    const additions=regularModes.filter(mode=>!priorCatalog.includes(mode));
    if(additions.length){
      cycle.regularQueue=shuffled([...new Set([...cycle.regularQueue,...additions])]);
      if(cycle.regularQueue[0]===cycle.lastRegular&&cycle.regularQueue.length>1){
        [cycle.regularQueue[0],cycle.regularQueue[1]]=[cycle.regularQueue[1],cycle.regularQueue[0]];
      }
    }
    cycle.regularCatalog=regularModes.slice();
    if(cycle.position===0){
      const first=cycle.last==='tool'?1:0;
      cycle.bonusAt=first+Math.floor(Math.random()*(5-first));
    }
    let chosen;
    if(cycle.position===cycle.bonusAt&&cycle.last!=='tool')chosen='tool';
    else {
      if(!cycle.regularQueue.length){
        cycle.regularQueue=shuffled(regularModes);
        if(cycle.regularQueue[0]===cycle.lastRegular&&cycle.regularQueue.length>1){
          [cycle.regularQueue[0],cycle.regularQueue[1]]=[cycle.regularQueue[1],cycle.regularQueue[0]];
        }
      }
      chosen=cycle.regularQueue.shift();
      cycle.lastRegular=chosen;
    }
    cycle.last=chosen;
    cycle.position=(cycle.position+1)%5;
    s.lyricsRotation=cycle;
    save();
    return chosen;
  }
  const bestFor = mode => {
    const {key,questions}=songModes[mode],max=questions.reduce((sum,q)=>sum+(q.points||100),0);
    const legacy=mode==='lynks'?Math.max(Number.isInteger(s.lyricsBest)&&s.lyricsBest<=5?s.lyricsBest*100:0,Number.isInteger(s.lyricsBestPoints)&&s.lyricsBestPoints<=max?s.lyricsBestPoints:0):mode==='hyphen'&&Number.isInteger(s.lyricsHyphenBest)&&s.lyricsHyphenBest<=max?s.lyricsHyphenBest:0;
    return Math.max(0,legacy,Number.isInteger(s[key])?Math.min(max,s[key]):0);
  };
  const maxFor=mode=>songModes[mode].questions.reduce((sum,q)=>sum+(q.points||100),0);
  const scoreModes=[...regularModes,'tool'];
  const rankScores=entries=>entries.sort((a,b)=>b.score-a.score || (b.score/maxFor(b.mode)-a.score/maxFor(a.mode))).slice(0,10);
  // Preserve existing personal bests as historical entries when the scorecard first appears.
  // Future entries represent completed rounds only, including zero-point rounds.
  function scoreCard(){
    const old=s.lyricsScoreCard;
    if(old?.version===1&&Array.isArray(old.entries)&&Array.isArray(old.played)){
      return {version:1,entries:rankScores(old.entries.filter(e=>e&&scoreModes.includes(e.mode)&&Number.isInteger(e.score)&&e.score>=0&&e.score<=maxFor(e.mode))),played:[...new Set(old.played.filter(mode=>scoreModes.includes(mode)))]};
    }
    const played=scoreModes.filter(mode=>bestFor(mode)>0);
    return {version:1,played,entries:rankScores(played.map(mode=>({mode,score:bestFor(mode)})))};
  }
  function recordScore(mode,score){
    const card=scoreCard();
    if(!card.played.includes(mode))card.played.push(mode);
    card.entries=rankScores([...card.entries,{mode,score}]);
    s.lyricsScoreCard=card;
    if(score>bestFor(mode))s[songModes[mode].key]=score;
    save();
  }
  const inDisco = () => room === 'library';
  const skin = 'background:linear-gradient(150deg,#302149,#1b1835);border:2px solid #e58acf;padding:16px;color:#fff1fe;text-align:center;box-shadow:inset 0 0 18px #e58acf33';
  const heading = '<small style="color:#96e7ec">LET’S GO OUTSIDE · DISCO TOILETS</small><h2 style="font-family:monospace;color:#ffd0ef;margin-top:8px">GET THE LYRICS UP</h2>';
  function render(body) { show('<section style="' + skin + '">' + heading + body + '</section>'); }
  const scoreLine='display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;text-align:left;padding:10px 7px;border-bottom:1px solid #e58acf44;overflow-wrap:anywhere';
  function highScores(tab='top'){
    if(!inDisco() || (round&&!round.ended))return;
    const card=scoreCard();
    const songs=tab==='songs';
    const perfect=scoreModes.filter(mode=>bestFor(mode)===maxFor(mode)).length;
    const tabs='<div class="actions" style="justify-content:center;margin:12px 0"><button aria-pressed="'+(!songs)+'" style="background:'+(!songs?'#623963':'#30283e')+'" onclick="LyricsQuiz.highScores()">Top 10</button><button aria-pressed="'+songs+'" style="background:'+(songs?'#623963':'#30283e')+'" onclick="LyricsQuiz.highScores(\'songs\')">Personal bests</button></div>';
    const rows=songs?scoreModes.map(mode=>{
      const best=bestFor(mode),max=maxFor(mode),played=card.played.includes(mode)||best>0;
      return '<div style="'+scoreLine+'"><div><strong>'+songModes[mode].artist+'</strong><br><small style="color:'+(best===max?'#a7fac4':'#b9c9c9')+'">'+(best===max?'✓ 100% complete':played?Math.round(best/max*100)+'% correct':'Not played yet')+'</small></div><strong style="color:#96e7ec;white-space:nowrap">'+(played?best+' / '+max:'— / '+max)+'</strong></div>';
    }).join(''):card.entries.map((entry,i)=>'<div style="'+scoreLine+'"><div><strong style="color:#ffd0ef">#'+(i+1)+'</strong> '+songModes[entry.mode].artist+'<br><small>'+(entry.score===maxFor(entry.mode)?'✓ Perfect round':Math.round(entry.score/maxFor(entry.mode)*100)+'% correct')+'</small></div><strong style="color:#96e7ec;white-space:nowrap">'+entry.score+' / '+maxFor(entry.mode)+'</strong></div>').join('');
    render('<h3 style="color:#ffd0ef;margin:10px 0">HIGH SCORES</h3><p style="color:#a7fac4;font-weight:bold">'+perfect+' / '+scoreModes.length+' songs perfected</p>'+tabs+(songs?'<p class="muted">Your best score for each song.</p>':'<p class="muted">Your 10 highest-scoring rounds, ranked by points.</p>')+'<div style="border-top:1px solid #e58acf44">'+(rows||'<p class="muted">No scores yet. Play a round to get on the board!</p>')+'</div><div class="actions" style="margin-top:14px"><button onclick="LyricsQuiz.start()" style="background:#623963">Play</button><button onclick="LyricsQuiz.invite()">Back</button></div>');
  }
  function invite() {
    if (!inDisco()) return;
    round = null;
    render('<p>Can you remember the missing lyric?</p><p class="muted">One song per round · No time limit</p><button style="background:#623963;width:100%" onclick="LyricsQuiz.start()">Play</button><button style="width:100%;margin-top:8px" onclick="LyricsQuiz.highScores()">View High Scores</button>');
  }
  function start() {
    if (!inDisco()) return;
    const mode=chooseDailySong();
    const questions=songModes[mode].questions.slice();
    for (let i=questions.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [questions[i],questions[j]]=[questions[j],questions[i]]; }
    round={mode,regularCount:questions.length,questions,index:0,score:0,correct:0,result:null,ended:false};
    question();
  }
  function question() {
    const q=round.questions[round.index];
    const progress='<p style="color:#96e7ec;font:14px monospace">'+(q.bonus?'RARE BONUS ROUND · 300 POINTS':'QUESTION '+(round.index+1)+' / '+round.regularCount)+' · SCORE '+round.score+'</p>';
    const clue='<p class="muted">'+(q.artist||'Lynks — Silly Boy')+'</p><p style="font-size:21px;font-weight:bold;overflow-wrap:anywhere">“'+q.lyric+'”</p>'+(q.hint?'<p class="muted">'+q.hint+'</p>':'');
    const controls=round.result===null
      ? '<form onsubmit="event.preventDefault();LyricsQuiz.submit(document.getElementById(\'lyricsGuess\').value)"><label for="lyricsGuess">Missing lyric</label><input id="lyricsGuess" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" required placeholder="Type the missing word"><div class="actions"><button type="submit" style="background:#623963">Submit</button><button type="button" onclick="LyricsQuiz.skip()">Skip</button></div></form>'
      : '<p role="status" style="color:'+(round.result==='correct'?'#a7fac4':'#ffd0a8')+'">'+(round.result==='correct'?(q.bonus?'Correct! +300 points. Congratulations. Your lungs are now fucked.':'Correct! +100 points'):round.result==='skip'?'Skipped.':'Not quite.')+'</p><p>Answer: <strong>'+q.answer+'</strong></p><button style="width:100%;background:#623963" onclick="LyricsQuiz.next()">'+(round.index===round.questions.length-1?'See results':round.questions[round.index+1].bonus?'Bonus lyric!':'Next lyric')+'</button>';
    render(progress+clue+controls);
  }
  function answer(value, skip=false) {
    if (!inDisco() || !round || round.ended || round.result!==null) return;
    const guess=normalise(value);
    if (!skip&&!guess) return;
    const q=round.questions[round.index];
    const correct=!skip&&(q.bonus?/^l+e+t+$/.test(guess):guess===normalise(q.answer));
    if (correct) { round.score+=q.points||100; round.correct++; }
    round.result=correct?'correct':skip?'skip':'wrong';
    question();
  }
  function next() {
    if (!inDisco() || !round || round.ended || round.result===null) return;
    round.index++;
    if (round.index<round.questions.length) { round.result=null; question(); return; }
    round.ended=true;
    const hyphen=round.mode==='hyphen';
    recordScore(round.mode,round.score);
    const celebration=hyphen?'<canvas id="hyphenForest" width="320" height="180" role="img" aria-label="Bianca crowd surfing above a dancing crowd in a forest lit with fairy lights" style="width:100%;height:auto;aspect-ratio:16/9;image-rendering:pixelated;border:2px solid #e6c881;box-shadow:none;border-radius:0;background:#151d2f"></canvas><p style="color:#fce1a3;font-weight:bold">Congrats! Battering ram crowd surf unlocked</p>':'';
    render(celebration+'<p style="font-size:30px;color:#96e7ec;font-weight:bold">'+round.score+' / '+round.questions.reduce((sum,q)=>sum+(q.points||100),0)+'</p><p>'+round.correct+' correct out of '+round.questions.length+'</p><p>Personal best: '+bestFor(round.mode)+'</p>'+(round.score===maxFor(round.mode)?'<p style="color:#a7fac4;font-weight:bold">✓ 100% complete</p>':'')+'<div class="actions"><button onclick="LyricsQuiz.start()">Play again</button><button onclick="LyricsQuiz.highScores()">View High Scores</button><button onclick="closeModal()">Back to disco</button></div>');
    if(hyphen) forestCelebration();
  }
  // A tiny original pixel-art forest concert cutscene, using the existing Bianca sprite.
  function forestCelebration(){
    const canvas=document.getElementById('hyphenForest');
    if(!canvas)return;
    const c=canvas.getContext('2d'); if(!c)return;
    const sprite=typeof spriteArt!=='undefined'?spriteArt.Bianca:null;
    const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const startTime=performance.now(), W=320,H=180;
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
    const poly=(pts,color)=>{c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill();};
    const line=(x,y,x2,y2,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(Math.round(x),Math.round(y));c.lineTo(Math.round(x2),Math.round(y2));c.stroke();};
    const skinTones=['#f7bc96','#c98a69','#e5aa80','#985d4b','#f3cfac','#ad765c'];
    const tops=['#6e4f85','#203c4a','#a55762','#49465e','#31686b','#a67a4e','#33293e'];
    const audience=(x,y,i,time,back=false,surfX=160)=>{
      const size=back?0.72:1, bounce=Math.round(Math.sin(time*3+i*1.9)*2);
      const skin=skinTones[i%skinTones.length], top=tops[i%tops.length], hair=['#332334','#402a31','#c69358','#151824','#71494a'][i%5];
      const yy=y+bounce, support=Math.abs(x-surfX)<43;
      rect(x-7*size,yy-4*size,14*size,22*size,top);
      rect(x-4*size,yy-13*size,8*size,10*size,skin);
      rect(x-5*size,yy-15*size,10*size,4*size,hair);
      rect(x-5*size,yy-13*size,2*size,6*size,hair);
      const armY=support?yy-37*size:yy-(17+Math.sin(time*4+i)*7)*size;
      const handL=x-11*size,handR=x+11*size;
      line(x-5*size,yy,handL,armY,skin,3*size);
      line(x+5*size,yy,handR,armY+2,skin,3*size);
      rect(handL-2,armY-1,4,3,skin);rect(handR-2,armY+1,4,3,skin);
      rect(handL-1,armY+4,3,2,'#eb87cc');
    };
    function draw(now){
      if(!canvas.isConnected||!modal.open)return;
      const t=reduce?0:(now-startTime)/1000;
      c.imageSmoothingEnabled=false;
      rect(0,0,W,H,'#121b31');rect(0,25,W,88,'#22364a');rect(0,106,W,74,'#1c3335');
      // Distant trees and staggered trunks, with an open clearing in the middle.
      for(let i=0;i<23;i++){const x=i*15-5,h=45+(i*29%43);poly([[x,18],[x-16,h],[x-10,h],[x-21,h+25],[x+21,h+25],[x+10,h],[x+16,h]],i%2?'#263c45':'#293e4a');rect(x-1,h+15,3,31,'#25303a');}
      for(const [x,h,w] of [[5,102,48],[38,84,35],[76,63,28],[247,70,31],[286,92,42],[318,112,52]]){
        rect(x-4,h-5,8,66,'#554340');rect(x-2,h-5,2,64,'#73514a');
        poly([[x,-17],[x-w/2,32],[x-w/3,32],[x-w*.7,64],[x-w*.42,64],[x-w*.72,h],[x+w*.72,h],[x+w*.42,64],[x+w*.7,64],[x+w/3,32],[x+w/2,32]],'#173b3c');
        poly([[x,-13],[x-w*.42,29],[x+2,25],[x+w*.36,30],[x,5]],'#2c5550');
      }
      // Warm overhead strings of lights and a subtle stage-light glow.
      for(let i=0;i<2;i++){
        for(let x=0;x<W;x+=4){const y=12+i*20+Math.sin(x/W*Math.PI)*18;rect(x,y,4,1,'#77684e');}
        for(let x=4;x<W;x+=17){const y=14+i*20+Math.sin(x/W*Math.PI)*18,col=['#ffd88d','#ef99bd','#92dbd6'][(Math.floor(x/17)+i)%3];rect(x-2,y-2,6,6,'#574b54');rect(x-1,y-1,4,4,col);rect(x,y,2,2,'#fff2bf');}
      }
      poly([[148,30],[104,120],[193,120]],'#334456');poly([[188,30],[142,120],[248,120]],'#3b405a');
      for(let i=0;i<30;i++){const x=(i*47+13)%W,y=59+(i*23)%65;rect(x,y,1,1,i%3?'#b69c74':'#e5aa8e')}
      const surfX=160+Math.sin(t*.9)*40,surfY=96+Math.sin(t*2.8)*2;
      for(let i=0;i<23;i++)audience(i*15-3,125,i,t,true,surfX);
      for(let i=0;i<16;i++)audience(i*21+2,138,i+7,t,false,surfX);
      if(sprite&&sprite.complete&&sprite.naturalWidth){
        const h=84,w=h*sprite.naturalWidth/sprite.naturalHeight;
        c.save();c.translate(Math.round(surfX),Math.round(surfY));c.rotate(-Math.PI/2+Math.sin(t*2)*.08);c.drawImage(sprite,-w/2,-h/2,w,h);c.restore();
      }else{
        // Render a recognizable temporary silhouette until the original sprite finishes loading.
        rect(surfX-35,surfY-7,17,13,'#d8b17c');rect(surfX-29,surfY-4,10,8,'#f2c3a8');rect(surfX-12,surfY-6,29,12,'#4e5150');rect(surfX+17,surfY-5,24,9,'#2c3038');
      }
      for(let i=0;i<15;i++)audience(i*23-7,168,i+15,t,false,surfX);
      for(let i=0;i<12;i++){const x=(i*47+Math.sin(t+i)*12+W)%W,y=76+((i*31+t*9)%78);rect(x,y,2,2,['#ffcc72','#ef8fba','#8ed9d1'][i%3]);}
      if(!reduce)requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
  window.LyricsQuiz={invite,start,highScores,submit:value=>answer(value),skip:()=>answer('',true),next};
  // The illustrated interior shares this array with its movement and hit-test logic.
  const spot=rooms.library.spots.find(p=>p[2]==='Dance floor');
  if (spot) { spot[2]='Get the Lyrics Up'; spot[3]=invite; }
})();
