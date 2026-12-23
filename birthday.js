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
 {name:'Science Melon',x:394,y:266,h:29,color:'#d68baf'}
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
function cake(){
 // The table is at the front of the party, below the through-route.
 ctx.save();ctx.translate(0,38);
 rect(339,263,38,3,'#795568');rect(340,253,36,13,'#644052');rect(342,258,4,10,'#704847');rect(370,258,4,10,'#704847');
 rect(337,250,42,6,'#ead4ba');rect(337,255,42,8,'#c49baf');rect(341,255,34,2,'#f3dbcc');rect(337,262,42,1,'#76556d');
 rect(343,248,30,2,'#6e555d');rect(345,241,26,7,'#cf8e9b');rect(345,240,26,3,'#fff0d1');rect(348,238,20,3,'#f9d0c9');
 rect(349,233,18,6,'#df9bab');rect(348,232,20,3,'#fff0d1');
 for(let i=0;i<5;i++){let x=351+i*3;rect(x,227,1,5,['#d495d1','#88c2bd','#e7af68'][i%3]);rect(x,225+((artFrame+i)%17<8?0:1),1,2,'#ffe29b');}
 rect(347,244,2,2,'#f9e5c7');rect(354,244,2,2,'#f9e5c7');rect(361,244,2,2,'#f9e5c7');rect(368,244,2,2,'#f9e5c7');ctx.restore();
}
function guest(g){
 const ready=g.name==='Science Melon'?residentSprite(g.name,g.x,g.y):humanSprite(g.name==='Dr Nick'?'Dr-Nick':g.name,g.x,g.y,g.h,false);
 if(ready)hat(g.x,g.y-g.h,g.color);
}
function rory(x,y,player=false){
 const im=partyRory.complete&&partyRory.naturalWidth?partyRory:readySprite('Rory');
 if(!im||!im.complete||!im.naturalWidth)return;
 let h=24,w=h*im.naturalWidth/im.naturalHeight;
 actorShadow(x,y,8);ctx.imageSmoothingEnabled=false;
 ctx.drawImage(im,Math.round(x-w/2),Math.round(y-h),w,h);hat(x,y-h,'#e4bd78',.68);
}
function bianca(x,y){
 ctx.save();ctx.translate(x,y);ctx.scale(1.125,1.125);person(0,-15);ctx.restore();
 if(Math.hypot(x-center[0],y-center[1])<78)hat(x,y-42,'#f0c477',1.05);
}
function drawScene(){
 ctx.save();decorations();
 const scene=[...guests.map(g=>({y:g.y,draw:()=>guest(g)})),{y:306,draw:cake}];
 // Rory never duplicates: he stays at the party unless Rory is the player.
 if(s.roryMode){scene.push({y:275,draw:()=>bianca(358,275)},{y:ay,draw:()=>rory(ax,ay,true)});}
 else {scene.push({y:273,draw:()=>rory(384,281)},{y:ay,draw:()=>bianca(ax,ay)});}
 scene.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());ctx.restore();
}
const near=()=>active()&&!room&&Math.hypot(ax-center[0],ay-center[1])<47;
const greetings=[
 ['Fish','Happy birthday, Moony Manchego!'],
 ['Shaz','Happy birthday! Monster Munch for everyone.'],
 ['Sarah','Happy birthday! No need to get off the bus today.'],
 ['Steph','Happy birthday! Don’t fucking clap.'],
 ['Dr Nick','Happy birthday! Many happy returns!'],
 ['Science Melon','Happy birthday! Five stars. Obviously.'],
 ['Rory','Happy birthday! Mrrp!']
];
function greet(name){
 if(!active()||room)return;
 const messages=greetings.filter(([guestName])=>!name||guestName===name).map(([guestName,message])=>'<p><b>'+guestName+':</b> '+message+'</p>').join('');
 show('<small>29 DECEMBER · TOWN SQUARE</small><h2>Happy birthday, Bianca!</h2>'+(name?'':'<p>Everyone has come together to celebrate you. Even Rory has agreed to wear a tiny party hat.</p>')+messages+'<button onclick="closeModal()">Back to the party</button>');
}
function guestAt(wx,wy){
 const targets=s.roryMode?guests:[...guests,{name:'Rory',x:384,y:281,h:24}];
 return targets.filter(g=>Math.abs(wx-g.x)<=14&&wy>=g.y-g.h-8&&wy<=g.y+2)
  .sort((a,b)=>Math.hypot(wx-a.x,wy-(a.y-a.h/2))-Math.hypot(wx-b.x,wy-(b.y-b.h/2)))[0];
}
const oldClick=C.onclick,oldInteract=$('interact').onclick;
C.onclick=e=>{
 if(active()&&!room&&s.started&&!modal.open){
  const b=C.getBoundingClientRect(),wx=camX+(e.clientX-b.left)*320/b.width/zoom,wy=camY+(e.clientY-b.top)*288/b.height/zoom;
  if((wx>=335&&wx<=381&&wy>=262&&wy<=306)||(wx>=296&&wx<=420&&wy>=202&&wy<=218)){routeArt(...center,()=>greet());return;}
  const guest=guestAt(wx,wy);
  if(guest){if(near())greet(guest.name);else routeArt(...center,()=>greet(guest.name));return;}
 }
 return oldClick(e);
};
$('interact').onclick=()=>near()&&s.started?greet():oldInteract();
window.Birthday={active,activeAt,drawScene,near,guests:guests.map(g=>g.name),forced};
})();
