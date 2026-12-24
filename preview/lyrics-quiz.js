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
  const best = () => Math.max(
    Number.isInteger(s.lyricsBestPoints) ? Math.max(0, Math.min(roundSize*100+300, s.lyricsBestPoints)) : 0,
    Number.isInteger(s.lyricsBest) ? Math.max(0, Math.min(roundSize, s.lyricsBest))*100 : 0
  );
  const inDisco = () => room === 'library';
  const skin = 'background:linear-gradient(150deg,#302149,#1b1835);border:2px solid #e58acf;padding:16px;color:#fff1fe;text-align:center;box-shadow:inset 0 0 18px #e58acf33';
  const heading = '<small style="color:#96e7ec">LET’S GO OUTSIDE · DISCO TOILETS</small><h2 style="font-family:monospace;color:#ffd0ef;margin-top:8px">GET THE LYRICS UP</h2>';
  function render(body) { show('<section style="' + skin + '">' + heading + body + '</section>'); }
  function invite() {
    if (!inDisco()) return;
    round = null;
    render('<p>Can you remember the missing lyric?</p><p class="muted">5 questions · No time limit · 100 points per correct answer</p><p>Random lyrics from Lynks and Hyphen</p><p class="muted">Rare bonus questions can appear!</p><p>Best score: ' + best() + '</p><button style="background:#623963;width:100%" onclick="LyricsQuiz.start()">Play</button>');
  }
  function start() {
    if (!inDisco()) return;
    const pool = bank.slice();
    for (let i=pool.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]]; }
    const questions = pool.slice(0,roundSize);
    // Keep both artists represented while the starter bank is small.
    if (questions.every(q=>!q.artist)) questions[roundSize-1]=pool.find(q=>q.artist);
    if (bonusPreview() || Math.random()<0.2) questions.push(grudge);
    round = { questions, index:0, score:0, correct:0, result:null, ended:false };
    question();
  }
  function question() {
    const q=round.questions[round.index];
    const progress='<p style="color:#96e7ec;font:14px monospace">'+(q.bonus?'RARE BONUS QUESTION · 300 POINTS':'QUESTION '+(round.index+1)+' / '+roundSize)+' · SCORE '+round.score+'</p>';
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
    if (round.score>best()) { s.lyricsBestPoints=round.score; save(); }
    render('<p style="font-size:30px;color:#96e7ec;font-weight:bold">'+round.score+' / '+round.questions.reduce((sum,q)=>sum+(q.points||100),0)+'</p><p>'+round.correct+' correct out of '+round.questions.length+'</p><p>Personal best: '+best()+'</p><div class="actions"><button onclick="LyricsQuiz.start()">Play again</button><button onclick="closeModal()">Back to disco</button></div>');
  }
  window.LyricsQuiz={invite,start,submit:value=>answer(value),skip:()=>answer('',true),next};
  // The illustrated interior shares this array with its movement and hit-test logic.
  const spot=rooms.library.spots.find(p=>p[2]==='Dance floor');
  if (spot) { spot[2]='Get the Lyrics Up'; spot[3]=invite; }
})();
