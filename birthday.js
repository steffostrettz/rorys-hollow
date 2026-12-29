/* Bianca's one-day birthday celebration. 29 December 2026, Europe/London (GMT). */
(()=>{
'use strict';
const START=Date.UTC(2026,11,29,0,0,0), END=Date.UTC(2026,11,30,0,0,0);
const preview=document.currentScript?.dataset.birthdayPreview==='true';
const forced=preview&&new URLSearchParams(location.search).get('birthday')==='1';
const activeAt=(ms)=>ms>=START&&ms<END;
const active=()=>forced||activeAt(Date.now());
// Same approved standing Rory used by the latest village preview, without modifying his pixels.
const partyRory=new Image();partyRory.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAA4CAMAAACrIQowAAAAYFBMVEXOkXWWSTKobFc0ISHUoIpxWFG4h3HDc1d2iZyFOy20q6ZmKyHL3uc/Qk9bQjCps8nyw5+ZPyf62L3wxKb62sCSV0ctFhfqt5mraFFOKibtvKFpOTDYpYtXMyx2RDfjqo6MC2kEAAAAIHRSTlP//////////////////////wD//////////////////20NHeoAAAKXSURBVHjafZWJkqMgEIYRNJmZPWPb3OD7v+X+rZgY2RoMFqn+6BNa9fhmWPt4qO/ktQMG++Msr+kK2JTsac3cAXV4EqYOg++AwfsUNsSkNNz90AFClBGDqN7vQw9o7zPRPC/40Z07oPr7fcbISlNe5nAFHnVQ2PxXeXmg6gp8pgr1q1IKptRklL0mKkA9lQ9jFLP6ZSYyF+BrXiL/+Wmmypo/Pr7UFcgLKc1fPzXzMEyTH6+AW8gpr7VWKiV44joN8+zEx5wz87q6HkAQhEQ5p4luNHfnwUK4YCAYvBbqAJMdkQAyiXIPuDWKhChGt+pHB5RIUoq45oyK3jogUJRCykMxZ9cB017oHYpEV0CJ8bkB24m4AJF2QmTbuACToy1P865EIjVn4OZ2mWThcPUNcDQ3F+fDjzeAIr3JBaETUMm9K5D1CQiu2V82L/dq0Amg2IBXpCj6CzBET8DtgJPxBH5LERqxbmcijk69NNh4pBhAlj9LvOHErcfFaRa29M7j6nBmyHvnxgNoCsTwvORxhccbYFotTNyJuM2sce7m6NcTsFugFgYrGIkqv4AWWMsfMbxwDsBtaMBxTFp+cW/XNd/GrD9fAJ0qlNmrVeH26abB0Bb5clgh1tIhtOIGDOzcU4VUq3gNudYNSN4jpFeliQKL1OtpAyx7r1OMhzzi1rD2APyuwXAKpeSDwJXLqkJY2VcBbC2FPZvRRXlwI0c0D2bGrBKmDQEdLRSbc0T55EqyFSBgovkDqNJ9C3q0KaWMWwOyEJYAK9IG0Z/hA4yGgm0WG6u2GhasLARIcBKhloBXCDZhYU3BSr5Ikgd4UQauooBDCPa9Y0gmbUipphDqUAE8egBfNws1Icl++z8A6RaL27h++v4BqU58ThFzwLIAAAAASUVORK5CYII=';
const center=[358,275], guests=[
 {name:'Fish',x:322,y:266,h:36,color:'#b880e3'},
 {name:'Shaz',x:306,y:291,h:30,color:'#ee9a60'},
 {name:'Sarah',x:322,y:309,h:33,color:'#6faec8'},
 {name:'Steph',x:394,y:309,h:30,color:'#9a7bca'},
 {name:'Dr Nick',x:410,y:291,h:33,color:'#e4bf70'},
 {name:'Science Melon',x:401,y:266,h:29,color:'#d68baf'},
 {name:'Bianca’s Mum',x:358,y:266,h:38,color:'#e6a5d9'},
 {name:'Dragon',x:384,y:315,h:20,color:'#b880e3'}
];
const palette=['#e3a5ba','#f0bf76','#9e93d4','#8fc3c1','#e5d5be'];
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const line=(x1,y1,x2,y2,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()};
function hat(x,top,c,size=1){
 ctx.save();ctx.translate(Math.round(x),Math.round(top));ctx.scale(size,size);
 rect(-4,-2,8,2,'#49394e');rect(-3,-4,6,2,c);rect(-2,-6,4,2,c);rect(-1,-8,2,2,c);
 rect(-2,-5,1,3,'#fff0cd');rect(1,-3,2,1,'#f5dbab');rect(-1,-10,2,2,'#f5dbab');ctx.restore();
}
function balloon(x,y,c,phase){
 let dy=Math.round(Math.sin(artFrame/23+phase)*1.5),Y=y+dy;
 line(x,Y+8,x-2,y+20,'#d2b5a7');rect(x-3,Y-5,6,13,c);rect(x-5,Y-2,10,7,c);rect(x-4,Y-4,8,11,c);rect(x-3,Y-3,2,3,'#fff0d5');rect(x-1,Y+8,2,2,c);
}
function decorations(){
 // Bunting and balloons are behind the guest ring, outside the pedestrian lane.
 line(297,229,297,258,'#52394b',2);line(419,229,419,258,'#52394b',2);
 rect(296,227,4,4,'#d5a766');rect(418,227,4,4,'#d5a766');
 line(297,229,358,236,'#e8c99b');line(358,236,419,229,'#e8c99b');
 for(let i=0;i<11;i++){let x=300+i*11,y=229+Math.round((1-Math.abs(x-358)/61)*7);
  rect(x,y,8,2,palette[i%palette.length]);rect(x+1,y+2,6,2,palette[i%palette.length]);rect(x+2,y+4,4,2,palette[i%palette.length]);rect(x+3,y+6,2,1,palette[i%palette.length]);}
 for(let [x,y,j] of [[297,244,0],[305,237,1],[289,238,2],[419,244,3],[411,237,4],[427,238,0]])balloon(x,y,palette[j],j);
 // Wooden sign, gold trim, single readable greeting.
 rect(296,202,124,16,'#3f3044');rect(298,204,120,12,'#6b415d');rect(298,204,120,1,'#eac78b');rect(298,215,120,1,'#eac78b');line(299,218,297,229,'#8f6c60');line(417,218,419,229,'#8f6c60');
 ctx.fillStyle='#fff3d3';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('HAPPY BIRTHDAY BIANCA!',358,210,116);
 // Confetti lies on the brickwork; a tiny amount drifts in the air.
 for(let i=0;i<42;i++){let x=302+(i*37)%112,y=267+(i*17)%43;rect(x,y,2,1,palette[i%palette.length]);}
 for(let i=0;i<13;i++){let x=306+(i*47+Math.floor(artFrame/5))%103,y=241+(i*13+Math.floor(artFrame/4))%44;rect(x,y,1+(i%2),1,palette[i%palette.length]);}
}
const cakeRainbow=['#ed6f89','#f3a15e','#f8d86c','#83d49a','#73c8e5','#b59ae9'];
function rainbowTier(x,y,w,bandHeight){
 // A layer of vanilla frosting with little pixel drips, over six rainbow sponge layers.
 rect(x-1,y+bandHeight*6-1,w+2,2,'#665064');
 for(let i=0;i<cakeRainbow.length;i++){
  rect(x,y+i*bandHeight,w,bandHeight,cakeRainbow[i]);
 }
 rect(x,y,1,bandHeight*6,'#fff0da');
 rect(x+w-1,y,1,bandHeight*6,'#78617c');
 rect(x-1,y-2,w+2,2,'#fff0da');
 for(let i=3;i<w-2;i+=7)rect(x+i,y,2,1,'#fff0da');
}
function cakeSparkles(){
 // Offset the gentle twinkles so they shimmer independently rather than flash in unison.
 const points=[[333,245,5],[340,231,25],[345,224,47],[375,223,70],[382,238,92],[379,253,36],[332,257,65],[370,243,12]];
 for(let i=0;i<points.length;i++){
  const [x,y,phase]=points[i],glow=(1+Math.sin((artFrame+phase)*.065))/2;
  if(glow<.18)continue;
  const r=glow>.75?3:glow>.44?2:1;
  ctx.save();ctx.globalAlpha=.4+.6*glow;
  rect(x-r,y,2*r+1,1,cakeRainbow[i%cakeRainbow.length]);
  rect(x,y-r,1,2*r+1,cakeRainbow[(i+1)%cakeRainbow.length]);
  rect(x,y,1,1,'#fffdf5');
  if(r===3){rect(x-1,y-1,3,3,'#fffdf5');}
  ctx.restore();
 }
}
function cake(){
 // Preserve the existing cake footprint, table and touch target.
 ctx.save();ctx.translate(0,38);
 rect(339,263,38,3,'#795568');rect(340,253,36,13,'#644052');rect(342,258,4,10,'#704847');rect(370,258,4,10,'#704847');
 rect(335,262,46,2,'#ead4ba');rect(338,264,40,1,'#a77c9e');
 rainbowTier(337,250,42,2);
 rainbowTier(345,242,26,1);
 rainbowTier(349,234,18,1);
 // Five flickering candles and a constellation of shimmering sugar sparkles.
 for(let i=0;i<5;i++){
  const x=351+i*3;
  rect(x,227,1,5,cakeRainbow[i]);
  rect(x,225+((artFrame+i)%17<8?0:1),1,2,'#ffe29b');
 }
 cakeSparkles();ctx.restore();
}
// Original pixel-art birthday cameo, using the supplied Lynks costume references.
let lynksShow=null;
function lynksSprite(x,y,dance){
 const dark='#171922',shade='#323246',green='#74df48',lime='#b9ff56',deep='#297d43',silver='#d9d4cf',rose='#e25b71';
 const pose=Math.floor(dance/11)%4,sway=[-1,1,1,-1][pose],step=[-2,0,2,0][pose];
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 // Wide black trousers, silver chain accents and neon platform shoes.
 ctx.save();ctx.translate(-4,-14);ctx.rotate(-.10+step*.06);
 rect(-4,0,7,13,dark);rect(-3,1,2,11,shade);rect(-5,12,9,3,green);rect(-5,14,10,2,'#9ce8ee');rect(-4,11,7,2,lime);ctx.restore();
 ctx.save();ctx.translate(4,-14);ctx.rotate(.10-step*.06);
 rect(-3,0,7,13,dark);rect(1,1,2,11,shade);rect(-3,12,9,3,green);rect(-4,14,10,2,'#9ce8ee');rect(-2,11,7,2,lime);ctx.restore();
 rect(-7,-16,14,5,dark);rect(-7,-15,14,1,silver);
 for(let j=0;j<5;j++){rect(-6+j*3,-15+(j%2),2,2,'#e5c487');rect(-5+j*3,-14+(j%2),1,1,'#7e6658');}
 // Cropped, sharply shouldered lime jacket and patterned waist.
 rect(-5,-21,10,6,'#d4a987');for(let j=0;j<4;j++){rect(-4+j*2,-19+(j%2),1,1,'#905879');}
 rect(-9,-32,18,12,dark);rect(-8,-31,16,10,green);
 rect(-6,-30,4,8,lime);rect(2,-29,5,8,deep);rect(-8,-22,16,2,deep);rect(-1,-31,2,10,'#d0efab');
 // Angular shoulder points and dancing sleeve/glove silhouettes.
 for(const side of [-1,1]){
  ctx.save();ctx.translate(side*8,-30);ctx.rotate(side*(.25+([0,.9,.45,1.15][pose])));
  rect(-2,-2,5,12,dark);rect(-1,-2,4,10,green);rect(-1,0,1,7,lime);rect(-2,7,5,2,deep);rect(-2,9,5,4,dark);
  if(side===1){rect(0,9,2,6,silver);rect(-1,13,4,2,dark);}
  ctx.restore();
 }
 rect(-11,-34,4,7,deep);rect(-10,-34,2,6,lime);rect(7,-34,4,7,green);rect(9,-34,1,5,lime);
 // Spiked black hood, metallic mesh details and red lips inspired by the references.
 rect(-6,-46,12,13,dark);rect(-7,-43,14,8,dark);rect(-5,-47,10,2,shade);
 for(const [sx,sy,ex,ey] of [[-5,-44,-11,-49],[-3,-46,-6,-53],[0,-47,0,-55],[3,-46,7,-53],[5,-44,11,-49],[-6,-41,-12,-43],[6,-41,12,-43]]){
  line(sx,sy,ex,ey,dark,2);line(sx,sy,ex,ey,'#71404a',.6);
 }
 rect(-5,-42,4,2,rose);rect(1,-42,4,2,rose);rect(-4,-42,2,1,'#ffe9c6');rect(2,-42,2,1,'#ffe9c6');
 rect(-4,-39,8,5,'#424047');for(let j=0;j<8;j++)rect(-4+j,-38+(j%2),1,1,silver);
 rect(-2,-36,4,2,rose);rect(-1,-35,2,1,dark);rect(-3,-33,6,2,silver);
 ctx.restore();
}
function drawLynks(){
 const age=Math.max(0,artFrame-lynksShow.start),rise=Math.min(1,age/52),eased=1-Math.pow(1-rise,3);
 const dance=Math.max(0,age-52),x=358+(rise===1?Math.sin(dance*.09)*7:0);
 const y=329-59*eased-(rise===1?Math.abs(Math.sin(dance*.19))*3:0);
 ctx.save();
 // The singer is initially hidden inside the rainbow cake, then rises above its top.
 ctx.beginPath();ctx.rect(331,209,54,63);ctx.clip();lynksSprite(x,y,dance);ctx.restore();
 // A rainbow confetti burst, then gentle looping stage lights; no full-screen flashing.
 for(let j=0;j<22;j++){
  const a=j*2.399,life=(age+j*7)%100,spread=6+life*.27;
  if(life>75)continue;
  const px=358+Math.cos(a)*spread,py=270-Math.sin(Math.PI*life/100)*42+(j%3)*3;
  rect(px,py,j%3===0?2:1,2,cakeRainbow[j%6]);
 }
}
function clearLynksShow(){
 lynksShow=null;
 document.getElementById?.('lynksVideo')?.remove();
}
function endLynksShow(){
 clearLynksShow();
 closeModal();
}
function copyLynksStage(){
 if(!lynksShow)return;
 if(!active()||room){endLynksShow();return;}
 if(!modal.open){clearLynksShow();return;}
 const stage=document.getElementById?.('lynksStage');
 if(!stage){clearLynksShow();return;}
 const view=stage.getContext('2d'),sx=C.width/320,sy=C.height/288;
 view.imageSmoothingEnabled=false;
 // Copy the visible village party from the actual game framebuffer. This keeps
 // the live guests, cake and weather, with a close-up framing for small phones.
 view.drawImage(C,(278-camX)*zoom*sx,(193-camY)*zoom*sy,160*zoom*sx,120*zoom*sy,0,0,320,240);
 requestAnimationFrame(copyLynksStage);
}
function startLynksShow(){
 if(!active()||room||lynksShow)return;
 lynksShow={start:artFrame};
 show(`<small>BIRTHDAY SURPRISE!</small><h2>Lynks · Silly Boy</h2>
 <canvas id="lynksStage" width="320" height="240" aria-label="Lynks popping out of Bianca's rainbow birthday cake and dancing" style="width:100%;height:auto;aspect-ratio:4/3;display:block;image-rendering:pixelated;border:1px solid #a48c79;border-radius:10px;background:#251f35"></canvas>
 <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin:8px 0"><small>Birthday performance</small><button onclick="Birthday.endShow()">Back to the party</button></div>
 <iframe id="lynksVideo" title="Lynks — Silly Boy (YouTube)" src="https://www.youtube-nocookie.com/embed/qOCIDSYen1E?autoplay=1&amp;playsinline=1&amp;rel=0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen style="display:block;width:100%;height:auto;min-height:200px;aspect-ratio:16/9;border:0;border-radius:8px;background:#171724"></iframe>
 <p style="font-size:13px;margin:8px 0">If the music doesn't start, tap Play on the video. <a href="https://www.youtube.com/watch?v=qOCIDSYen1E" target="_blank" rel="noopener noreferrer" style="color:#bef7a1">Watch on YouTube</a>.</p>
 <div aria-label="Lyrics provided for the performance" style="background:#282338;border:1px solid #74647e;border-radius:8px;padding:10px 12px;line-height:1.55">
 <small>LYRICS · SCROLL TO READ</small>
 <div style="position:relative;margin:5px 0 0;min-width:0">
 <p aria-hidden="true" style="margin:0;visibility:hidden;pointer-events:none;user-select:none">She's got a sense of humour, yours is just shit<br>That's why she didn't laugh when you told her to<br>Get in the kitchen<br>Now quit your bitchin'<br>Poor little straight boy<br>Nobody cares that you've watched pulp fiction</p>
 <div id="lynksLyrics" role="region" aria-label="Full song lyrics" tabindex="0" style="position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;scrollbar-gutter:stable;padding-right:8px;overflow-wrap:anywhere">
 <p style="margin:0;white-space:pre-wrap"><strong>[Verse 1]</strong>
Poor, little, straight boy started a fight and broke a metatarsal
Now everybody here thinks he's an asshole
Got all his mates kicked out of the dance by the bouncer
Not his fault, mama always told him that
"Boys will be boys," since passing the parcel
He's not her little shit, he's just her little rascal
But now the time's passed, parcel is in the past
Now anyone you pick, if you ask them, will tell you
"He's a dick, he's a piece of shit, he's a fucking piss-slit
He's the end bit of the banana when you peel it"
'Cause no one wants him, nobody's laughing now
Poor, little, straight boy, get in the bin

<strong>[Chorus]</strong>
Silly boy, you silly, little boy
You silly boy, you silly, little boy
You silly boy, you silly, little boy
You silly, little boy, you silly, little boy

<strong>[Verse 2]</strong>
Hold up, let me catch my breath, I'm only getting started
And you wanna get the rest of this repressed, hot mess
Walking STD test
And if you think I'm too harsh, roll back the cassette
'Cause it's the kind of boy to take a shit in a sauna
Kind of boy to fuck a girl twice, then ignore her
Kind of boy to shame a sex-worker making porn, then
Jack off to it ninety percent of his alone time
Oh my, you have got the wrong guy
You brought a BB gun to the gun fight
Don't buy my CD, you don't have a drive
And don't hit me up, silly boy, you are not my type

<strong>[Chorus]</strong>
Silly boy, you silly, little boy
You silly boy, you silly, little boy
You silly boy, you silly, little boy
You silly, little boy, you silly, little boy
You silly boy, you silly, little boy
You silly boy, you silly, little boy
You silly boy, you silly, little boy
You silly, little boy, you silly, little boy

<strong>[Bridge]</strong>
She's got a sense of humour, yours is just shit
That's why she didn't laugh when you told her to get in the kitchen
Now quit your bitching
Poor, little, straight boy, nobody cares that you've watched <em>Pulp Fiction</em>
Nobody cares, nobody cares
Nobody cares, nobody cares
Nobody cares, nobody cares
Nobody cares that you've watched <em>Pulp Fiction</em>

<strong>[Chorus]</strong>
Silly boy, you silly little boy (Nobody cares, nobody cares)
(Nobody cares that you've watched <em>Pulp Fiction</em>)
Silly boy, you silly little boy (Nobody cares, nobody cares)
You silly boy, you silly, little boy</p>
 </div></div></div>`);
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(copyLynksStage);
}
modal.addEventListener?.('close',clearLynksShow);
modal.addEventListener?.('cancel',clearLynksShow);
// Choreography is visual only: guest anchors, navigation and saved positions never change.
function danceActor(x,y,phase,kind,draw){
 if(!lynksShow){draw(false);return;}
 const age=Math.max(0,artFrame-lynksShow.start),beat=age*.20+phase;
 const cat=kind==='cat',melon=kind==='melon';
 const sway=Math.sin(beat*.5)*(cat?2:melon?3:4);
 const hop=Math.pow(Math.max(0,Math.sin(beat)),2)*(cat?4:melon?7:5);
 const tilt=Math.sin(beat)*(cat?.09:melon?.18:.12);
 ctx.save();
 ctx.translate(Math.round(x+sway),Math.round(y-hop));ctx.rotate(tilt);ctx.translate(-x,-y);
 draw(true);
 ctx.restore();
}
const mumArt=new Image();mumArt.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAABGCAMAAAD7EUTDAAAAYFBMVEUoHB4IBARKMTHrl2gfFhccFBSeak1hFBNrSTbSc1BrSkZsY2DZrYdrXhKWXDesiGr8z59PNShXOS6jamD///+yq3qzkWlwSzqUWz7Qq4f//3/5ypQ/T09mREOAUD2Pclzz0XpFAAAAIHRSTlP9A/3+W532C/f+/QvyDP/3/1maEgELo6EinAJaEK6njODZ/fUAAAG0SURBVHjarZPpdqMwDIWv5QXjEChJm26zvP9bzpUcwGU4zfwYHRb7Q7sFHOXZuRe8f36enOt0D95cvw+p5DKlSqHsx+CBnAXTZJTww908picKX8mdq/k85OHJe9IhpdnMX9zvIZGZDNMCb4Pf5JVOwXwGhT2v3iefCBQqSaPdfJj51UHVqvQ+nx3AFK7THfBOF/PJ5C+pr+JTfuMe5uI2ahj1mj9qRfqYs0UTelxg5645+crO9y5RfknCmOT1rYEXyRo/i8zaSIVBRGqaRSRWzVCKwDQTRMrJdbi6nwIKTbMuhNlTsxgUasMWah7sO1Un0S+QQBjF1JBHvnQdG1ht9SLEAlZ+CAOc7CAjIewZIyH+I8SxZkAaa5VieaQEDeR9q8adwwnJj0tJgt6PWmYAD0caRTv3mGUrIOfozoTz1g8N1RHqMe9gd4erT7nD0GqycXZGoWleC+URDEfmoU5I2/vv4ZF5/I8QC5RD2Fqv5g8gjsy/g51C2Rj4I+HUpPQIonwZumiBdkP/N5QNtrOwwFK2Mu2MdRR3ojByolevZTLNjqumzqytxxonxOrUYFzSC6vPPz6qDjdcfJE+AAAAAElFTkSuQmCC';
function mumSprite(x,y){
 if(!mumArt.complete||!mumArt.naturalWidth)return false;
 actorShadow(x,y,7);ctx.imageSmoothingEnabled=false;
 ctx.drawImage(mumArt,Math.round(x-7),Math.round(y-49),14,49);return true;
}
const birthdayDragon=new Image();birthdayDragon.src='cartoon-dragon.gif';
// Birthday-only transparent pixel assets, derived from approved resident artwork.
const pixelCache=new WeakMap();
function partyPixel(im,h){
 if(!im||!im.complete||!im.naturalWidth)return null;
 let variants=pixelCache.get(im);if(!variants){variants=new Map();pixelCache.set(im,variants);}
 if(variants.has(h))return variants.get(h);
 const cv=document.createElement('canvas');cv.height=h;cv.width=Math.max(1,Math.round(h*im.naturalWidth/im.naturalHeight));
 const p=cv.getContext('2d',{willReadFrequently:true});p.imageSmoothingEnabled=false;p.drawImage(im,0,0,cv.width,h);
 const d=p.getImageData(0,0,cv.width,h),a=d.data;
 for(let i=0;i<a.length;i+=4){if(a[i+3]<128){a[i]=a[i+1]=a[i+2]=a[i+3]=0;continue;}a[i+3]=255;for(let j=0;j<3;j++)a[i+j]=Math.min(255,Math.round(a[i+j]/17)*17);}
 p.putImageData(d,0,0);variants.set(h,cv);return cv;
}
function partySource(name){return name==='Bianca’s Mum'?mumArt:name==='Rory'?partyRory:name==='Dragon'?birthdayDragon:readySprite(name==='Dr Nick'?'Dr-Nick':name==='Science Melon'?'Science-Melon':name);}
function drawPartyPixel(name,x,y,h,dancing=false){
 const im=partyPixel(partySource(name),h);if(!im)return false;
 const bob=dancing?Math.round(Math.abs(Math.sin(artFrame*.25))*2):0;
 ctx.imageSmoothingEnabled=false;actorShadow(x,y,im.width*.45);ctx.drawImage(im,Math.round(x-im.width/2),Math.round(y-h-bob));return true;
}
function guest(g){
 const h=g.name==='Dragon'?30:g.name==='Bianca’s Mum'?59:Math.round(g.h*1.6);
 const dancing=!!lynksShow,hop=dancing?Math.round(Math.max(0,Math.sin(artFrame*.2+guests.indexOf(g)))*5):0;
 if(drawPartyPixel(g.name,g.x,g.y-hop,h,dancing))hat(g.x,g.y-hop-h,g.color,g.name==='Dragon'?.65:1);
}
function rory(x,y,player=false){
 const hop=lynksShow?Math.round(Math.max(0,Math.sin(artFrame*.2+2.8))*4):0;
 if(drawPartyPixel('Rory',x,y-hop,38,!!lynksShow))hat(x,y-hop-38,'#e4bd78',.68);
}
function bianca(x,y){
 if(lynksShow){x=339;y=278;}
 const hop=lynksShow?Math.round(Math.max(0,Math.sin(artFrame*.2+1.4))*5):0;
 if(drawPartyPixel('Bianca',x,y-hop,65,!!lynksShow)&&Math.hypot(x-center[0],y-center[1])<78)hat(x,y-hop-65,'#f0c477',1.05);
}
function drawScene(){
 ctx.save();decorations();
 const scene=[...guests.map(g=>({y:g.y,draw:()=>guest(g)})),{y:306,draw:cake}];
 // Rory never duplicates: he stays at the party unless Rory is the player.
 if(s.roryMode){scene.push({y:lynksShow?278:275,draw:()=>bianca(358,275)},{y:ay,draw:()=>rory(ax,ay,true)});}
 else {scene.push({y:273,draw:()=>rory(384,281)},{y:lynksShow?278:ay,draw:()=>bianca(ax,ay)});}
 scene.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());if(lynksShow)drawLynks();ctx.restore();
}
const near=()=>active()&&!room&&Math.hypot(ax-center[0],ay-center[1])<47;
const greetings=['Fish','Shaz','Sarah','Steph','Dr Nick','Science Melon','Bianca’s Mum','Rory','Dragon'].map(name=>[name,name==='Bianca’s Mum'?'Happy birthday darling! Vienetta is in the freezer ready to go.':'Happy birthday!']);
function greet(name){
 if(!active()||room)return;
 const messages=greetings.filter(([guestName])=>!name||guestName===name).map(([guestName,message])=>{
  const key=guestName==='Dr Nick'?'Dr-Nick':guestName==='Science Melon'?'Science-Melon':guestName;
  const im=guestName==='Bianca’s Mum'?mumArt:guestName==='Rory'?partyRory:guestName==='Dragon'?birthdayDragon:readySprite(key);
  const px=partyPixel(im,guestName==='Dragon'?48:guestName==='Rory'?56:88);const src=px?px.toDataURL('image/png'):(im?.src||'');
  return '<div class="melon-dialogue" style="display:flex;align-items:center;gap:16px;padding:12px 0"><img alt="'+guestName+'" src="'+src+'" style="width:100px;height:175px;object-fit:contain;image-rendering:crisp-edges;image-rendering:pixelated;flex:none"><div class="melon-speech"><strong>'+guestName+'</strong><p>'+message+'</p></div></div>';
 }).join('');
 show('<small>29 DECEMBER · BIRTHDAY RESIDENT</small><h2>'+(name||'Happy birthday, Bianca!')+'</h2>'+messages+'<button onclick="closeModal()">Back to the party</button>');
}
function guestAt(wx,wy){
 const targets=s.roryMode?guests:[...guests,{name:'Rory',x:384,y:281,h:24}];
 return targets.filter(g=>Math.abs(wx-g.x)<=22&&wy>=g.y-g.h*1.6-12&&wy<=g.y+2)
  .sort((a,b)=>Math.hypot(wx-a.x,wy-(a.y-a.h*.8))-Math.hypot(wx-b.x,wy-(b.y-b.h*.8)))[0];
}
const oldClick=C.onclick,oldInteract=$('interact').onclick;
C.onclick=e=>{
 if(active()&&!room&&s.started&&!modal.open){
  const b=C.getBoundingClientRect(),wx=camX+(e.clientX-b.left)*320/b.width/zoom,wy=camY+(e.clientY-b.top)*288/b.height/zoom;
  if(wx>=335&&wx<=381&&wy>=262&&wy<=306){if(near()&&!overview)startLynksShow();else routeArt(...center,startLynksShow);return;}
  if(wx>=296&&wx<=420&&wy>=202&&wy<=218){routeArt(...center,()=>greet());return;}
  const guest=guestAt(wx,wy);
  if(guest){if(near())greet(guest.name);else routeArt(...center,()=>greet(guest.name));return;}
 }
 return oldClick(e);
};
$('interact').onclick=()=>near()&&s.started?greet():oldInteract();
window.Birthday={active,activeAt,drawScene,near,guests:guests.map(g=>g.name),forced,endShow:endLynksShow};
})();
