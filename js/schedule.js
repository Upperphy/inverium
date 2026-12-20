(async()=>{
/* Where the hourly-updated list lives (GitHub "data" branch).
   Replace YOUR-GITHUB-NAME with your GitHub username (and the repo name if it is different). */
const LIVE_URL='https://raw.githubusercontent.com/YOUR-GITHUB-NAME/inverium-site/data/events.json';
const LIVE_MS=5*3600e3; /* a tournament counts as "live" for 5h after it starts, then hides */

/* 1) live list from GitHub, 2) backup list in js/events.js */
let source=window.INV_EVENTS||[];
if(!LIVE_URL.includes('YOUR-GITHUB-NAME')&&location.protocol.startsWith('http')){
  try{const r=await fetch(LIVE_URL,{cache:'no-cache',signal:AbortSignal.timeout?AbortSignal.timeout(5000):undefined});
    if(r.ok){const j=await r.json();if(Array.isArray(j))source=j}}catch(e){}
}
const evs=source.map(e=>({...e,t:Date.parse(e.start)})).filter(e=>!isNaN(e.t)).sort((a,b)=>a.t-b.t);
const pad=n=>String(n).padStart(2,'0');
const left=ms=>{const s=Math.max(0,Math.floor(ms/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sec=s%60;
  return (d?d+'d ':'')+pad(h)+'h '+pad(m)+'m '+pad(sec)+'s'};
const $=id=>document.getElementById(id);
const dayKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); /* visitor's local day */

/* build the schedule page: one block per day */
const list=$('sched');const days=[];
if(list){
  /* words in English (the site's language), clock style (24h / AM-PM) from the visitor's device */
  const h12=/h1[12]/.test(new Intl.DateTimeFormat(undefined,{hour:'numeric'}).resolvedOptions().hourCycle||'');
  const tFmt=new Intl.DateTimeFormat(h12?'en-US':'en-GB',{hour:'2-digit',minute:'2-digit'});
  const wFmt=new Intl.DateTimeFormat('en-GB',{weekday:'long'});
  const fFmt=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long'});
  const mFmt=new Intl.DateTimeFormat('en-GB',{month:'short'}),nFmt=new Intl.DateTimeFormat('en-GB',{day:'numeric'});
  evs.forEach(e=>{const d=new Date(e.t),k=dayKey(d);let day=days.find(x=>x.k===k);
    if(!day){day={k,date:d,evs:[]};days.push(day)}day.evs.push(e)});
  days.forEach(day=>{
    const sec=document.createElement('section');sec.className='day';
    sec.innerHTML=`<div class="day-h"><div class="date"><span class="date-m"></span><span class="date-d"></span></div><div class="day-txt"><h2><span class="day-w"></span><span class="day-tag"></span></h2><span class="day-f"></span></div><span class="day-count"></span></div><div class="day-list"></div>`;
    sec.querySelector('.date-m').textContent=mFmt.format(day.date);sec.querySelector('.date-d').textContent=nFmt.format(day.date);
    sec.querySelector('.day-w').textContent=wFmt.format(day.date);sec.querySelector('.day-f').textContent=fFmt.format(day.date);
    const dl=sec.querySelector('.day-list');
    day.evs.forEach(e=>{const a=document.createElement('a');a.className='ev2';a.href=e.url;a.target='_blank';a.rel='noopener';
      a.innerHTML=`<span class="ev-time"></span><div class="ev-info"><h3><span class="ev-name"></span><span class="badge b-next">Next</span><span class="badge b-live">Live</span></h3><span class="ev-meta">Matcherino · Featured</span></div><span class="ev-go" aria-hidden="true">→</span>`;
      a.querySelector('.ev-time').textContent=tFmt.format(new Date(e.t));a.querySelector('.ev-name').textContent=e.name;
      e.a=a;dl.appendChild(a)});
    day.el=sec;list.appendChild(sec)});
}

function tick(){const now=Date.now();let next=null,live=null,visible=0;
  evs.forEach(e=>{const done=now>e.t+LIVE_MS,isLive=now>=e.t&&!done;if(!done)visible++;
    if(isLive&&!live)live=e;if(!isLive&&!done&&e.t>now&&!next)next=e;
    if(e.a){e.a.hidden=done;e.a.classList.toggle('live',isLive);e.a.classList.remove('next')}});
  if(next&&next.a)next.a.classList.add('next');
  /* day blocks: hide finished days, update counts and Today / Tomorrow labels */
  const today=new Date(),tom=new Date(Date.now()+864e5);
  days.forEach(day=>{const n=day.evs.filter(e=>!e.a.hidden).length;day.el.hidden=!n;
    day.el.querySelector('.day-count').textContent=n+(n===1?' tournament':' tournaments');
    day.el.classList.toggle('multi',n>1);
    const tag=day.k===dayKey(today)?'Today':day.k===dayKey(tom)?'Tomorrow':'';
    day.el.querySelector('.day-tag').textContent=tag;day.el.classList.toggle('today',tag==='Today')});
  if($('schedEmpty'))$('schedEmpty').style.display=visible?'none':'block';
  const show=live||next,isLive=show&&show===live;
  if($('schedTop')){$('schedTop').hidden=!show;if(show){$('schedTopLbl').textContent=isLive?'Playing now:':'Next up:';$('schedTopName').textContent=show.name;$('schedTopCd').textContent=isLive?'':'in '+left(show.t-now)}}
  if($('heroNext')){$('heroNext').classList.toggle('on',!!show);if(show){$('heroNextLbl').textContent=isLive?'Live now':'Next match';$('heroLiveDot').style.display=isLive?'inline-block':'none';
    $('heroNextName').textContent=show.name;$('heroNextCd').textContent=isLive?'':'in '+left(show.t-now)}}
}
tick();setInterval(tick,1000);
})();
