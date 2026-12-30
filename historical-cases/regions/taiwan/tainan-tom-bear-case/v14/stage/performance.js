// Static controller for the archived stage. The original article and character art are stored in the page.
(()=>{
'use strict';
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const lang=document.documentElement.lang, local=(a,b,c,d)=>({'zh-Hant':a,'zh-Hans':b,en:c,ja:d})[lang];
const root=$('main'), movie=$('.cinematic-theatre'),stage=$('#dialogue-stage'), rail=$$('.storyboard-rail button'), shots=$$('.dialogue-line'), lines=$('.dialogue-list'), players=$$('.dialogue-character'), bubble=$('.game-dialogue-live'), replay=$('.director-replay'), guide=$('.post-game-guidance'),rolls=$$('details.guidance-scroll'), intro=$('.opening-curtain');
const G=window.gsap,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let quiet=reduce;
try{quiet=quiet||localStorage.getItem('v14.text')==='1'}catch{}
const text=(s,v,p)=>{$(s,p).textContent=v};
const two=i=>String(i).padStart(2,'0'), clamp=n=>Math.min(1,Math.max(0,n));
const view=(el,block='center')=>el.scrollIntoView({block,behavior:quiet?'instant':'smooth'});
const movieLabel=local('動畫版','动画版','Show animation','アニメ版'),textLabel=$('.reading-mode-toggle').textContent;
const pause=local('暫停','暂停','Pause','一時停止'),again=local('再次播放八鏡','再次播放八镜','Replay all eight','八場を再生'),go=local('繼續播放','继续播放','Resume','再開');
const audio=$('.soundtrack-control audio'),musicBtn=$('.soundtrack-toggle'),musicTitle=$('.soundtrack-copy strong'),initialMusic=musicTitle.textContent;
let fadeId=0,playWanted=false;
function fadeSound(to){
 const from=audio.volume,start=performance.now();cancelAnimationFrame(fadeId);
 function fade(t){
  const u=clamp((t-start)/650);audio.volume=from+(to-from)*u;
  if(u<1)fadeId=requestAnimationFrame(fade);
 }fadeId=requestAnimationFrame(fade);
}
function soundLabel(){
 const active=playWanted&&!audio.paused;
 musicBtn.classList.toggle('is-playing',active);musicBtn.closest('aside').classList.toggle('is-playing',active);
 musicBtn.setAttribute('aria-pressed',String(active));text('.soundtrack-action',active?'Ⅱ':'▶');
 musicTitle.textContent=active?initialMusic.split(' · ')[0]+' · '+pause:initialMusic;
 musicBtn.title=musicTitle.textContent;musicBtn.setAttribute('aria-label',musicTitle.textContent);
}
musicBtn.onclick=async()=>{
 playWanted=!playWanted;
 if(!playWanted){cancelAnimationFrame(fadeId);audio.pause();soundLabel();return}
 try{
  cancelAnimationFrame(fadeId);if(audio.paused)audio.volume=0;await audio.play();if(playWanted)fadeSound(.20);
 }catch{playWanted=false;musicTitle.textContent=local('點擊重試','点击重试','Tap to retry','再試行');return}
 soundLabel()
};
audio.addEventListener('pause',soundLabel);
$('.reading-note button').onclick=()=>{$('.reading-note').remove();$$('.is-lifted').forEach(e=>e.classList.remove('is-lifted'))};
let opened=false,sequence;
function unveil(){
 if(opened)return;opened=true;sequence?.kill();intro.remove();
 if(G&&!quiet&&!location.hash){
 G.from('.hero-art',{scale:1.075,duration:4.2,ease:'power2.out'});
 G.from('.hero-copy > *, .ticket-ribbon,.sun-disc',{opacity:0,y:23,duration:1.05,stagger:.1,ease:'power2.out',clearProps:'opacity,transform'});
 }
}
$('.opening-curtain button').onclick=unveil;
if(!G||quiet||location.hash)unveil();else{
 sequence=G.timeline({onComplete:unveil}).from('.opening-title > *',{opacity:0,y:18,rotation:-4,scale:.93,stagger:.115,duration:.7,ease:'power2.out'})
 .to('.opening-title',{opacity:0,duration:.4},2.18).to('.opening-valance',{yPercent:-108,duration:.72},2.35)
 .to('.opening-curtain .left',{xPercent:-104,duration:1,ease:'power3.inOut'},2.36).to('.opening-curtain .right',{xPercent:104,duration:1,ease:'power3.inOut'},2.36)
 .to(intro,{backgroundColor:'rgba(20,45,53,0)',duration:.7},2.6);
 setTimeout(unveil,5200)
}
const overlay=$('.act-curtain-overlay');
let interlude;
function sceneBoundary(host){
 if(!G||quiet||!opened||performance.now()<2600||interlude?.isActive())return;
 text('.act-curtain-label span',host.dataset.curtainKicker);text('.act-curtain-label strong',host.dataset.curtainTitle);
 const left=$('.left',overlay),right=$('.right',overlay);
 interlude=G.timeline().set(overlay,{autoAlpha:1})
 .fromTo(left,{xPercent:-104},{xPercent:0,duration:.42,ease:'power3.out'},0)
 .fromTo(right,{xPercent:104},{xPercent:0,duration:.42,ease:'power3.out'},0)
 .fromTo('.act-curtain-label',{opacity:0,y:10},{opacity:1,y:0,duration:.3},.2)
 .to('.act-curtain-label',{opacity:0,duration:.2},.83)
 .to(left,{xPercent:-104,duration:.58,ease:'power2.inOut'},.92)
 .to(right,{xPercent:104,duration:.58,ease:'power2.inOut'},.92).set(overlay,{autoAlpha:0});
}
if(G&&'IntersectionObserver'in window){
 const seen=new IntersectionObserver(records=>records.forEach(rec=>{
   if(!rec.isIntersecting)return;
   const e=rec.target;seen.unobserve(e);if(quiet)return;
   if(e.dataset.curtainTitle)sceneBoundary(e);
   else if(!e.closest('.guidance-scroll'))G.from(e,{opacity:0,y:22,duration:.85,ease:'power2.out',clearProps:'transform,opacity'});
 }),{rootMargin:'0px 0px -6% 0px'});
 $$('[data-reveal],[data-curtain-title],.prologue-narrator,.prologue-copy > *').forEach(e=>seen.observe(e));
}
let playing=false,played=false,paused=false,at=0,frame=0,active=-1,base=0,lastN=-1;
const labels=shots.map(e=>e.querySelector('small').textContent.split(' · '));
const words=shots.map(e=>Array.from($('p',e).textContent));
const live=$('.game-dialogue-text'),mask=$('.cinematic-theatre-curtain');
function pose(idx,animate){
 active=idx;lastN=-1;const n=Math.floor(idx/2),act=String(n+1),side=idx%2;
 stage.dataset.activeShot=String(idx+1);stage.dataset.activeScene=act;
 shots.forEach((e,i)=>e.classList.toggle('is-active',i===idx));
 rail.forEach((el,i)=>{el.classList.toggle('is-active',i===n);if(i===n)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
 $$('.storyboard-scene').forEach(e=>e.classList.toggle('is-active',e.dataset.scene===act));
 players.forEach((p,i)=>{
  p.dataset.pose=act;p.classList.toggle('speaking',side===i);
  $$('.character-pose',p).forEach(e=>e.classList.toggle('is-active',e.dataset.pose===act));
  text('.pose-status',two(n+1)+' · '+(n===0?p.dataset.first:labels[n*2+i][2]),p);
 });
 text('.director-shot-no',two(idx+1));text('.director-shot-title',labels[idx][2]);text('.director-shot-frame',labels[idx][1]);
 text('.game-dialogue-shot',labels[idx][0]);text('.game-dialogue-speaker',$('span',shots[idx]).textContent);
 text('.game-dialogue-scene',local('第'+('一二三四'[n])+'幕','第'+('一二三四'[n])+'幕','Act '+act,'第'+('一二三四'[n])+'幕')+' · '+$('span',rail[n]).textContent);
 live.textContent=animate?'':words[idx].join('');bubble.scrollTop=0;
 if(quiet||!G)return;
 const current=$('.storyboard-scene.is-active'),flip=n%2?1:-1;
 if(!side||!animate)G.fromTo(current,{clipPath:'inset(0 0 0 97%)'},{clipPath:'inset(0 0 0 0%)',duration:.6,ease:'power3.out',overwrite:true});
 const zoom=[1.04,1.11,1.12,1.09,1.13,1.08,1.105,1.025][idx];
 G.to($('.storyboard-backdrop',current),{scale:zoom,xPercent:flip*(side?1.6:-1.4),duration:2.72,ease:'sine.inOut',overwrite:true});
 G.to($('.storyboard-foreground',current),{scale:zoom+.035,xPercent:flip*(side?-2:1.8),duration:2.7,overwrite:true});
 players.forEach((p,i)=>{
  let body=$('.puppet-body',p),dir=i?-1:1;
  G.killTweensOf(body);
  G.timeline().to(body,{transformOrigin:'50% 88%',rotation:dir*(i===side?2.1:-.9),xPercent:dir*(i===side?4:-1),scale:i===side?1.055:.96,yPercent:i===side?-1.8:1,duration:.5,ease:'power2.out'})
  .to(body,{rotation:dir*(i===side ? .65 : -.2),yPercent:i===side?-.1:1.5,duration:1.65,ease:'sine.inOut'});
 });
 G.fromTo(bubble,{opacity:.25,y:9},{opacity:1,y:0,duration:.37,ease:'sine.out',overwrite:true});
}
players.forEach(e=>e.dataset.first=$('.pose-status',e).textContent.split(' · ')[1]);
function setPlay(v,label){playing=v;replay.setAttribute('aria-pressed',String(v));text('b',label,replay);text('span',v?'Ⅱ':'▶',replay)}
function cancel(){cancelAnimationFrame(frame);playing=false;paused=false;movie.classList.remove('is-closing');mask.style.visibility='hidden';mask.style.opacity='0';if(G)G.killTweensOf($$('i',mask))}
function finish(skip){
 cancel();played=true;at=0;stage.classList.add('is-cinematic-finished');movie.classList.add('is-finished');
 setPlay(false,again);live.textContent=words[7].join('');
 if(skip){view($('.curtain-quote'),'start');return}
 if(G&&!quiet){
  movie.classList.add('is-closing');mask.style.visibility='visible';mask.style.opacity=1;
  $$('i',mask).forEach((e,i)=>G.fromTo(e,{xPercent:i?103:-103},{xPercent:0,ease:'power3.inOut',duration:.72}));
  G.fromTo($('span',mask),{opacity:0},{opacity:1,delay:.42,duration:.35});
 }
}
function tick(t){
 if(!playing)return;
 at=Math.max(0,t-base);if(at>=22000){finish(false);return}
 const i=Math.floor(at/2750),dt=at%2750;
 if(active!==i)pose(i,true);
 const n=Math.min(words[i].length,Math.floor(clamp((dt-380)/1670)*words[i].length));
 if(lastN!==n){lastN=n;live.textContent=words[i].slice(0,n).join('');bubble.classList.toggle('is-complete',n===words[i].length)}
 frame=requestAnimationFrame(tick);
}
function play(start=0,move=true){
 if(quiet)return;
 stopGuide();cancel();stage.classList.remove('is-cinematic-finished');movie.classList.remove('is-finished');active=-1;played=true;
 if(move)view(movie);
 base=performance.now()-start;at=start;setPlay(true,pause);frame=requestAnimationFrame(tick);
}
function hold(){cancelAnimationFrame(frame);setPlay(false,go);paused=true;live.textContent=words[Math.max(active,0)].join('');lastN=-1}
replay.onclick=()=>playing?hold():play(paused?at:0);
$('.director-skip').onclick=()=>{pose(7,false);finish(true)};
rail.forEach((e,i)=>e.onclick=()=>{cancel();played=true;stage.classList.remove('is-cinematic-finished');movie.classList.remove('is-finished');pose(i*2,false);at=i*5500;paused=true;setPlay(false,go);view(movie)});
document.addEventListener('visibilitychange',()=>{if(playing&&document.hidden)hold()});
let guideTimer;
const startButton=$('.guidance-start'),stopButton=$('.guidance-stop');
function stopGuide(){
 clearTimeout(guideTimer);guideTimer=null;
 startButton.setAttribute('aria-pressed','false');stopButton.disabled=true;guide.classList.remove('is-guiding')
}
function reveal(i){
 rolls.forEach((e,j)=>{e.open=i===j;e.classList.toggle('is-guided',i===j)});
 if(!quiet&&G)G.fromTo($('.guidance-content',rolls[i]),{x:i%2?22:-22,opacity:0},{x:0,opacity:1,duration:.68,ease:'power2.out',overwrite:true});
 view(rolls[i])
}
$$('[data-guide-jump]').forEach((e,i)=>e.onclick=()=>{stopGuide();reveal(i)});
rolls.forEach(e=>$('summary',e).addEventListener('click',()=>{stopGuide();if(!e.open)rolls.forEach(q=>{if(q!==e)q.open=false})}));
startButton.onclick=()=>{
 if(guideTimer){stopGuide();return}
 if(playing)hold();guide.classList.add('is-guiding');stopButton.disabled=false;startButton.setAttribute('aria-pressed','true');
 let i=0;function run(){if(i===8){stopGuide();return}reveal(i++);guideTimer=setTimeout(run,3375)}run()
};
stopButton.onclick=stopGuide;
for(const e of ['wheel','touchstart'])addEventListener(e,ev=>{if(guideTimer&&!ev.target.closest('.guidance-controls'))stopGuide()},{passive:true});
const panel=$('.mobile-nav-panel'),button=$('.mobile-nav-trigger'),links=$$('.mobile-nav-links a'),chapters=links.map(a=>document.getElementById(a.hash.slice(1)));
function toggleMenu(visible){panel.hidden=!visible;button.setAttribute('aria-expanded',String(visible));$('.mobile-reading-nav').classList.toggle('is-open',visible)}
button.onclick=()=>toggleMenu(panel.hidden);$('header button',panel).onclick=()=>toggleMenu(false);
links.forEach(e=>e.onclick=()=>toggleMenu(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){stopGuide();toggleMenu(false);unveil();if(playing)hold()}});
document.addEventListener('click',e=>{if(!panel.hidden&&!e.target.closest('.mobile-reading-nav'))toggleMenu(false)});
const movetext=$('.mobile-nav-mode b').textContent;
function mode(value,remember=true){
 quiet=value;root.classList.toggle('quiet-mode',value);
 if(remember){try{localStorage.setItem('v14.text',value?'1':'0')}catch{}}
 $$('.mobile-nav-mode,.reading-mode-toggle').forEach(e=>e.setAttribute('aria-pressed',String(value)));
 text('.reading-mode-toggle',value?movieLabel:textLabel);text('.mobile-nav-mode b',value?movieLabel:movetext);
 if(value){cancel();stopGuide();unveil();stage.insertBefore(lines,$('.curtain-quote'));if(G)G.set(lines,{clearProps:'all'});setPlay(false,again)}
 else if(!movie.contains(lines)){movie.append(lines);played=true;pose(0,false)}
 toggleMenu(false)
}
$$('.mobile-nav-mode,.reading-mode-toggle').forEach(e=>e.onclick=()=>mode(!quiet));
mode(quiet,false);
// A direct "Watch" link should bring the picture and the subtitles into view together.
$$('.hero-actions a[href="#dialogue-stage"],.topbar a[href="#dialogue-stage"]').forEach(link=>link.addEventListener('click',e=>{
 if(quiet||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
 e.preventDefault();stopGuide();cancel();played=true;at=0;
 const frames=$$('img',movie);frames.forEach(img=>img.loading='eager');
 if(location.hash!=='#dialogue-stage')history.pushState(null,'','#dialogue-stage');
 movie.scrollIntoView({block:'center',behavior:'instant'});
 replay.focus({preventScroll:true});
 const ready=Promise.allSettled(frames.map(img=>img.decode()));
 Promise.race([ready,new Promise(resolve=>setTimeout(resolve,5000))]).then(()=>{
   const rect=movie.getBoundingClientRect();
   if(!quiet&&!playing&&!paused&&!document.hidden&&rect.bottom>0&&rect.top<innerHeight)play(0,false);
 });
}));

const seal=$('.closing-seal'),closing=$('.closing-stage'),leaves=$$('.closing-sticky .theatre-panel'),msg=$('.closing-message'),travel=$$('.velvet-flower');
let updating=false,last=-1;
function update(){
 updating=false;
 const frac=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));let pos=0;
 chapters.forEach((e,i)=>{if(e&&e.getBoundingClientRect().top<innerHeight*.33)pos=i});
 if(last!==pos){
  last=pos;links.forEach((e,i)=>{if(i===pos)e.setAttribute('aria-current','location');else e.removeAttribute('aria-current')});
  text('b',$('b',links[pos]).textContent,button);text('strong',$('span',links[pos]).textContent,button);
 }
 const pct=Math.round(100*frac)+'%';text('small',pct,button);$('.mobile-nav-progress i').style.width=pct;
 $('.mobile-nav-progress').setAttribute('aria-label',pct);button.setAttribute('aria-label',$('strong',button).textContent+' · '+pct);
 const r=closing.getBoundingClientRect(),q=quiet?0:clamp((-r.top/Math.max(1,r.height-innerHeight)-.06)*1.5);
 leaves.forEach((e,i)=>e.style.transform='translateX('+((i?1:-1)*104*(1-q))+'%)');
 seal.style.opacity=String(clamp((q-.6)*2.5));msg.style.opacity=String(1-q);
 if(!quiet){
  travel.forEach(e=>{const rect=e.getBoundingClientRect();if(rect.bottom>-100&&rect.top<innerHeight+100)e.style.translate='0 '+Math.round((rect.top-innerHeight/2)*-.062)+'px'});
  const b=movie.getBoundingClientRect();
  if(!played&&b.top<innerHeight*.53&&b.bottom>innerHeight*.47&&opened)play(0,false);
  if(playing&&(b.bottom<0||b.top>innerHeight+70)&&at>1500)hold()
 }
}
function schedule(){if(!updating){updating=true;requestAnimationFrame(update)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('load',schedule);schedule();
if(G&&!quiet){
 G.to('.puppet-halo',{scale:1.05,opacity:.7,repeat:-1,yoyo:true,duration:3.6,ease:'sine.inOut'});
 G.to('.prologue-narrator img',{rotation:1.2,yPercent:-1.3,transformOrigin:'50% 95%',duration:3.2,yoyo:true,repeat:-1,ease:'sine.inOut'});
 G.to('.storyboard-haze',{xPercent:8,yPercent:-3,scale:1.09,duration:9,repeat:-1,yoyo:true,ease:'sine.inOut'});
 G.to('.storyboard-dust',{yPercent:-8,xPercent:3,repeat:-1,yoyo:true,duration:7,ease:'sine.inOut'});
 G.to('.storyboard-light-sweep',{xPercent:80,duration:6,repeat:-1,yoyo:true,ease:'sine.inOut'});
}
})();
