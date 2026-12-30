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
$('screen').querySelector('.kk-tools').after(settings);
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
function draw(){
 const {speaker,copy,row}=cues[index],actor=speaker===1?$('f'):$('m'),other=speaker===1?$('m'):$('f');
 const pose=['01','03','06','11'][(part+row)%4];
 const tag=speaker===1?'female':speaker===0?'both':'male';
 $('label').textContent=L[30+speaker];$('line').textContent=copy;$('caption').dataset.speaker=tag;
 $('num').textContent=(index+1)+' / '+cues.length;
 $('bar').value=(index+1)/cues.length;$('prev').disabled=index===0;$('next').disabled=index===cues.length-1;
 remaining=Math.min(10,Math.max(5,en?copy.split(/\s+/).length*.47+1.7:copy.length*.25+1.8))*(prefs.slow?1.55:1);
 if(speaker===0){$('f').src=assets+'female-'+pose+'.webp';$('m').src=assets+'male-'+pose+'.webp'}else actor.src=assets+tag+'-'+pose+'.webp';tl?.kill();tl=null;
 if(still()&&gs)gs.set([$('room'),$('f'),$('m'),$('light'),$('ray')],{clearProps:'transform,opacity'});
 if(gs&&!still()){
   gs.set([actor,other],{transformOrigin:'50% 96%',yPercent:0,rotation:0});
   const dir=speaker===1?1:-1;const enter=speaker===0?[actor,other]:actor;
   gs.set([actor,other],{xPercent:0});
   tl=gs.timeline({paused:true})
    .fromTo($('light'),{opacity:.28,xPercent:-dir*6},{xPercent:dir*4,opacity:.86,duration:remaining,ease:'sine.inOut'},0)
    .fromTo($('room'),{scale:1.01},{scale:1.048,duration:remaining,ease:'sine.inOut'},0)
    .to(enter,{xPercent:speaker===0?0:dir*3,rotation:speaker===0?0:dir*1.8,yPercent:-1.8,duration:.9,ease:'sine.inOut'},.18)
    .to(other,{rotation:-dir*3,yPercent:1.8,duration:.85,ease:'sine.inOut'},.62)
    .to([actor,other],{xPercent:0,yPercent:0,rotation:0,duration:1.1,ease:'sine.inOut'},1.75)
    .fromTo($('ray'),{scaleY:.65,opacity:.36},{scaleY:1,opacity:.72,duration:remaining*.75,ease:'power2.inOut'},.2)
    .to($('light'),{opacity:.58,duration:Math.min(1.2,remaining*.15),ease:'sine.out'},remaining-Math.min(1.2,remaining*.15));
   gs.fromTo($('line'),{opacity:.75},{opacity:1,duration:.22,overwrite:true});
 }
}
function play(){
 if(still()){advance(1);return}
 if($('play').textContent===L[11]){index=0;draw()}
 running=true;$('play').textContent=L[10];$('play').setAttribute('aria-pressed','true');
 save(part,index);tl?.play();until=performance.now()+remaining*1000;
 timer=setTimeout(()=>{if(index===cues.length-1){stop();$('play').textContent=L[11];return}index++;draw();play()},remaining*1000);
}
function advance(by){stop();index=Math.max(0,Math.min(cues.length-1,index+by));draw();save(part,index)}
$('play').onclick=()=>running?stop():play();
$('next').onclick=()=>advance(1);$('prev').onclick=()=>advance(-1);
$('pick').onchange=event=>{select(+event.target.value);save(part,0)};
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
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){const p=parts.indexOf(e.target);save(p,0,true);if(gs&&!still())gs.fromTo(e.target,{opacity:.7,y:9},{opacity:1,y:0,duration:.45,overwrite:true})}}),{rootMargin:'0px 0px -36% 0px'});
 parts.filter(Boolean).forEach(h=>io.observe(h));
 new IntersectionObserver(es=>{if(!es[0].isIntersecting&&running)stop()}).observe($('screen'));
}
if(gs&&!still())gs.timeline().fromTo($('light'),{opacity:0},{opacity:.78,duration:1.8,ease:'sine.inOut'}).fromTo($('head'),{opacity:.7,y:10},{opacity:1,y:0,duration:.65},0);
document.querySelectorAll('.kk-text table').forEach(t=>{const w=document.createElement('div');w.tabIndex=0;w.className='kk-table';t.before(w);w.append(t)});
document.querySelectorAll('.kk-text p').forEach(p=>{
 let marker=p.querySelector('code,span[id]');if(!marker||!/^S\d\d-L\d+/.test(marker.id||marker.textContent))return;
 p.classList.add('kk-quote');if(/^(男|Man|Male|男性)/i.test(p.querySelector('strong')?.textContent||''))p.classList.add('kk-response');
 if(p.parentElement.tagName==='LI')p.parentElement.classList.add('kk-item');
});
})();