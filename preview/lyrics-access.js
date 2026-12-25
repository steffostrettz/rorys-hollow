/* Accessible, room-scoped shortcuts for the secret disco and lyric arcade.
   The existing scene artwork, hit targets and secret entrance remain intact. */
(() => {
  'use strict';
  const world=document.getElementById('world'), scene=document.getElementById('sceneName');
  if(!world||!scene||!window.LyricsQuiz)return;
  const button=document.createElement('button');
  button.id='lyricsAccess';
  button.type='button';
  button.hidden=true;
  button.style.cssText='display:block;width:100%;min-height:48px;margin:8px 0 0;font-weight:700;letter-spacing:.03em;border-width:2px;touch-action:manipulation';
  button.style.display='none';
  world.insertAdjacentElement('afterend',button);
  let previous;
  function sync(){
    const id=room==='pub'?'pub':room==='library'?'library':null;
    if(id===previous)return;
    previous=id;
    button.hidden=!id;
    button.style.display=id?'block':'none';
    if(!id)return;
    if(id==='pub'){
      button.textContent='♪  Let’s Go Outside';
      button.setAttribute('aria-label','Investigate the Let’s Go Outside sign');
      button.style.background='linear-gradient(135deg,#4c302a,#2d242d)';
      button.style.borderColor='#e2b77c';
      button.style.color='#ffdeac';
      button.style.boxShadow='0 0 12px #d7a36b30';
    }else{
      button.textContent='♪  GET THE LYRICS UP · PLAY';
      button.setAttribute('aria-label','Play Get the Lyrics Up');
      button.style.background='linear-gradient(135deg,#50316c,#302650)';
      button.style.borderColor='#f29bd8';
      button.style.color='#fff1fe';
      button.style.boxShadow='0 0 14px #e58acf55,inset 0 0 12px #e58acf22';
    }
  }
  button.addEventListener('click',()=>{
    if(modal.open)return;
    if(room==='pub')enterRoom('library');
    else if(room==='library')window.LyricsQuiz.invite();
  });
  // Both entering and leaving rooms update sceneName; observation avoids replacing
  // the existing movement, drawing, interaction, or weather handlers.
  new MutationObserver(sync).observe(scene,{childList:true,characterData:true,subtree:true});
  sync();
})();
