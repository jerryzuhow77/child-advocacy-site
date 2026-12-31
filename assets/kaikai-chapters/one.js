(()=>{
'use strict';
const info=document.getElementById('kk-data');
if(!info)return;
const {labels:L,sections,lines,assets}=JSON.parse(info.textContent);
const $=id=>document.getElementById('kk-'+id),en=document.documentElement.lang==='en';
const motion=matchMedia('(prefers-reduced-motion: reduce)'),gs=window.gsap;
const key='kaikai-reading-v1-'+document.documentElement.lang;
let part=0,index=0,cues=[],running=false,tl,remaining=0,timer,until=0;
const chapterLang=document.documentElement.lang;
const preferences=({'zh-Hant':['慢速閱讀','放大字幕','靜態模式','閱讀設定'],'zh-Hans':['慢速阅读','放大字幕','静态模式','阅读设置'],en:['Slower pace','Larger text','Still mode','Reading settings'],ja:['ゆっくり読む','字幕を拡大','静止モード','読書設定']})[chapterLang]||['Slower pace','Larger text','Still mode','Reading settings'];
const prefsKey='kaikai-view-preferences-v1';
let prefs={slow:false,large:false,still:false};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(prefsKey)||'{}'))}catch{}
const still=()=>motion.matches||prefs.still;
function savePrefs(){try{localStorage.setItem(prefsKey,JSON.stringify(prefs))}catch{}}
const settings=document.createElement('div');
settings.className='kk-preferences';settings.setAttribute('role','group');settings.setAttribute('aria-label',preferences[3]);
const prefButtons={};
for(const [i,name] of ['slow','large','still'].entries()){
 const btn=document.createElement('button');btn.type='button';btn.textContent=preferences[i];settings.append(btn);prefButtons[name]=btn;
 btn.addEventListener('click',()=>{prefs[name]=!prefs[name];savePrefs();syncPrefs();if(name!=='large'){stop();draw()}});
}
function syncPrefs(){
 document.body.classList.toggle('kk-reading-large',!!prefs.large);
 document.body.classList.toggle('kk-reading-still',!!still());
 for(const name of ['slow','large','still'])prefButtons[name].setAttribute('aria-pressed',String(name==='still'?still():!!prefs[name]));
 prefButtons.still.disabled=motion.matches;
 $('play').hidden=still();
}
$('settings').append(settings);
syncPrefs();

function phrases(text,english) {
  const limit=english?82:28, base=english?32:10;
  let left=text.trim();
  const out=[];
  while(left.length>limit) {
    const slice=left.slice(0,limit);
    let cut=0;
    for(const pattern of (english?[/[.!?;:,]\s/g,/\s/g]:[/[。！？；，、：」「」…]/g,/[、。！？；，：のにてでとがは]/g])) {
      const hits=Array.from(slice.matchAll(pattern));
      if(hits.length&&hits.at(-1).index>=base){cut=hits.at(-1).index+1;break}
    }
    if(!cut)cut=limit;
    if(/[\uD800-\uDBFF]/.test(left[cut-1]))cut--;
    while(/[，。、；！？：」』）’”]/.test(left.charAt(cut)))cut++;
    out.push(left.slice(0,cut).trim());
    left=left.slice(cut).trimStart();
  }
  if(left)out.push(left);
  return out;
}
const parts=sections.map(([id])=>document.getElementById(id));
const resume=$('resume');
function restore(){
 try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(!saved||!parts[saved.p])return;
 resume.hidden=false;resume.textContent=L[6]+' · '+String(saved.p+1).padStart(2,'0');
 resume.onclick=()=>{select(saved.p,saved.i);jump(saved.reading?parts[saved.p]:$('screen'))}
 }catch{}
}
function save(p,i,reading=false){try{localStorage.setItem(key,JSON.stringify({p,i,reading}))}catch{}}
function jump(el){el?.scrollIntoView({block:'start',behavior:'instant'})}
function stop(){
 if(running)remaining=Math.max(.1,(until-performance.now())/1000);
 clearTimeout(timer);tl?.pause();running=false;$('play').textContent=L[9];$('play').setAttribute('aria-pressed','false');
}
function select(p,i=0){
 stop();part=p;$('pick').value=p;
 cues=lines[p].flatMap(([speaker,text],row)=>phrases(text,en).map(copy=>({speaker,copy,row})));
 $('read').href='#'+sections[p][0];index=Math.max(0,Math.min(Number.isFinite(i)?i:0,cues.length-1));draw();
}

// Joint centres and cut lines follow the pins in the eight original puppet poses.
// Each polygon is removed from the base and rendered once on its own hinge.
const pins={
 'f01':['54% 22%','34% 0%,76% 0%,76% 21%,59% 23%,55% 27%,45% 21%,34% 21%','72% 38%','72% 31%,78% 33%,100% 17%,100% 100%,78% 100%,78% 53%,67% 43%'],
 'f03':['41% 25%','16% 0%,54% 0%,54% 21%,45% 26%,44% 29%,33% 24%,16% 31%','59% 25%','55% 0%,100% 0%,100% 99%,67% 99%,66% 35%,60% 34%,54% 26%'],
 'f06':['55% 20%','36% 0%,78% 0%,78% 22%,62% 21%,57% 25%,52% 19%,36% 18%','72% 29%','72% 23%,100% 21%,100% 95%,78% 95%,78% 45%,68% 33%'],
 'f11':['51% 16%','28% 0%,65% 0%,62% 16%,54% 19%,47% 17%,28% 15%','59% 25%','62% 20%,73% 15%,73% 0%,100% 0%,100% 100%,71% 100%,71% 40%,56% 31%'],
 'm01':['43% 20%','22% 0%,54% 0%,48% 16%,43% 23%,32% 23%,22% 18%','39% 42%','5% 21%,29% 21%,40% 36%,42% 45%,25% 52%,5% 40%'],
 'm03':['33% 20%','21% 0%,44% 0%,38% 18%,32% 23%,22% 21%','52% 38%','51% 32%,60% 36%,58% 69%,46% 62%,48% 45%'],
 'm06':['35% 19%','22% 0%,50% 0%,41% 16%,35% 21%,22% 20%','51% 38%','48% 34%,57% 39%,52% 58%,57% 67%,39% 72%,38% 56%,44% 54%'],
 'm11':['32% 17%','26% 0%,43% 0%,43% 23%,33% 21%,26% 15%','32% 30%','34% 25%,43% 25%,43% 34%,34% 36%,29% 32%']
};
function rig(id,pose){
 const img=$(id),figure=img.parentElement,body=figure.parentElement;
 if(figure.dataset.pose===pose)return body;
 figure.dataset.pose=pose;
 const [neck,top,elbow,arm]=pins[id+pose];
 const path='0% 0%,100% 0%,100% 100%,0% 100%,0% 0%';
 const hole=points=>points+','+points.split(',')[0]+',0% 0%';
 const src=assets+(id==='f'?'female-':'male-')+pose+'.webp';
 img.src=src;
 if(window.CSS?.supports('clip-path','polygon(evenodd,0% 0%,100% 0%,0% 100%)')){
    img.style.clipPath='polygon(evenodd,'+path+','+hole(top)+','+hole(arm)+')';
    figure.querySelectorAll('.joint').forEach((joint,j)=>{
       joint.src=src;joint.style.clipPath='polygon('+(j?arm:top)+')';
       joint.style.transformOrigin=j?elbow:neck;joint.style.display='block';
    });
 }
 return body;
}
let lastPart=-1;
function stage(speaker,row){
 const changed=lastPart!==part;
 const board=$('screen');
 const female=rig('f',['01','03','06','01','03','06','01','11','03'][part]||'01');
 const male=rig('m',['01','06','03','01','06','03','06','01','11'][part]||'01');
 const players=[female,male],speaking=speaker===2?male:female,listener=speaker===2?female:male;
 const dir=speaker===2?-1:1;
 tl?.kill();tl=null;
 if(changed){
    $('plate').src=assets+'dv0'+(part+1)+'.webp';
    board.dataset.partNumber=part+1;
    board.style.setProperty('--tone',['#cf8c4b','#86ac96','#a1a5a9','#648ea8','#bea66b','#6a9a98','#8790a4','#9c7b9d','#eab77d'][part]);
    lastPart=part;
 }
 board.dataset.speaking=speaker;
 const joints=Array.from(board.querySelectorAll('.joint'));
 if(!gs)return;
 gs.set([...players,...joints,$('room'),$('plate'),$('light'),$('ray'),$('wash')],{clearProps:'transform,opacity'});
 gs.killTweensOf($('line'));gs.set($('line'),{clearProps:'transform,opacity'});
 if(still())return;
 const head=speaking.querySelector('.head'),sleeve=speaking.querySelector('.sleeve');
 const time=remaining,amount=[.8,1,.68,.55,.88,.72,1,.6,.55][part],beat=row%2?1:-1;
 gs.set(players,{transformOrigin:'50% 98%'});
 tl=gs.timeline({paused:true,defaults:{ease:'sine.inOut'}})
 .fromTo($('light'),{opacity:.36,xPercent:-dir*6},{xPercent:dir*5,opacity:.87,duration:time},0)
 .fromTo($('room'),{scale:1.035,xPercent:-dir*.95},{scale:1.085,xPercent:dir*.95,duration:time},0)
 .fromTo($('plate'),{scale:1.03,yPercent:1},{scale:1.065,yPercent:-1,duration:time},0)
 .to(speaking,{xPercent:dir*1.6,rotation:dir*amount,yPercent:-.9,duration:1.15,yoyo:true,repeat:1},.1)
 .to(head,{rotation:dir*amount*(beat===1?3.2:-2.4),duration:.68,repeat:1,yoyo:true},.22)
 .to(sleeve,{rotation:-dir*amount*(part===8?1:3.8),duration:.96,repeat:1,yoyo:true},.35)
 .to(listener.querySelector('.head'),{rotation:-dir*2.3*amount,duration:.76,repeat:1,yoyo:true},1.5)
 .to(listener,{rotation:-dir*amount,yPercent:.85,duration:1.35,repeat:1,yoyo:true},1.05)
 .to(speaking,{scaleY:1.009,duration:time*.23,yoyo:true,repeat:1},time*.52)
 .fromTo($('ray'),{scaleY:.6,opacity:.3},{scaleY:1,opacity:.68,duration:time*.74},.22)
 .to($('light'),{opacity:.52,duration:time*.14},time*.86);
 if(changed&&index===0)tl.fromTo($('wash'),{opacity:.9,scaleX:1},{opacity:0,scaleX:.08,immediateRender:false,duration:1.3,ease:'power2.out'},0);
 gs.fromTo($('line'),{opacity:.78,x:-dir*6},{opacity:1,x:0,duration:.28,overwrite:true});
}

function draw(){
 const {speaker,copy,row}=cues[index];
 const tag=speaker===1?'female':speaker===0?'both':'male';
 $('label').textContent=L[30+speaker];$('line').textContent=copy;$('caption').dataset.speaker=tag;
 $('num').textContent=(index+1)+' / '+cues.length;
 $('bar').value=(index+1)/cues.length;$('prev').disabled=index===0;$('next').disabled=index===cues.length-1;
 remaining=Math.min(10,Math.max(5,en?copy.split(/\s+/).length*.47+1.7:copy.length*.25+1.8))*(prefs.slow?1.55:1);
 stage(speaker,row);
}
function play(){
 if(cinema)unmount();
 if(still()){advance(1);return}
 if($('play').textContent===L[11]){index=0;draw()}
 running=true;$('play').textContent=L[10];$('play').setAttribute('aria-pressed','true');
 save(part,index);tl?.play();until=performance.now()+remaining*1000;
 timer=setTimeout(()=>{if(index===cues.length-1){stop();$('play').textContent=L[11];return}index++;draw();play()},remaining*1000);
}
function advance(by){stop();index=Math.max(0,Math.min(cues.length-1,index+by));draw();save(part,index)}
$('play').onclick=()=>running?stop():play();
$('next').onclick=()=>advance(1);$('prev').onclick=()=>advance(-1);
$('pick').onchange=event=>{const playing=running;select(+event.target.value);save(part,0);if(playing&&!still())play()};
$('read').onclick=()=>{stop();save(part,index,true)};
$('watch').onclick=()=>{jump($('screen'));if(!running&&!still())play()};
document.querySelectorAll('[data-part]').forEach(button=>button.onclick=()=>{
 select(+button.dataset.part);jump($('screen'));if(!still())play()
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
addEventListener('pagehide',stop);
motion.addEventListener('change',()=>{stop();tl?.kill();if(gs)gs.set([$('room'),$('f'),$('m'),$('light'),$('ray')],{clearProps:'transform,opacity'});syncPrefs();draw()});
syncPrefs();
select(0);restore();

const theatre=$('screen'),full=$('full'),fullLabel=full.textContent;
const inTheatre=()=>theatre.classList.contains('kk-expanded');
function setTheatre(on){
 theatre.classList.toggle('kk-expanded',on);document.body.classList.toggle('kk-in-show',on);
 full.textContent=on?full.dataset.exit:fullLabel;full.setAttribute('aria-pressed',String(on));
 if(on)theatre.scrollTop=0;
}
function leaveTheatre(){
 setTheatre(false);
 if(document.fullscreenElement===theatre)document.exitFullscreen().catch(()=>{});
}
full.hidden=false;
full.onclick=()=>{
 if(inTheatre()){leaveTheatre();jump(theatre);return}
 setTheatre(true);
 if(theatre.requestFullscreen&&document.fullscreenEnabled)theatre.requestFullscreen().catch(()=>{});
};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&inTheatre()){leaveTheatre();jump(theatre)}});
document.addEventListener('keydown',e=>{
 if(inTheatre()&&e.key==='Escape')leaveTheatre();
 if(inTheatre()&&e.key==='Tab'){
  const list=[...theatre.querySelectorAll('button:not(:disabled),select,a,summary')].filter(el=>el.offsetWidth);
  const a=list[0],b=list.at(-1);
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}
  else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}
 }
});
$('read').addEventListener('click',()=>{if(inTheatre()){leaveTheatre();setTimeout(()=>jump(parts[part]),150)}});
addEventListener('pagehide',()=>{if(inTheatre())leaveTheatre()});
const panels=Array.from(document.querySelectorAll('.kk-index nav a,.record-card,.documentary-empty-shot'));
if(gs&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(!e.isIntersecting)return;
   observer.unobserve(e.target);
   if(still())return;
   if(e.target.matches('.documentary-empty-shot')){
     gs.timeline().fromTo(e.target.querySelector('.empty-shot-light'),{opacity:.18},{opacity:1,duration:1.8})
      .fromTo(e.target.querySelector('figcaption'),{y:10,opacity:.55},{opacity:1,y:0,duration:1},.48);
   }else gs.fromTo(e.target,{opacity:.68,y:12},{opacity:1,y:0,duration:.72,clearProps:'opacity,transform',ease:'power2.out'});
 }),{rootMargin:'0px 0px -4%'});
 panels.forEach(p=>observer.observe(p));
}
const chapterTwo=document.querySelector('a.kk-next');
chapterTwo?.addEventListener('click',e=>{
 if(still()||!gs||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0||e.defaultPrevented)return;
 e.preventDefault();if(document.querySelector('.kk-door'))return;
 const door=document.createElement('div');door.className='kk-door';door.setAttribute('aria-hidden','true');
 door.innerHTML='<i></i><i></i>';document.body.append(door);
 const safety=setTimeout(()=>door.remove(),2400);
 addEventListener('pagehide',()=>{door.remove();clearTimeout(safety)},{once:true});
 gs.timeline({onComplete:()=>location.assign(chapterTwo.href)}).fromTo(door,{opacity:0},{opacity:1,duration:.22})
   .to(door.children[0],{xPercent:-100,duration:.72,ease:'power2.inOut'},.11)
   .to(door.children[1],{xPercent:100,duration:.72,ease:'power2.inOut'},.11);
});


// Reuse Justice-For-Kaikai's refined Chair Maiden plate, portrait cut and cue sheet.

// Mount one original production at a time. No video, sound or remote player loads while reading.
const filmForm=document.querySelector('.kk-archive'),filmLabels=filmForm.dataset;
const films=Array.from(document.querySelectorAll('[data-cinema]'));
let cinema=null;
function unmount(refocus=false){
 if(!cinema)return;
 const {box,toggle,controls,frame,timeout,observer}=cinema;
 cinema=null;observer?.disconnect();clearTimeout(timeout);
 frame.remove();controls.remove();toggle.hidden=false;
 toggle.setAttribute('aria-expanded','false');box.classList.remove('is-playing');
 if(refocus){toggle.focus({preventScroll:true});jump(box)}
}
function mount(box){
 if(!box)return;
 stop();unmount();const toggle=box.querySelector('.kk-start');
 const controls=document.createElement('div');controls.className='kk-film-tools';
 const label=document.createElement('strong');label.setAttribute('role','status');
 const title=toggle.querySelector('b').textContent;
 label.textContent=filmLabels.loading;
 const close=document.createElement('button');close.type='button';close.textContent='× '+filmLabels.close;
 controls.append(label,close);
 const frame=document.createElement('iframe');
 frame.title=title;frame.className='kk-player';frame.allow='fullscreen';
 frame.src=assets+'reel.html?v=261231d&lang='+encodeURIComponent(chapterLang)+'&scene='+box.dataset.cinema+(still()?'&still=1':'');
 const timeout=setTimeout(()=>{label.textContent=filmLabels.slow},15500);
 const observer=window.IntersectionObserver?new IntersectionObserver(es=>{
   if(!es[0].isIntersecting&&frame.contentWindow)frame.contentWindow.postMessage('kk-pause',location.origin);
 }):null;
 cinema={box,toggle,controls,frame,label,timeout,observer,title};
 toggle.hidden=true;toggle.setAttribute('aria-expanded','true');
 box.classList.add('is-playing');toggle.after(controls,frame);
 close.onclick=()=>unmount(true);$('collection').value=box.dataset.cinema;
 jump(box);close.focus({preventScroll:true});
}
window.addEventListener('message',e=>{
 if(!cinema||e.origin!==location.origin||e.source!==cinema.frame.contentWindow||e.data?.sceneId!==cinema.box.dataset.cinema)return;
 if(e.data.type==='kk-ready'){
   clearTimeout(cinema.timeout);cinema.label.textContent=cinema.title;
   cinema.observer?.observe(cinema.frame);
 }else if(e.data.type==='kk-close')unmount(true);
});
filmForm.querySelector('button').textContent=filmLabels.play;
filmForm.onsubmit=e=>{e.preventDefault();mount(films.find(box=>box.dataset.cinema===$('collection').value))};
for(const box of films)box.querySelector('.kk-start').onclick=()=>mount(box);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cinema)unmount(true)});
addEventListener('pagehide',()=>unmount());
if(gs&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(!e.isIntersecting)return;
   const box=e.target;observer.unobserve(box);
   if(still())return;
   const photo=box.querySelector('.kk-still img'),type=box.dataset.kind;
   const tl=gs.timeline({defaults:{ease:'power2.out'}});
   if(type==='FM')tl.fromTo(photo,{scale:1.12},{scale:1,duration:2.35},0);
   else if(type==='SP')tl.fromTo(box.querySelector('.kk-still img+img'),{rotation:-6,xPercent:-7,transformOrigin:'42% 95%'},{rotation:0,xPercent:0,duration:1.46},0);
   else tl.fromTo(photo,{xPercent:-6,scale:1.16},{xPercent:0,scale:1,duration:1.9},0);
   tl.fromTo(box.querySelector('.kk-title'),{opacity:.68,y:9},{opacity:1,y:0,duration:.66},.1);
 }),{threshold:.1});films.forEach(box=>observer.observe(box));
}

const introKey='kk-chair-refined-v1-'+chapterLang;
let activeIntro, revealTL;
function revealPoster(){
 if(!gs||still())return;
 revealTL?.progress(1);
 revealTL=gs.timeline({defaults:{ease:'power2.out'}})
   .fromTo('.kk-paint img:first-child',{scale:1.04},{scale:1,duration:2.3},0)
   .fromTo('.kk-paint img:last-child',{rotation:-2,yPercent:3},{rotation:0,yPercent:0,transformOrigin:'50% 98%',duration:1.65},0)
   .fromTo('#kk-head > *',{opacity:.6,y:10},{opacity:1,y:0,duration:.66,stagger:.09,clearProps:'opacity,transform'},0);
}
function openLegend(){
 if(activeIntro)return;
 if(cinema)unmount();
 stop();revealTL?.progress(1);
 const p=$('opening').content.firstElementChild.cloneNode(true);
 const q=s=>p.querySelector(s),qa=s=>Array.from(p.querySelectorAll(s));
 const skip=q('#kk-skip'),pause=q('#kk-pause'),sound=q('#kk-sound');
 const soundLabel=sound.textContent,pauseLabel=pause.textContent;
 let ctx,master,pointerHandler,audio,done=false,paused=false,timeout,loops=[];
 const reduced=still(),gsap=gs;
 function finish(read=false){
   if(done)return;
   done=true;clearTimeout(timeout);
   if(pointerHandler)p.removeEventListener('pointermove',pointerHandler);
   document.removeEventListener('visibilitychange',visibility);
   removeEventListener('pagehide',hide);
   motion.removeEventListener('change',hide);
   if(audio){audio.pause();audio.removeAttribute('src');audio.load()}
   master?.kill();loops.forEach(t=>t.kill());ctx?.revert();
   if(p.open&&p.close)p.close();
   p.remove();document.body.classList.remove('kkp6-open');activeIntro=null;
   if(read===true){jump($('story'));$('story').setAttribute('tabindex','-1');$('story').focus({preventScroll:true})}
   else if(!document.hidden){revealPoster()}
 }
 function hide(){finish()}
 function visibility(){if(document.hidden&&!paused)togglePause()}
 function togglePause(){
   paused=!paused;
   [master,...loops].forEach(t=>t?.paused(paused));clearTimeout(timeout);
   if(!paused)timeout=setTimeout(hide,19500);
   pause.textContent=paused?pause.dataset.resume:pauseLabel;
   if(paused)audio?.pause();
   else if(sound.getAttribute('aria-pressed')==='true')startSound();
 }
 function startSound(){
   if(!audio){
     audio=new Audio();
     audio.src='https://jerryzuhow77.github.io/Justice-For-Kaikai/public/media/prologue-chair-maiden.m4a';
     audio.volume=.4;
     audio.onended=()=>{sound.setAttribute('aria-pressed','false');sound.textContent=soundLabel};
   }
   sound.setAttribute('aria-pressed','true');sound.textContent=sound.dataset.disable;
   audio.play().catch(error=>{
      if(done||error.name==='AbortError')return;
      sound.setAttribute('aria-pressed','false');sound.textContent=sound.dataset.error;
   });
 }
 p.addEventListener('cancel',e=>{e.preventDefault();finish()});
 p.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();finish()}});
 skip.onclick=hide;q('#kk-direct').onclick=()=>finish(true);
 pause.onclick=togglePause;
 sound.onclick=()=>{
    if(sound.getAttribute('aria-pressed')==='true'){
       audio?.pause();sound.setAttribute('aria-pressed','false');sound.textContent=soundLabel;
    }else{if(paused)togglePause();startSound()}
 };
 activeIntro=p;document.body.append(p);document.body.classList.add('kkp6-open');
 if(p.showModal)p.showModal();else{p.setAttribute('open','');skip.focus()}
 try{sessionStorage.setItem(introKey,'seen')}catch{}
 addEventListener('pagehide',hide);
 motion.addEventListener('change',hide);
 if(!gsap||reduced){pause.hidden=true;p.classList.add('still-intro');return}
 document.addEventListener('visibilitychange',visibility);
 timeout=setTimeout(hide,19500);
 try{
 ctx=gsap.context(()=>{const art=q(".kkp6__artboard"),plate=q(".kkp6__plate"),lines=qa(".kkp6__line"),bridge=q(".kkp6__bridge"),progress=q(".kkp6__progress i"),left=q(".kkp6__motion--left"),right=q(".kkp6__motion--right"),arm=q(".kkp6__motion--arm"),chair=q(".kkp6__motion--chair"),lantern=q(".kkp6__motion--lantern"),shadow=q(".kkp6__chair-shadow");gsap.set(p,{autoAlpha:1});gsap.set(progress,{scaleX:0,transformOrigin:"0% 50%"});if(reduced){gsap.set(lines,{autoAlpha:1});gsap.set(bridge,{autoAlpha:1});gsap.set(progress,{scaleX:1});master=gsap.delayedCall(7.2,finish);return}
      loops.push(gsap.to(".kkp6__fog--a",{xPercent:6,yPercent:-2,opacity:.26,duration:11.5,repeat:-1,yoyo:true,ease:"sine.inOut"}),gsap.to(".kkp6__fog--b",{xPercent:-6,yPercent:2,opacity:.22,duration:14,repeat:-1,yoyo:true,ease:"sine.inOut"}),gsap.to(".kkp6__rain",{backgroundPosition:"80px 240px",opacity:.16,duration:8.5,repeat:-1,ease:"none"}),gsap.to(".kkp6__dust",{xPercent:1.5,yPercent:-5,backgroundPosition:"120px -90px,-80px -150px",duration:13,repeat:-1,yoyo:true,ease:"none"}),gsap.to(".kkp6__chair-light",{opacity:.82,scale:1.035,duration:2.7,repeat:-1,yoyo:true,ease:"sine.inOut"}),gsap.to(".kkp6__lantern-light",{opacity:.72,scale:1.045,duration:1.9,repeat:-1,yoyo:true,ease:"sine.inOut"}),gsap.to(left,{rotation:.1,x:1.4,y:-1.1,duration:4.1,repeat:-1,yoyo:true,ease:"sine.inOut"}),gsap.to(right,{rotation:-.12,x:-1.5,y:-1.2,duration:4.35,repeat:-1,yoyo:true,ease:"sine.inOut",delay:.45}),gsap.to(lantern,{y:-1.2,opacity:.36,duration:2.2,repeat:-1,yoyo:true,ease:"sine.inOut"}),gsap.to(progress,{scaleX:1,duration:11.9,ease:"none"}));
      if(matchMedia("(pointer:fine)").matches){pointerHandler=e=>{const r=p.getBoundingClientRect(),nx=(e.clientX-r.left)/r.width-.5,ny=(e.clientY-r.top)/r.height-.5;gsap.to(art,{x:nx*7,y:ny*4,duration:1.1,ease:"power2.out",overwrite:"auto"})};p.addEventListener("pointermove",pointerHandler,{passive:true})}
      master=gsap.timeline({defaults:{ease:"power2.out"},onComplete:finish});master.fromTo(p,{filter:"brightness(.86)"},{filter:"brightness(1)",duration:.78}).fromTo(art,{scale:1.015,filter:"brightness(.62) saturate(.62)"},{scale:1.068,filter:"brightness(1) saturate(.88)",duration:11.9,ease:"none"},0).fromTo(plate,{scale:1.025},{scale:1.075,duration:11.9,ease:"none"},0).from(".kkp6__motion",{autoAlpha:0,filter:"blur(6px)",duration:1.25,stagger:.09},.35).from(".kkp6__header",{autoAlpha:0,x:-13,duration:.78},.42).fromTo(skip,{scale:.94},{scale:1,duration:.5,ease:"back.out(1.6)"},.5).to(left,{rotation:.28,x:2.4,duration:1.08,ease:"sine.inOut"},1.5).to(right,{rotation:-.31,x:-2.7,duration:1.1,ease:"sine.inOut"},1.62).to(chair,{rotation:-.3,x:-1.2,y:-1,duration:.48,ease:"sine.inOut"},2.12).to(shadow,{x:7,scaleX:.95,duration:.48,ease:"sine.inOut"},2.12).to(chair,{rotation:.24,x:.8,y:0,duration:.62,ease:"sine.inOut"},2.6).to(shadow,{x:-5,scaleX:1.035,duration:.62,ease:"sine.inOut"},2.6).to(chair,{rotation:-.07,x:0,duration:.42,ease:"sine.inOut"},3.22).to(chair,{rotation:0,duration:.42,ease:"sine.inOut"},3.64).add(()=>lines[0].classList.add("is-spoken"),2.56).fromTo(lines[0],{y:10,filter:"blur(1.5px)",opacity:.68},{y:0,filter:"blur(0px)",opacity:1,duration:1.08},2.56).add(()=>lines[1].classList.add("is-spoken"),4.08).fromTo(lines[1],{y:10,filter:"blur(1.5px)",opacity:.68},{y:0,filter:"blur(0px)",opacity:1,duration:1.08},4.08).to(arm,{rotation:-.48,x:-4.2,y:-2,duration:1.38,ease:"sine.inOut"},4.22).to(chair,{rotation:.12,duration:.68,ease:"sine.inOut"},4.9).to(chair,{rotation:-.07,duration:.68,ease:"sine.inOut"},5.58).to(chair,{rotation:0,duration:.46,ease:"sine.inOut"},6.26).add(()=>lines[2].classList.add("is-spoken"),5.66).fromTo(lines[2],{y:9,filter:"blur(1.5px)",opacity:.68,scale:.98},{y:0,filter:"blur(0px)",opacity:1,scale:1,duration:1.16},5.66).to([left,right,arm,lantern],{opacity:.12,duration:1.2,ease:"sine.inOut"},6.78).to(chair,{opacity:.46,filter:"brightness(1.2) contrast(1.12)",duration:1.1},6.82).fromTo(bridge,{y:10,opacity:.68},{y:0,opacity:1,duration:1.05},7.18).to(lines,{opacity:.62,duration:.82},7.26).to({}, {duration:2.58},9.32)},p);
 master.fromTo(q('.kk-corridor'),{autoAlpha:0,clipPath:'inset(0 49% 0 49%)'},{autoAlpha:1,clipPath:'inset(0 0% 0 0%)',duration:1.16,ease:'power2.inOut'},10.95)
   .fromTo(q('.kk-corridor span'),{y:14,opacity:0},{y:0,opacity:1,duration:.92},11.5)
   .to(p,{autoAlpha:0,duration:.7,ease:'sine.inOut'},12.9);
 if(document.hidden)visibility();
 }catch(err){console.warn('Prologue playback',err);finish()}
}
$('replay').hidden=false;$('replay').onclick=openLegend;
let seen=false;try{seen=sessionStorage.getItem(introKey)==='seen'}catch{}
const forceIntro=new URLSearchParams(location.search).get('intro')==='1';
if(!location.hash&&(forceIntro||(!seen&&!still()&&gs&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')))openLegend();
else if(!location.hash)revealPoster();


if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){const p=parts.indexOf(e.target);save(p,0,true);if(gs&&!still())gs.fromTo(e.target,{opacity:.7,y:9},{opacity:1,y:0,duration:.45,overwrite:true})}}),{rootMargin:'0px 0px -36% 0px'});
 parts.filter(Boolean).forEach(h=>io.observe(h));
 new IntersectionObserver(es=>{if(!es[0].isIntersecting&&running)stop()}).observe($('screen'));
}

document.querySelectorAll('.kk-text table').forEach(t=>{const w=document.createElement('div');w.tabIndex=0;w.className='kk-table';t.before(w);w.append(t)});
document.querySelectorAll('.kk-text p').forEach(p=>{
 let marker=p.querySelector('code,span[id]');if(!marker||!/^S\d\d-L\d+/.test(marker.id||marker.textContent))return;
 p.classList.add('kk-quote');if(/^(男|Man|Male|男性)/i.test(p.querySelector('strong')?.textContent||''))p.classList.add('kk-response');
 if(p.parentElement.tagName==='LI')p.parentElement.classList.add('kk-item');
});
})();