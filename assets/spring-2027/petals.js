/* Shared by all public pages. No frameworks, analytics or remote calls required. */
(()=>{
 'use strict';
 if(window.__cpaSpring2027||!document.body||window.top!==window.self)return;
 window.__cpaSpring2027=true;
 const home=document.getElementById('ny-hero'), mq=matchMedia('(prefers-reduced-motion: reduce)'), narrow=matchMedia('(max-width:700px)');
 const key='cpa-spring-pause';
 const read=()=>{try{return localStorage.getItem(key)==='1'}catch{return false}};
 let pause=mq.matches||read(), hidden=false;
 const season=document.createElement('style');
 season.textContent='.cpa-global-sleigh,.winter-snow-layer,.winter-page-snow-layer,.panorama-sleigh,.winter-hero-sleigh,.winter-top-sleigh,.winter-lost-sleigh,#cpa-direct-luxe-sleigh,#cpa-home-sleigh{display:none!important;animation:none!important} @media print{#ny-blossoms,#ny-petal-toggle,#ny-motion{display:none!important}}';
 document.head.appendChild(season);
 const host=document.createElement('div');
 host.id='ny-blossoms'; host.setAttribute('aria-hidden','true');
 host.style.cssText='pointer-events:none!important;position:fixed!important;inset:0!important;overflow:hidden!important;z-index:75!important;contain:strict;user-select:none!important;background:transparent!important;';
 document.body.appendChild(host);
 const button=document.getElementById('ny-motion')||document.createElement('button');
 if(!button.isConnected){
   button.type='button';button.id='ny-petal-toggle';
   button.style.cssText='position:fixed;display:grid;place-items:center;left:max(8px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));padding:0;margin:0;width:38px;height:38px;min-width:0;min-height:0;border:1px solid #d3b992;border-radius:50%;background:#fffaf1ee;color:#8a3524;z-index:76;cursor:pointer;box-shadow:0 2px 6px #1f37271a;line-height:1;font-size:18px';
   document.body.appendChild(button);
 }
 button.hidden=false;
 const labels={'zh-Hant':['暫停新春動畫','播放新春動畫'],'zh-Hans':['暂停新春动画','播放新春动画'],en:['Pause seasonal motion','Play seasonal motion'],ja:['新春のアニメーションを停止','新春のアニメーションを再生']};
 const petals=[];
 function build(){
   petals.forEach(a=>a.cancel());petals.length=0;host.replaceChildren();
   if(pause||!host.animate)return;
   const compact=narrow.matches, count=home?(compact?7:14):(compact?2:5);
   for(let i=0;i<count;i++){
     const el=document.createElement('i'),w=(home?7:5)+i%4,side=i%2?1:-1;
     const offset=1+(i*7%11)*(home&&!compact?.95:compact?.22:.38);
     const x=home&&!compact&&i%3===0?40+(i*13%42):side<0?offset:100-offset;
     const d=compact?.62:home?3.5:1.25;
     el.style.cssText='position:absolute!important;pointer-events:none!important;background:linear-gradient(125deg,#b33125,#e97a5c 75%,#f8b497);border-radius:84% 24% 75% 20%;box-shadow:inset 1px 0 #962d2455;left:'+x+'%;top:-3%;width:'+w+'px;height:'+w*1.56+'px;will-change:transform,opacity';
     host.append(el);
     const duration=10500+(i*1693)%5550,opacity=home?.66:.36;
     const frames=[[-.1,0,0,0],[19,1,.8,91],[43,-.8,.95,162],[67,1.2,.83,250],[86,-.65,.68,323],[108,.4,0,419]].map(([y,dx,o,a],j)=>({opacity:o*opacity,transform:'translate3d('+side*d*dx+'vw,'+y+'vh,0) rotate('+(a+33*i)+'deg) rotateY('+(j%2?57:8)+'deg)'}));
     petals.push(el.animate(frames,{duration,iterations:Infinity,delay:-duration*((i*13%17)/17),easing:'linear'}));
   }
 }
 function activity(){
   const active=document.activeElement;
   hidden=document.hidden||!!document.fullscreenElement||!!document.querySelector('dialog[open],[aria-modal="true"]:not([hidden])')||
    !!active?.closest('textarea,input,select,[contenteditable="true"],form')||Array.from(document.querySelectorAll('video')).some(v=>!v.paused&&!v.ended);
   if(home) document.dispatchEvent(new CustomEvent('ny-media-state',{detail:hidden}));
   host.style.visibility=hidden||pause?'hidden':'visible';
   if(!home)button.style.visibility=hidden?'hidden':'visible';
   petals.forEach(a=>hidden||pause?a.pause():a.play());
 }
 function sync(){
   const lang=document.documentElement.lang||'zh-Hant';
   const strings=labels[lang]||labels[lang.split('-')[0]]||labels[lang.match(/CN|Hans/i)?'zh-Hans':'zh-Hant'];
   button.title=strings[Number(pause)];button.setAttribute('aria-label',button.title);
   button.dataset.paused=String(pause);
   if(!home)button.textContent=pause?'▷':'❀';
   build();activity();
   document.dispatchEvent(new CustomEvent('ny-motion-state',{detail:pause}));
 }
 button.addEventListener('click',()=>{pause=!pause;try{localStorage.setItem(key,pause?'1':'0')}catch{}sync()});
 window.addEventListener('storage',e=>{if(e.key===key){pause=mq.matches||read();sync()}});
 window.addEventListener('pageshow',e=>{if(e.persisted){pause=mq.matches||read();sync()}});
 mq.addEventListener('change',()=>{pause=mq.matches||read();sync()});
 narrow.addEventListener('change',()=>{build();activity()});
 for(const ev of ['play','pause','ended','fullscreenchange','visibilitychange','focusin','focusout','close','toggle'])document.addEventListener(ev,()=>requestAnimationFrame(activity),true);
 sync();
})();
/* Community shelf */
;(()=>{if(typeof document==='undefined'||!document.createElement||!document.head||typeof window==='undefined'||window.cpaShelfRequested)return;
 function attach(){if(window.cpaShelfRequested)return;window.cpaShelfRequested=true;const s=document.createElement('script');s.src='/child-advocacy-site/assets/community-shelf.js?v=20261230-1';document.head.appendChild(s)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});else attach();
})();
