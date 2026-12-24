/* Get the Lyrics Up — secret disco toilets, text-only mini-game.
   Starter questions use only lyric text supplied by the player for Rory's Hollow. */
(() => {
  'use strict';
  const bank = [
    { lyric: 'started a fight and broke a ____', answer: 'metatarsal' },
    { lyric: 'kicked out of the dance by the ____', answer: 'bouncer' },
    { lyric: 'since passing the ____', answer: 'parcel' },
    { lyric: 'he’s just her little ____', answer: 'rascal' },
    { lyric: 'the end bit of the ____ when you peel it', answer: 'banana' }
  ];
  const normalise = value => String(value ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
  let round = null;
  const best = () => Number.isInteger(s.lyricsBest) ? Math.max(0, Math.min(bank.length, s.lyricsBest)) : 0;
  const inDisco = () => room === 'library';
  const skin = 'background:linear-gradient(150deg,#302149,#1b1835);border:2px solid #e58acf;padding:16px;color:#fff1fe;text-align:center;box-shadow:inset 0 0 18px #e58acf33';
  const heading = '<small style="color:#96e7ec">LET’S GO OUTSIDE · DISCO TOILETS</small><h2 style="font-family:monospace;color:#ffd0ef;margin-top:8px">GET THE LYRICS UP</h2>';
  function render(body) { show('<section style="' + skin + '">' + heading + body + '</section>'); }
  function invite() {
    if (!inDisco()) return;
    round = null;
    render('<p>Can you remember the missing lyric?</p><p class="muted">5 questions · No time limit · 100 points per correct answer</p><p>Starter round: Lynks — Silly Boy</p><p>Best score: ' + best()*100 + '</p><button style="background:#623963;width:100%" onclick="LyricsQuiz.start()">Play</button>');
  }
  function start() {
    if (!inDisco()) return;
    const questions = bank.slice();
    for (let i=questions.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [questions[i],questions[j]]=[questions[j],questions[i]]; }
    round = { questions, index:0, score:0, result:null, ended:false };
    question();
  }
  function question() {
    const q=round.questions[round.index];
    const progress='<p style="color:#96e7ec;font:14px monospace">QUESTION '+(round.index+1)+' / '+round.questions.length+' · SCORE '+round.score*100+'</p>';
    const clue='<p class="muted">Lynks — Silly Boy</p><p style="font-size:21px;font-weight:bold;overflow-wrap:anywhere">“'+q.lyric+'”</p>';
    const controls=round.result===null
      ? '<form onsubmit="event.preventDefault();LyricsQuiz.submit(document.getElementById(\'lyricsGuess\').value)"><label for="lyricsGuess">Missing lyric</label><input id="lyricsGuess" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" required placeholder="Type the missing word"><div class="actions"><button type="submit" style="background:#623963">Submit</button><button type="button" onclick="LyricsQuiz.skip()">Skip</button></div></form>'
      : '<p role="status" style="color:'+(round.result==='correct'?'#a7fac4':'#ffd0a8')+'">'+(round.result==='correct'?'Correct! +100 points':round.result==='skip'?'Skipped.':'Not quite.')+'</p><p>Answer: <strong>'+q.answer+'</strong></p><button style="width:100%;background:#623963" onclick="LyricsQuiz.next()">'+(round.index===round.questions.length-1?'See results':'Next lyric')+'</button>';
    render(progress+clue+controls);
  }
  function answer(value, skip=false) {
    if (!inDisco() || !round || round.ended || round.result!==null) return;
    const guess=normalise(value);
    if (!skip&&!guess) return;
    const correct=!skip&&guess===normalise(round.questions[round.index].answer);
    if (correct) round.score++;
    round.result=correct?'correct':skip?'skip':'wrong';
    question();
  }
  function next() {
    if (!inDisco() || !round || round.ended || round.result===null) return;
    round.index++;
    if (round.index<round.questions.length) { round.result=null; question(); return; }
    round.ended=true;
    if (round.score>best()) { s.lyricsBest=round.score; save(); }
    render('<p style="font-size:30px;color:#96e7ec;font-weight:bold">'+round.score*100+' / '+round.questions.length*100+'</p><p>'+round.score+' correct out of '+round.questions.length+'</p><p>Personal best: '+best()*100+'</p><div class="actions"><button onclick="LyricsQuiz.start()">Play again</button><button onclick="closeModal()">Back to disco</button></div>');
  }
  window.LyricsQuiz={invite,start,submit:value=>answer(value),skip:()=>answer('',true),next};
  // The illustrated interior shares this array with its movement and hit-test logic.
  const spot=rooms.library.spots.find(p=>p[2]==='Dance floor');
  if (spot) { spot[2]='Get the Lyrics Up'; spot[3]=invite; }
})();
