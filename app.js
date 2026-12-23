// Loaded in <head> so the intro never flashes. The page, its links and the project filter work without this file.
'use strict'
{
 const root=document.documentElement,store={get(){try{return sessionStorage.getItem('intro')}catch{return 1}},set(){try{sessionStorage.setItem('intro','1')}catch{}}}
 const wantsBrief=new URLSearchParams(location.search).get('hr')==='1'
 if(!wantsBrief&&!location.hash&&!store.get())root.classList.add('intro')
 document.addEventListener('DOMContentLoaded',()=>{
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],app=$('#app'),boot=$('#boot'),brief=$('#brief')
  const openBrief=()=>{if(!brief.open)brief.showModal()}
  all('[data-brief],[data-copy]').forEach(b=>b.hidden=false)
  $('[data-brief]').onclick=openBrief
  $('[data-close]').onclick=()=>brief.close()
  brief.addEventListener('click',e=>{if(e.target===brief||e.target.closest('a'))brief.close()})
  const leave=then=>{
   if(!root.classList.contains('intro')||root.classList.contains('leaving'))return
   store.set();app.inert=false;root.classList.add('leaving')
   setTimeout(()=>{root.classList.remove('intro','leaving');if(then)openBrief();else $('#main').focus({preventScroll:true})},matchMedia('(prefers-reduced-motion:reduce)').matches?0:320)
  }
  if(root.classList.contains('intro')){
   app.inert=true;$('[data-start]').focus()
   boot.addEventListener('click',e=>{const b=e.target.closest('button');if(b)leave(b.dataset.start==='brief')})
   document.addEventListener('keydown',e=>{if(!root.classList.contains('intro')||e.target.closest?.('a,button'))return;if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();leave()}})
   boot.addEventListener('keydown',e=>{if(e.key==='Escape')return leave();if(e.key!=='Tab')return;const f=all('#boot a,#boot button'),i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}})
  }
  const pick=()=>{const k=$('[name=track]:checked').value;all('.track').forEach(s=>s.hidden=s.dataset.t!==k)};all('[name=track]').forEach(r=>r.onchange=()=>{pick();brief.scrollTop=0});pick()
  if(wantsBrief)openBrief()
  all('[data-copy]').forEach(b=>{const label=b.textContent;b.setAttribute('aria-live','polite');b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(b.dataset.copy)}catch{ok=false}b.textContent=ok?b.dataset.done:b.dataset.fail;setTimeout(()=>b.textContent=label,2200)}})
  // A link to a project shows it, even when the filter is hiding its field.
  const reveal=h=>{const p=/^#[\w-]+$/.test(h)&&$(h);if(p&&p.matches('.prj')&&!p.checkVisibility()){$('[name=field]').click();p.scrollIntoView()}}
  addEventListener('hashchange',()=>reveal(location.hash));document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)reveal(a.hash)});reveal(location.hash)
  // Keep the reader's place when switching language.
  const lang=$('.lang'),links=all('#nav a'),secs=links.map(a=>$(a.hash)),base=lang.getAttribute('href')
  let queued=false
  const spy=()=>{queued=false
   const end=innerHeight+scrollY>=root.scrollHeight-4,cur=end?secs.at(-1):secs.findLast(s=>s.getBoundingClientRect().top<=innerHeight*.35)
   links.forEach((a,i)=>secs[i]===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
   lang.href=base+(cur?'#'+cur.id:'#hero')}
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(spy)}},{passive:true});addEventListener('resize',spy,{passive:true});spy()
 })
}
