(()=>{
const LIVE_MS=5*3600e3;
/* the list lives in js/events.js (updated automatically every 2 days) */
const evs=(window.INV_EVENTS||[]).map(e=>({...e,t:Date.parse(e.start)})).filter(e=>!isNaN(e.t)).sort((a,b)=>a.t-b.t);
const pad=n=>String(n).padStart(2,'0');
const left=ms=>{const s=Math.max(0,Math.floor(ms/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sec=s%60;
  return (d?d+'d ':'')+pad(h)+'h '+pad(m)+'m '+pad(sec)+'s'};
const $=id=>document.getElementById(id);

/* build list on the schedule page */
const list=$('sched');
if(list){
  const dFmt=new Intl.DateTimeFormat(undefined,{weekday:'long',hour:'2-digit',minute:'2-digit'});
  const mFmt=new Intl.DateTimeFormat(undefined,{month:'short'}),nFmt=new Intl.DateTimeFormat(undefined,{day:'numeric'});
  evs.forEach(e=>{const d=new Date(e.t),a=document.createElement('a');
    a.className='ev';a.href=e.url;a.target='_blank';a.rel='noopener';
    a.innerHTML=`<div class="date"><span class="date-m"></span><span class="date-d"></span></div><div><h3><span class="ev-name"></span><span class="badge b-next">Next</span><span class="badge b-live">Live</span></h3><div class="ev-meta"><span></span><span>Matcherino · Featured</span></div></div><span class="ev-go" aria-hidden="true">→</span>`;
    a.querySelector('.date-m').textContent=mFmt.format(d);a.querySelector('.date-d').textContent=nFmt.format(d);
    a.querySelector('.ev-name').textContent=e.name;a.querySelector('.ev-meta span').textContent=dFmt.format(d)+' · your time';
    e.a=a;list.appendChild(a)});
}

function tick(){const now=Date.now();let next=null,live=null,visible=0;
  evs.forEach(e=>{const done=now>e.t+LIVE_MS,isLive=now>=e.t&&!done;if(!done)visible++;
    if(isLive&&!live)live=e;if(!isLive&&!done&&e.t>now&&!next)next=e;
    if(e.a){e.a.hidden=done;e.a.classList.toggle('live',isLive);e.a.classList.remove('next')}});
  if(next&&next.a)next.a.classList.add('next');
  if($('schedEmpty'))$('schedEmpty').style.display=visible?'none':'block';
  const show=live||next,isLive=show&&show===live;
  /* countdown box on schedule page */
  if($('schedTop')){$('schedTop').hidden=!show;if(show){$('schedTopLbl').textContent=isLive?'Playing now:':'Next up:';$('schedTopName').textContent=show.name;$('schedTopCd').textContent=isLive?'':'in '+left(show.t-now)}}
  /* chip on the home page */
  if($('heroNext')){$('heroNext').classList.toggle('on',!!show);if(show){$('heroNextLbl').textContent=isLive?'Live now':'Next match';$('heroLiveDot').style.display=isLive?'inline-block':'none';
    $('heroNextName').textContent=show.name;$('heroNextCd').textContent=isLive?'':'in '+left(show.t-now)}}
}
tick();setInterval(tick,1000);
})();
