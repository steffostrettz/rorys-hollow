/* Rory's Hollow outdoor environment. UK civil time and neighbourhood-scale weather.
   Weather data: Open-Meteo (https://open-meteo.com/). No personal address or GPS is stored. */
(function(root,factory){
  'use strict';
  const api=factory();
  if(typeof module==='object'&&module.exports){module.exports=api;return;}
  root.WorldWeather=api.mount(root,document.currentScript?.dataset.weatherPreview==='true');
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const ZONE='Europe/London',LAT=51.87,LON=-0.42;
  const TTL=15*60*1000,RETRY=3*60*1000,MAX_STALE=2*60*60*1000,CACHE='rory-hollow-luton-weather-v1';
  const endpoint='https://api.open-meteo.com/v1/forecast?latitude='+LAT+'&longitude='+LON+
    '&current=temperature_2m,weather_code,cloud_cover,precipitation,rain,snowfall,wind_speed_10m,wind_direction_10m'+
    '&daily=sunrise,sunset&forecast_days=2&timezone=Europe%2FLondon';
  const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;
  const pad=n=>String(n).padStart(2,'0');
  const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  function londonClock(now){
    const date=new Date(now),p=Object.fromEntries(formatter.formatToParts(date).map(v=>[v.type,v.value]));
    const y=Number(p.year),m=Number(p.month),d=Number(p.day),h=Number(p.hour),min=Number(p.minute);
    const utcMinute=Math.floor(date.getTime()/60000)*60000;
    return {year:y,month:m,day:d,date:p.year+'-'+p.month+'-'+p.day,minute:h*60+min,label:pad(h)+':'+pad(min),offset:(Date.UTC(y,m-1,d,h,min)-utcMinute)/60000};
  }
  function parseTime(s){
    if(typeof s!=='string')return null;
    const match=/^(?:\d{4}-\d{2}-\d{2}T)?([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/.exec(s);
    return match?Number(match[1])*60+Number(match[2]):null;
  }
  // Solar calculation for the Luton area if the forecast is offline or out of date.
  // NOAA-style declination/equation-of-time approximations; includes GMT/BST offset.
  function approximateSun(clock){
    const N=Math.floor((Date.UTC(clock.year,clock.month-1,clock.day)-Date.UTC(clock.year,0,0))/86400000);
    const rad=Math.PI/180,B=2*Math.PI*(N-81)/365;
    const decl=23.44*rad*Math.sin(2*Math.PI*(284+N)/365),lat=LAT*rad;
    const eq=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B);
    const hourAngle=Math.acos(clamp((Math.sin(-.833*rad)-Math.sin(lat)*Math.sin(decl))/(Math.cos(lat)*Math.cos(decl)),-1,1))/rad;
    const noon=720-4*LON-eq+clock.offset,half=4*hourAngle;
    return {rise:Math.round(noon-half),set:Math.round(noon+half)};
  }
  function sunFor(clock,report){
    const day=report?.sun?.[clock.date];
    if(day&&Number.isFinite(day.rise)&&Number.isFinite(day.set)&&day.set>day.rise)return day;
    return approximateSun(clock);
  }
  function lightFor(minute,sun){
    const {rise,set}=sun;
    const daylight=smooth(rise-45,rise+45,minute)*(1-smooth(set-45,set+45,minute));
    const twilight=Math.max(0,1-Math.abs(minute-rise)/75,1-Math.abs(minute-set)/75);
    const phase=minute<rise-35||minute>=set+35?'Night':minute<rise+40?'Dawn':minute>=set-40?'Dusk':minute<12*60?'Morning':'Daytime';
    return {daylight,night:1-daylight,twilight,phase};
  }
  const codes={
    0:['clear','Clear',0],1:['clear','Mostly clear',0],2:['cloud','Partly cloudy',0],3:['cloud','Overcast',0],
    45:['fog','Fog',1],48:['fog','Freezing fog',1],
    51:['rain','Light drizzle',.35],53:['rain','Drizzle',.5],55:['rain','Heavy drizzle',.6],56:['rain','Freezing drizzle',.35],57:['rain','Heavy freezing drizzle',.6],
    61:['rain','Light rain',.55],63:['rain','Rain',.8],65:['rain','Heavy rain',1],66:['rain','Freezing rain',.55],67:['rain','Heavy freezing rain',1],
    71:['snow','Light snow',.45],73:['snow','Snow',.72],75:['snow','Heavy snow',1],77:['snow','Snow grains',.45],
    80:['rain','Light showers',.5],81:['rain','Showers',.8],82:['rain','Heavy showers',1],85:['snow','Snow showers',.65],86:['snow','Heavy snow showers',1],
    95:['storm','Thunderstorm',.93],96:['storm','Thunderstorm with hail',1],97:['storm','Heavy thunderstorm',1],99:['storm','Heavy thunderstorm with hail',1]
  };
  function weatherFor(code){
    const c=codes[code];return c?{kind:c[0],label:c[1],intensity:c[2]}:{kind:'unknown',label:'Weather unavailable',intensity:0};
  }
  function readReport(payload,fetchedAt){
    const c=payload?.current;
    if(!c||!Number.isInteger(c.weather_code)||!codes[c.weather_code])throw new Error('Invalid current weather');
    const sun={};
    for(let i=0;i<(payload.daily?.time?.length||0);i++){
      const date=payload.daily.time[i],rise=parseTime(payload.daily.sunrise?.[i]),set=parseTime(payload.daily.sunset?.[i]);
      if(/^\d{4}-\d{2}-\d{2}$/.test(date)&&rise!==null&&set!==null&&set>rise)sun[date]={rise,set};
    }
    return {fetchedAt,code:c.weather_code,temp:Number.isFinite(c.temperature_2m)?c.temperature_2m:null,
      cloud:clamp(finite(c.cloud_cover,50),0,100),wind:clamp(finite(c.wind_speed_10m),0,90),direction:finite(c.wind_direction_10m,180),
      precipitation:Math.max(0,finite(c.precipitation)),snowfall:Math.max(0,finite(c.snowfall)),sun};
  }
  const demos={clear:0,cloud:3,fog:45,rain:63,snow:73,storm:95};
  function getOverrides(search,preview){
    if(!preview)return {};
    const q=new URLSearchParams(search),time=parseTime(q.get('time')),weather=q.get('weather');
    return {minute:time!==null?time:undefined,code:Object.prototype.hasOwnProperty.call(demos,weather)?demos[weather]:undefined};
  }
  function snapshot(now,report,overrides={},failed=false){
    const actual=londonClock(now),clock={...actual};
    if(overrides.minute!==undefined){clock.minute=overrides.minute;clock.label=pad(Math.floor(clock.minute/60))+':'+pad(clock.minute%60);}
    const light=lightFor(clock.minute,sunFor(clock,report));
    let live=report&&Number.isFinite(report.fetchedAt)&&now-report.fetchedAt<=MAX_STALE&&report.fetchedAt<=now+60000&&codes[report.code]?report:null;
    const overrideWeather=overrides.code!==undefined,preview=overrides.minute!==undefined||overrideWeather;
    const weather=weatherFor(overrideWeather?overrides.code:live?.code);
    const temp=overrideWeather?null:live?.temp??null;
    const cloud=overrideWeather?(weather.kind==='clear'?5:weather.kind==='cloud'?93:weather.kind==='fog'?95:80):finite(live?.cloud,30);
    const wind=overrideWeather?14:finite(live?.wind,6),direction=overrideWeather?240:finite(live?.direction,180);
    const stale=!overrideWeather&&!!live&&(failed||now-live.fetchedAt>=TTL);
    let label=(preview?'Preview · ':'')+clock.label+' UK · '+light.phase+' · '+weather.label;
    if(temp!==null)label+=' · '+Math.round(temp)+'°C';
    if(stale)label+=' (last known)';
    return {clock,light,weather,cloud,wind,direction,label,stale,preview,temperature:temp};
  }
  const hash=i=>{let n=Math.sin(i*127.1+311.7)*43758.5453123;return n-Math.floor(n);};
  const mod=(x,n)=>((x%n)+n)%n;
  // Every overlay is in logical canvas pixels, after world painting. Never affects hit tests.
  function paint(ctx,view,state,reduceMotion=false){
    const {camX,camY,zoom,frame}=view,{light,weather,cloud,wind,direction}=state;
    const x=Math.max(0,-camX*zoom),y=Math.max(0,-camY*zoom),r=Math.min(320,(704-camX)*zoom),b=Math.min(288,(469-camY)*zoom);
    if(r<=x||b<=y)return;
    const w=r-x,h=b-y,t=reduceMotion?0:frame;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    function wash(color,alpha,mode='source-over'){
      if(alpha<=0)return;ctx.globalCompositeOperation=mode;ctx.globalAlpha=clamp(alpha,0,1);ctx.fillStyle=color;ctx.fillRect(x,y,w,h);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    }
    // Restful blue-purple nights, warm twilights and clear, brighter day lighting.
    wash('#536a9c',light.night*.65,'multiply');
    wash('#182345',light.night*.21);
    wash('#d5e5ee',light.daylight*.12,'screen');
    wash('#f6b47e',light.twilight*.11);
    const overcast=clamp(cloud/100,0,1);
    wash('#737e96',overcast*.13);
    if(weather.kind==='rain'||weather.kind==='storm')wash('#4b617a',weather.intensity*.13);
    if(weather.kind==='snow')wash('#dae3ed',weather.intensity*.07);
    // Stars are restricted to the visible upper right sky, never pasted over buildings.
    if(light.night>.6&&cloud<55&&['clear','cloud','unknown'].includes(weather.kind)){
      ctx.globalAlpha=(light.night-.45)*.85;
      ctx.fillStyle='#f4e9c9';
      for(const [wx,wy] of [[527,9],[544,4],[559,15],[575,7],[592,4],[644,7],[658,15],[675,6],[691,22]]){
        let px=(wx-camX)*zoom,py=(wy-camY)*zoom;ctx.fillRect(Math.round(px),Math.round(py),1,1);
      }
      ctx.globalAlpha=1;
    }
    // Lamp halos restore luminous warmth after tinting, staying anchored to the map.
    if(light.night>.08){
      ctx.globalCompositeOperation='screen';
      for(const [wx,wy] of [[291,215],[424,210],[256,286],[466,288],[240,178],[594,258]]){
        const px=(wx-camX)*zoom,py=(wy-camY)*zoom,rr=Math.max(3,19*zoom);
        if(px<x-rr||px>r+rr||py<y-rr||py>b+rr)continue;
        const g=ctx.createRadialGradient(px,py,0,px,py,rr);
        g.addColorStop(0,'rgba(255,214,136,'+(.76*light.night)+')');g.addColorStop(.25,'rgba(255,181,79,'+(.24*light.night)+')');g.addColorStop(1,'rgba(255,183,84,0)');
        ctx.fillStyle=g;ctx.fillRect(px-rr,py-rr,rr*2,rr*2);
      }
      for(const [wx,wy] of [[89,254],[220,254],[531,246],[160,145],[279,119],[450,119]]){
        const px=(wx-camX)*zoom,py=(wy-camY)*zoom,rr=Math.max(3,16*zoom);
        if(px<x-rr||px>r+rr||py<y-rr||py>b+rr)continue;
        const g=ctx.createRadialGradient(px,py,0,px,py,rr);g.addColorStop(0,'rgba(255,179,87,'+(.22*light.night)+')');g.addColorStop(1,'rgba(255,170,71,0)');
        ctx.fillStyle=g;ctx.fillRect(px-rr,py-rr,rr*2,rr*2);
      }
      ctx.globalCompositeOperation='source-over';
    }
    let drift=clamp(-Math.sin(direction*Math.PI/180)*wind/18,-2.8,2.8);
    if(weather.kind==='snow'){
      const count=Math.round((22+58*weather.intensity)*(reduceMotion?.45:1));
      for(let i=0;i<count;i++){
        const speed=.20+hash(i+300)*.55,px=x+mod(hash(i+120)*w+t*(drift*.34+Math.sin(i)*.18),w),py=y+mod(hash(i+40)*h+t*speed,h);
        ctx.fillStyle=i%4?'rgba(239,245,255,.79)':'rgba(255,255,255,.96)';ctx.fillRect(Math.round(px),Math.round(py),i%5?1:2,i%6?1:2);
      }
    }else if(weather.kind==='rain'||weather.kind==='storm'){
      const count=Math.round((35+100*weather.intensity)*(reduceMotion?.35:1));
      ctx.strokeStyle=light.night>.55?'rgba(180,205,236,.49)':'rgba(126,165,196,.60)';ctx.lineWidth=.9;ctx.beginPath();
      for(let i=0;i<count;i++){
        let px=x+mod(hash(i+400)*w+t*drift*1.2,w),py=y+mod(hash(i+500)*h+t*(2.7+hash(i+600)*2.3),h);
        ctx.moveTo(px,py);ctx.lineTo(px+drift*2,py+4+3*weather.intensity);
      }
      ctx.stroke();
      // Subtle very infrequent storm-light, no rapid flashing; disabled for reduced motion.
      if(weather.kind==='storm'&&!reduceMotion){let pulse=t%950;if(pulse<22)wash('#d5deff',.07*Math.sin(Math.PI*pulse/22));}
    }else if(weather.kind==='fog'){
      wash('#b9ccd0',.18);
      for(let i=0;i<3;i++){
        const yy=y+h*(.22+i*.27)+Math.sin(t*.012+i)*4,gg=ctx.createLinearGradient(0,yy-24,0,yy+24);
        gg.addColorStop(0,'rgba(198,211,216,0)');gg.addColorStop(.5,'rgba(198,211,216,.20)');gg.addColorStop(1,'rgba(198,211,216,0)');
        ctx.fillStyle=gg;ctx.fillRect(x,yy-24,w,48);
      }
    }
    ctx.restore();
  }
  function mount(win,preview=false){
    let report=null,failed=false,inFlight=false,lastAttempt=-Infinity,lastSnapshot=null,lastSnapshotAt=-Infinity;
    const overrides=getOverrides(win.location.search,preview);
    try{const cached=JSON.parse(win.localStorage.getItem(CACHE)||'null');if(cached&&codes[cached.code]&&Number.isFinite(cached.fetchedAt)&&cached.fetchedAt<=Date.now()+60000)report=cached;}catch{}
    const motion=typeof win.matchMedia==='function'?win.matchMedia('(prefers-reduced-motion: reduce)'):null;
    async function refresh(){
      if(overrides.code!==undefined&&overrides.minute!==undefined)return;
      if(inFlight||win.document.hidden)return;
      const now=Date.now(),newest=report?.fetchedAt||0;
      if(now-newest>=0&&now-newest<TTL&&!failed)return;
      if(now-lastAttempt<(failed?RETRY:TTL))return;
      lastAttempt=now;inFlight=true;
      const abort=new AbortController(),timer=win.setTimeout(()=>abort.abort(),8000);
      try{
        const res=await win.fetch(endpoint,{signal:abort.signal,cache:'no-store'});
        if(!res.ok)throw new Error('Weather request failed: '+res.status);
        report=readReport(await res.json(),Date.now());failed=false;
        try{win.localStorage.setItem(CACHE,JSON.stringify(report));}catch{}
      }catch{failed=true;}
      finally{win.clearTimeout(timer);inFlight=false;lastSnapshotAt=-Infinity;}
    }
    function getState(now=Date.now()){return snapshot(now,report,overrides,failed);}
    function drawVillage(ctx,view){
      const now=Date.now();
      if(!lastSnapshot||now-lastSnapshotAt>=1000||now<lastSnapshotAt){
        lastSnapshot=getState(now);lastSnapshotAt=now;
      }
      paint(ctx,view,lastSnapshot,!!motion?.matches);
      const label=win.document.getElementById('sceneName');
      if(label&&label.textContent!==lastSnapshot.label)label.textContent=lastSnapshot.label;
    }
    refresh();win.setInterval(refresh,60000);
    win.document.addEventListener('visibilitychange',()=>{if(!win.document.hidden){lastSnapshotAt=-Infinity;refresh();}});
    return {drawVillage,getState,refresh};
  }
  return {endpoint,londonClock,parseTime,approximateSun,sunFor,lightFor,weatherFor,readReport,getOverrides,snapshot,paint,mount};
});
