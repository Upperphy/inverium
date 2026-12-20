(()=>{
document.documentElement.classList.replace('no-js','js');
const yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();

/* nav background on scroll */
const nav=document.getElementById('nav');
const onScroll=()=>nav.classList.toggle('scrolled',scrollY>40||document.body.classList.contains('sub'));
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* menu */
const drawer=document.getElementById('drawer'),burger=document.getElementById('burger');
function openMenu(){drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');burger.setAttribute('aria-expanded','true');
  document.documentElement.style.overflow='hidden';setTimeout(()=>drawer.querySelector('.d-x').focus({preventScroll:true}),60)}
function closeMenu(){drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');burger.setAttribute('aria-expanded','false');document.documentElement.style.overflow=''}
burger.addEventListener('click',openMenu);
drawer.querySelectorAll('[data-close],.d-nav a').forEach(el=>el.addEventListener('click',closeMenu));
addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.classList.contains('open'))closeMenu()});
addEventListener('pageshow',closeMenu);

/* reveal on scroll (pages without their own script) */
if(!window.INV_CUSTOM_REVEAL){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}
})();
