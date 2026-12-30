/* Shared direction for the four editions of Spring Water. Keep the transcript verbatim. */
window.mountKaikaiTheatre=function(theatre,audio,startAudio){
 if(!theatre||theatre.dataset.runtimeReady==='true')return;
 theatre.dataset.runtimeReady='true';
 const q=s=>theatre.querySelector(s), $=key=>q('[data-puppet-action="'+key+'"]');
 const stage=q('.puppet-stage'), art=q('.puppet-stage-art'), a=q('.puppet-female'),b=q('.puppet-male'),
   left=q('.stage-curtain-left'),right=q('.stage-curtain-right'), dialogue=q('.puppet-dialogue'),
   label=q('[data-dialogue-speaker]'), copy=q('[data-dialogue-copy]'), count=q('.kk-cue'),
   progress=q('.puppet-progress'),fill=q('.puppet-progress span'),notes=document.getElementById('puppet-transcript'),
   lang=document.documentElement.lang, en=lang==='en',gs=window.gsap,mm=matchMedia('(prefers-reduced-motion: reduce)');
 const words=({'zh-Hant':['開演','繼續','演出中','再看一次','落幕','接著閱讀資料來源與紀錄。'],
 'zh-Hans':['开演','继续','演出中','再看一次','落幕','接着阅读资料来源与纪录。'],
 en:['Play','Resume','Playing','Replay','Curtain','Continue to the records and sources.'],
 ja:['開演','再開','上演中','もう一度','終幕','続いて記録と出典をご覧ください。']})[lang]||['Play','Resume','Playing','Replay','End',''];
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
 const prefsKey='kaikai-view-preferences-v1';
 let prefs={slow:false,large:false,still:false};try{Object.assign(prefs,JSON.parse(localStorage.getItem(prefsKey)||'{}'))}catch{}
 const viewLabels=({'zh-Hant':['慢速閱讀','放大字幕','靜態模式','閱讀設定'],'zh-Hans':['慢速阅读','放大字幕','静态模式','阅读设置'],en:['Slower pace','Larger text','Still mode','Reading settings'],ja:['ゆっくり読む','字幕を拡大','静止モード','読書設定']})[lang]||['Slower pace','Larger text','Still mode','Reading settings'];
 const settings=document.createElement('div');settings.className='kk-preferences';settings.setAttribute('role','group');settings.setAttribute('aria-label',viewLabels[3]);
 const prefButtons={};const isStill=()=>mm.matches||prefs.still;
 for(const [i,name] of ['slow','large','still'].entries()){const button=document.createElement('button');button.type='button';button.textContent=viewLabels[i];settings.append(button);prefButtons[name]=button;
 button.addEventListener('click',()=>{prefs[name]=!prefs[name];try{localStorage.setItem(prefsKey,JSON.stringify(prefs))}catch{};syncPrefs();if(name==='still'){const n=index;setup();if(n>=0)step(n-index)}else if(name==='slow')timeline?.timeScale(prefs.slow ? .65 : 1)})}
 function syncPrefs(){document.body.classList.toggle('kk-reading-large',!!prefs.large);document.body.classList.toggle('kk-reading-still',!!isStill());
 for(const name of ['slow','large','still'])prefButtons[name].setAttribute('aria-pressed',String(name==='still'?isStill():!!prefs[name]));
 prefButtons.still.disabled=mm.matches}
 let mutedByReader=false;
 const controls=q('.puppet-controls'), sound=document.createElement('button');controls.after(settings);syncPrefs();
 if(audio){
   const sync=()=>{sound.textContent='♫ '+({'zh-Hant':'配樂','zh-Hans':'配乐',en:'Music',ja:'音楽'}[lang]||'Music')+(audio.paused?' −':' ＋');sound.setAttribute('aria-pressed',String(!audio.paused))};
   sound.type='button';sound.className='kk-sound';sync();audio.addEventListener('play',sync);audio.addEventListener('pause',sync);
   sound.onclick=()=>{mutedByReader=!audio.paused;if(mutedByReader)audio.pause();else startAudio(false)};audio.addEventListener('play',()=>{mutedByReader=false});controls.insertBefore(sound,$('skip'));
 }
 if('IntersectionObserver' in window)new IntersectionObserver(es=>document.body.classList.toggle('kk-at-stage',es[0].isIntersecting)).observe(theatre);
 const parts=Array.from(document.querySelectorAll('[data-dialogue-lines] li')).flatMap((li,row)=>{
  const role=li.dataset.speaker||'';
  return phrases(li.querySelector('p').textContent,en).map(text=>({
    text,row,role:role.includes('同')?'both':role==='女'?'female':'male',
    name:li.querySelector('b').textContent.trim(),duration:Math.max(5,Math.min(10,en?text.split(/\s+/).length*.47+1.7:text.length*.25+1.8))
  }));
 });
 if(!parts.length)return;
 let timeline,index=-1,ended=false;
 function render(i) {
   const item=parts[i];index=i;ended=false;
   label.textContent=item.name;copy.textContent=item.text;dialogue.dataset.voice=item.role;
   count.textContent=(i+1)+' / '+parts.length;
   $('prev').disabled=i===0;$('next').disabled=i===parts.length-1;
 }
 function meter(frac){const n=Math.round(frac*100);progress.setAttribute('aria-valuenow',n);fill.style.width=n+'%'}
 function state(playing){
  $('play').textContent=playing?words[2]:ended?words[3]:index<0?words[0]:words[1];
  $('play').disabled=playing;$('pause').disabled=!playing;
 }
 function stop(){
   if(timeline&&!timeline.paused())audio?.pause();
   timeline?.pause();state(false);
 }
 function setup(){
   stop();timeline?.kill();timeline=null;index=-1;ended=false;
   const still=isStill()||!gs;syncPrefs();
   theatre.dataset.animated=String(!still);
   for(const k of ['play','pause','replay'])$(k).hidden=still;
   if(still){
    theatre.dataset.curtain='open';if(gs)gs.set([a,b,art,left,right,dialogue,...theatre.querySelectorAll('.stage-petals i,.stage-mist')],{clearProps:'all'});
    render(0);meter(1/parts.length);return;
   }
   count.textContent='0 / '+parts.length;$('prev').disabled=true;$('next').disabled=false;
   const end=parts.reduce((t,p)=>t+p.duration,1.8);
   timeline=gs.timeline({paused:true,defaults:{ease:'sine.inOut'},onUpdate(){meter(this.progress())},onComplete(){
      ended=true;state(false);theatre.dataset.curtain='closed';
      label.textContent=words[4];copy.textContent=words[5];dialogue.dataset.voice='both';
      const bridge=document.querySelector('.puppet-evidence-bridge');
      if(bridge)gs.fromTo(bridge,{y:7,opacity:.7},{y:0,opacity:1,duration:.55});
   }});
   const glow=q('.kk-moon');
   timeline.set([left,right],{xPercent:0},0).set([a,b],{autoAlpha:0},0)
    .set(art,{scale:1.06},0).set(dialogue,{autoAlpha:1},0)
    .to(left,{xPercent:-105,duration:1.6,ease:'power3.inOut'},0)
    .to(right,{xPercent:105,duration:1.6,ease:'power3.inOut'},0)
    .to(art,{scale:1,duration:6},0)
    .fromTo(a,{xPercent:-26,rotation:-7},{xPercent:0,rotation:0,autoAlpha:1,duration:1.15},.49)
    .fromTo(b,{xPercent:26,rotation:7},{xPercent:0,rotation:0,autoAlpha:1,duration:1.18},.66)
    .fromTo(glow,{opacity:.1},{opacity:.85,duration:end/8,repeat:7,yoyo:true},0)
    .fromTo(q('.mist-one'),{xPercent:-12},{xPercent:15,yPercent:-7,duration:end/6,repeat:5,yoyo:true},0)
    .fromTo(q('.mist-two'),{xPercent:15},{xPercent:-14,yPercent:6,duration:end/6,repeat:5,yoyo:true},0);
   theatre.querySelectorAll('.stage-petals i').forEach((petal,i)=>{
     const delay=.15+i*.29;
     timeline.fromTo(petal,{yPercent:0,top:'-6%',x:0,rotation:i*19,opacity:0},
       {top:'108%',x:i%2?52:-56,rotation:490,opacity:.83,duration:(end-delay)/9,repeat:8,ease:'none'},delay);
   });
   let t=1.8;
   parts.forEach((line,i)=>{
     line.start=t;const female=line.role==='female',duet=line.role==='both',actor=duet?[a,b]:female?a:b,listener=female?b:a,d=female?1:-1;
     timeline.call(()=>render(i),[],t)
       .fromTo(copy,{opacity:.66},{opacity:1,duration:.22,immediateRender:false},t)
       .to(actor,{xPercent:duet?0:d*3,yPercent:-2.4,rotation:duet?0:d*2.4,scale:1.025,transformOrigin:'50% 91%',duration:.72},t)
       .to(actor,{xPercent:0,yPercent:0,rotation:0,scale:1,duration:.92},t+1.2);
     if(!duet)timeline.to(listener,{rotation:-d*2.6,yPercent:1.4,duration:.7},t+.56)
       .to(listener,{rotation:0,yPercent:0,duration:.84},t+1.37);
     if(!i||line.row!==parts[i-1].row)timeline.to(art,{scale:duet?1:1.045,transformOrigin:duet?'50% 50%':female?'30% 52%':'70% 52%',duration:2.25},t);
     t+=line.duration;
   });
   timeline.to([a,b],{yPercent:2.6,duration:.7},end)
    .to([left,right],{xPercent:0,duration:1.6,ease:'power3.inOut'},end+.38);
   timeline.timeScale(prefs.slow ? .65 : 1);state(false);
 }
 function start(reset){
   if(!timeline)return;
   if(reset||ended||index<0){
    index=-1;ended=false;$('prev').disabled=true;$('next').disabled=false;theatre.dataset.curtain='open';
    label.textContent=words[0];copy.textContent=document.getElementById('puppetTheatreTitle').textContent.split('｜')[0];
    count.textContent='0 / '+parts.length;timeline.restart();
   }else timeline.play();
   state(true);
 }
 function step(dir){
  stop();const n=Math.max(0,Math.min(parts.length-1,index+dir));theatre.dataset.curtain='open';
  if(timeline)timeline.pause(parts[n].start+.27,true);render(n);meter((n+1)/parts.length);state(false);
 }
 $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
 $('play').onclick=()=>start(false);$('replay').onclick=()=>start(true);$('pause').onclick=stop;
 $('skip').addEventListener('click',()=>{stop();if(notes)notes.open=true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);mm.addEventListener('change',()=>{const n=index;setup();if(n>=0)step(n+1)});setup();
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{if(!es[0].isIntersecting&&timeline?.isActive())stop()}).observe(theatre);
};
(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const mark=text=>/法院認定|法院认定|判決認定|判决认定|[Cc]ourt (finding|held|determination)|裁判所の認定/.test(text)?'court':/醫療|醫師|医师|医疗|急診|[Mm]edical|[Dd]octor|医療/.test(text)?'medical':/外婆|周○|[Gg]randmother|祖母/.test(text)?'family':'record';
 document.querySelectorAll('.speech').forEach(card=>card.dataset.note=mark(card.querySelector('b')?.textContent||''));
 if(!window.gsap||reduce.matches||!('IntersectionObserver' in window))return;
 const obs=new IntersectionObserver((es,o)=>es.forEach(e=>{
  if(!e.isIntersecting)return;o.unobserve(e.target);
  if(!reduce.matches&&!document.body.classList.contains('kk-reading-still'))window.gsap.fromTo(e.target.querySelectorAll('.speech'),{y:9,opacity:.68},{y:0,opacity:1,stagger:.13,duration:.5,ease:'power2.out'});
 }),{threshold:.06});
 document.querySelectorAll('.dialogue-case').forEach(e=>{if(e.querySelector('.speech'))obs.observe(e)});
})();