/* Spring 2027 · an independent local GSAP timeline. All text, links and artwork render without it. */
(() => {
 'use strict';
 const $ = s => document.querySelector(s), hero = $('#ny-hero');
 if (!hero) return;
 const locale = document.documentElement.lang;
 const hk = location.hostname === 'cn.globalprotectionwall.com';
 const wall = new URL('https://global-protection.jerryzuhow77.chatgpt.site/');
 wall.searchParams.set('region',hk?'hk':'tw');wall.searchParams.set('lang',locale);wall.hash='guest-message';
 const hub=new URL('/child-advocacy-site/global-protection-wall/',location.origin);
 hub.searchParams.set('region',hk?'hk':'tw');hub.searchParams.set('lang',locale);
 document.querySelectorAll('[data-ny-wall],a[href*="region="][href*="#guest-message"]').forEach(el=>{
   // Keep the explicit writing action pointed at the original guest form.
   el.href=el.hasAttribute('data-ny-wall')&&!el.closest('.ny-actions')?hub.href:wall.href;
 });
 const menu = $('#ny-top .mobile-menu');
 menu?.addEventListener('click',ev=>{if(ev.target.closest('a')) menu.open=false;});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu?.open){menu.open=false;menu.querySelector('summary')?.focus();}});
 const latest = $('#cpa-latest-cards');
 if(latest){
   for (const item of latest.children) item.hidden=false;
   const toggle=$('#home-latest-25-20261118 button');
   if(toggle) toggle.hidden=true;
 }
 // Keep the hearing video with its invitation before the detailed schedule.
 const feature=$('#court-hearing-home-20270108'), schedule=$('#october-action-focus');
 if(feature&&schedule&&feature.parentElement===schedule.parentElement) schedule.before(feature);
 const calendar=$('#ny-calendar');
 function dates(){
   const now=new Date(Date.now()+8*3600000).toISOString().slice(0,10);
   let count=0;
   calendar.querySelectorAll('time').forEach(t=>{
     const past=t.dateTime.slice(0,10)<now;
     t.parentElement.hidden=past;
     if (!past) count++;
   });
   calendar.querySelector('.ny-empty').hidden=!!count;
   calendar.querySelector('.ny-note').hidden=!count;
   calendar.querySelector('.ny-dates').hidden=!count;
 }
 dates();
 window.addEventListener('pageshow', dates);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden) dates();});
 const gs = window.gsap;
 if(!gs) return;
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const stage = gs.timeline({paused:true,defaults:{ease:'sine.inOut'}});
 const repeat = {yoyo:true,repeat:-1};
 const sun = document.createElement('span');
 sun.className='folio-dawn';
 hero.querySelector('.ny-pan').append(sun);
 stage.fromTo(sun,{opacity:.3,scale:.92},{opacity:.87,scale:1.1,duration:5.6,...repeat},0);
 const oscillate=(target,start,end,duration,origin)=>{
   stage.fromTo(target,{rotation:start,svgOrigin:origin},{rotation:end,duration,...repeat},0);
 };
 oscillate('#ny-large',-2.4,2.8,3.55,'1881 50');
 oscillate('#ny-small',3.2,-3.5,2.85,'1352 85');
 stage.fromTo('.ny-light',{opacity:.12},{opacity:.67,duration:2.7,stagger:.58,...repeat},0)
  .fromTo('.ny-fog',{x:-40,opacity:.33},{x:48,opacity:.73,duration:10,...repeat},0)
  .fromTo('.ny-fog-near',{x:68,opacity:.22},{x:-64,opacity:.59,duration:12,...repeat},0)
  .fromTo('#ny-boat',{x:-17},{x:23,duration:6,...repeat},0)
  .to('#ny-boat',{y:-3,rotation:2.1,svgOrigin:'1040 632',duration:1.65,...repeat},0)
  .to('.ny-reflection',{opacity:.25,scaleX:1.38,svgOrigin:'1041 639',duration:1.9,...repeat},0);
 const lamb=gs.timeline({repeat:-1,repeatDelay:6.6,defaults:{ease:'sine.inOut'}});
 lamb.to('#ny-head',{rotation:6.7,svgOrigin:'1664 527',duration:1.2})
  .to('#ny-flap',{rotation:-14,svgOrigin:'1646 499',duration:.22,repeat:1,yoyo:true},.91)
  .to('#ny-head',{rotation:0,svgOrigin:'1664 527',duration:1.45},1.77);
 stage.add(lamb,1.8);
 const intro=gs.timeline({paused:true});
 intro.fromTo('.ny-pan',{clipPath:'ellipse(53% 99% at 81% 45%)',opacity:.78},{opacity:1,clipPath:'ellipse(111% 137% at 81% 45%)',clearProps:'clipPath,opacity',duration:1.6,ease:'power2.out'},0)
 .fromTo('.ny-glyph',{clipPath:'polygon(0 0,0 0,0 0,0 0)',y:5},{clipPath:'polygon(0 0,110% 0,110% 110%,0 110%)',y:0,ease:'power2.out',duration:.56,stagger:{amount:.83},clearProps:'clipPath,transform'},.06)
 .fromTo('#home-title i',{opacity:0,scale:1.8,rotation:-13},{opacity:1,scale:1,rotation:5,ease:'back.out(2)',duration:.42},1.24)
 .fromTo('#ny-calendar .ny-row',{opacity:.7,y:6},{opacity:1,y:0,clearProps:'opacity,transform',duration:.44,stagger:.08},.48);
 let paused=true, inView=true, started=false, reading=false;
 const reveals=new Set();
 function update(){
   const visible=inView&&!reading&&!document.hidden&&!paused;
   if(visible){stage.play();if(!started){started=true;intro.play();}}else{
     stage.pause();
     if(started)intro.progress(1).pause();
   }
   if(paused){stage.time(0).pause();intro.progress(1).pause();started=true;reveals.forEach(t=>t.progress(1));}
 }
 if ('IntersectionObserver' in window) {
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;update()}).observe(hero);
  const io=new IntersectionObserver(entries=>{
   const cards=entries.filter(e=>e.isIntersecting).map(e=>e.target);
   for(const card of cards)io.unobserve(card);
   if(!cards.length||paused||document.hidden)return;
   const tween=gs.fromTo(cards,{y:12,opacity:.72},{y:0,opacity:1,duration:.48,stagger:{each:.065,grid:'auto'},ease:'power2.out',clearProps:'opacity,transform',onComplete:()=>reveals.delete(tween)});
   reveals.add(tween);
  },{threshold:.05});
  document.querySelectorAll('#cpa-latest-cards>li,#observation-directory>a,#home-sections .portal-card').forEach(card=>io.observe(card));
 }
 document.addEventListener('visibilitychange',update);
 document.addEventListener('ny-media-state',e=>{reading=e.detail;update()});
 document.addEventListener('ny-motion-state',e=>{paused=!!e.detail;update()});
 let pref=motion.matches;
 try{pref=pref||localStorage.getItem('cpa-spring-pause')==='1'}catch{}
 paused=pref;update();
 hero.dataset.animation=gs.version;
})();