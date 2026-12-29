const fs=require('fs'),path=require('path'),{chromium}=require(process.env.PLAYWRIGHT_PACKAGE || 'playwright')
const live=process.argv.includes('live'), target=live?'published':'local', baseDir=process.env.STAGE_QA_DIR||'mirror', data=path.join(baseDir,target);
fs.mkdirSync(baseDir,{recursive:true});
const tw='https://jerryzuhow77.github.io',hk='https://cn.globalprotectionwall.com',root='/child-advocacy-site/',article='historical-cases/regions/taiwan/tainan-tom-bear-case/v14/',stage=article+'stage/';
const routes={'zh-Hant':article,'zh-Hans':article+'zh-Hans/',en:'en/'+article,ja:'ja/'+article}, home={'zh-Hant':'?lang=zh-Hant','zh-Hans':'?lang=zh-Hans',en:'en/',ja:'ja/'};
let records=[];
async function prepare(c,errors){
 await c.route('**/*',async route=>{
 let r=route.request(),u=new URL(r.url()),p=decodeURIComponent(u.pathname.slice(root.length));
 if(![tw,hk].includes(u.origin)||!['GET','HEAD'].includes(r.method())||!u.pathname.startsWith(root)||p.includes('/api/')||p.includes('..')||p.includes('\\')||p.includes(':'))return route.abort()
 if(!live){
  if(!p||p.endsWith('/'))p+='index.html';
  for(let d of [path.join(baseDir,'repo'),path.join(baseDir,'source'),'.']){
   let src=path.join(d,p)
   if(fs.existsSync(src)&&fs.statSync(src).isFile()){
    if(src.endsWith('.m4a'))return route.fulfill({path:src,contentType:'audio/mp4'});
    return route.fulfill({path:src})
   }
  }
  if(p.startsWith(stage)){errors.push('missing '+p);return route.abort()}
 }
 return route.continue()
 });
}
async function articleTest(b,host,lang,width){
 let errors=[],rec={host,lang,width,errors,ok:false}, ctx=await b.newContext({viewport:{width,height:width===390?844:960},isMobile:width===390,deviceScaleFactor:1,serviceWorkers:'block'}),p=await ctx.newPage();
 await prepare(ctx,errors);
 p.setDefaultTimeout(9000);
 p.on('pageerror',e=>errors.push(e.message.slice(0,120)));
 p.on('response',r=>{if(r.status()>=400&&r.url().includes(stage))errors.push(r.status()+' '+r.url().split('?')[0])});
 try{
 const u=host+root+routes[lang],r=await p.goto(u,{waitUntil:'domcontentloaded',timeout:55000});
 rec.status=r.status();
 await p.waitForFunction(()=>document.querySelector('.director-replay')?.onclick!=null,null,{timeout:12000});
 await p.evaluate(()=>{document.querySelector('.opening-curtain button')?.click();document.querySelector('.reading-note button')?.click();document.querySelectorAll('main img').forEach(el=>el.loading='eager')});
 await p.waitForFunction(()=>[...document.querySelectorAll('main img[src*="/stage/"]')].filter(e=>e.naturalWidth).length===31,null,{timeout:38000});
 let sel=s=>p.locator(s).first();
 await p.evaluate(()=>{document.querySelector('.cinematic-theatre').scrollIntoView({behavior:'instant',block:'center'})});
 await p.waitForTimeout(400);
 rec.poses=await p.evaluate(()=>[...document.querySelectorAll('.storyboard-rail button')].map(e=>{e.click();return [document.querySelector('#dialogue-stage').dataset.activeShot,document.querySelector('.storyboard-scene.is-active').dataset.scene,document.querySelector('.character-pose.is-active').dataset.pose]}));
 await p.evaluate(()=>document.querySelector('.director-skip').click());
 rec.guide=await p.evaluate(()=>[...document.querySelectorAll('[data-guide-jump]')].map((b,i)=>{b.click();return document.querySelectorAll('details.guidance-scroll')[i].open}).every(Boolean));
 rec.mode=await p.evaluate(()=>{let b=document.querySelector('.reading-mode-toggle');b.click();let count=[...document.querySelectorAll('.dialogue-list article')].filter(e=>e.offsetHeight>0).length;b.click();return count});
 await p.evaluate(()=>document.querySelector('.soundtrack-toggle').click());
 await p.waitForFunction(()=>document.querySelector('.soundtrack-control audio').currentTime>0,null,{timeout:16000});
 rec.audio=await p.evaluate(()=>{let a=document.querySelector('.soundtrack-control audio');document.querySelector('.soundtrack-toggle').click();return [a.duration,a.loop,a.currentTime]});
 await p.waitForTimeout(850);
 if(lang==='zh-Hant'&&width===390&&host===tw){
  await p.evaluate(()=>{document.querySelector('.cinematic-theatre').scrollIntoView({block:'center',behavior:'instant'});document.querySelector('.director-replay').click()});
  let seq=new Set();
  for(let i=0;i<42;i++){let cur=await p.evaluate(()=>[document.getElementById('dialogue-stage').dataset.activeShot,document.getElementById('dialogue-stage').classList.contains('is-cinematic-finished')]);seq.add(cur[0]);if(cur[1])break;await p.waitForTimeout(630)}
  rec.sequence=[...seq];if(rec.sequence.length!==8)errors.push('incomplete sequence');
  await p.evaluate(()=>document.querySelector('.guidance-start').click());
  await p.waitForTimeout(3750);
  rec.autoscroll=await p.evaluate(()=>{let el=document.querySelector('details[open]');document.querySelector('.guidance-stop').click();return el?.id});
  if(!rec.autoscroll||rec.autoscroll.endsWith('-1'))errors.push('guide did not advance')
 }
 rec.state=await p.evaluate(()=>{
  const q=s=>document.querySelectorAll(s);
  return {width:document.documentElement.scrollWidth,language:document.documentElement.lang,images:new Set([...q('main img[src*="/stage/"]')].map(e=>e.src)).size,chapters:q('.chapter').length,lines:q('.dialogue-line').length,rolls:q('details.guidance-scroll').length,links:q('link[hreflang]').length,noPrivate:![...q('img,audio,script')].some(e=>e.src?.includes('chatgpt.site')),paused:document.querySelector('.soundtrack-control audio').paused,comment:q('[data-article-comments]').length,toolbar:q('[data-cpa-four-language-toolbar-script]').length,missing:[...q('main [href^="#"]')].filter(e=>e.hash&&!document.getElementById(e.hash.slice(1))).map(e=>e.hash)}
 });
 if(host===tw&&(lang==='zh-Hant'||lang==='en')){
  await p.evaluate(()=>{document.querySelector('.storyboard-rail button').click();document.querySelector('.cinematic-theatre').scrollIntoView({behavior:'instant',block:'center'})});
  await p.waitForTimeout(900);await p.screenshot({path:data+'-'+lang+'-'+width+'.jpg',quality:65,timeout:15000}).catch(()=>{});
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(400);await p.screenshot({path:data+'-cover-'+lang+'-'+width+'.jpg',quality:65,timeout:15000}).catch(()=>{})
 }
 let s=rec.state;rec.ok=rec.status===200&&rec.guide&&rec.mode===8&&rec.audio[0]>30&&rec.audio[0]<32&&rec.audio[1]&&s.paused&&s.noPrivate&&s.language===lang&&s.width<=width+1&&s.chapters===9&&s.lines===8&&s.rolls===8&&s.images===26&&s.links>=4&&!s.missing.filter(h=>h!=='#').length&&rec.poses.map(e=>e.join('')).join(',')==='111,322,533,744'&&errors.length===0
 }catch(e){errors.push(e.message.slice(0,180))}finally{records.push(rec);console.log(host===tw?'TW':'HK',lang,width,rec.ok,rec.ok?'':JSON.stringify(rec).slice(0,740));fs.writeFileSync(data+'.json',JSON.stringify(records));await ctx.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-extensions']});
 const jobs=[];for(let w of [390,1440])for(let lang of Object.keys(routes))for(let host of [tw,hk])jobs.push([host,lang,w]);
 if(process.argv.includes('quick'))jobs.splice(2);
 if(process.argv.includes('retry')){
 const good=JSON.parse(fs.readFileSync(data+'.json','utf8')).filter(a=>a.ok);
 for(let i=jobs.length-1;i>=0;i--){let [h,l,w]=jobs[i],prev=good.find(v=>v.host===h&&v.lang===l&&v.width===w);if(prev){records.push(prev);jobs.splice(i,1)}}
 }
 await Promise.all(Array.from({length:3},async()=>{while(jobs.length)await articleTest(b,...jobs.shift())}));
 await b.close();
 console.log('TOTAL',records.filter(r=>r.ok).length,'/',records.length);
 if(!records.every(r=>r.ok))process.exitCode=1;
})()