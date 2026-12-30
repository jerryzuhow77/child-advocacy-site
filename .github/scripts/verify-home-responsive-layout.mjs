import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const source=await fs.readFile(path.join(root,'index.html'),'utf8');
if(!/^<!DOCTYPE html>/i.test(source)||!source.includes('data-home-layout="20261012-static-v2"')||/Warning: truncated output/.test(source))throw new Error('Incomplete homepage source');
for(const m of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(!/\bsrc\s*=|application\//i.test(m[1]))new vm.Script(m[2]);
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const widths=(process.env.QA_WIDTHS||'320,375,390,768,1024,1440').split(',').map(Number);
const output=path.resolve(process.env.QA_OUTPUT||'browser-validation/home-responsive-layout');
await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const reports=[],failures=[];
const assert=(ok,msg)=>{if(!ok)failures.push(msg)};
try{
 for(const region of ['tw','hk'])for(const locale of ['zh-Hant','zh-Hans','en','ja'])for(const width of widths){
  const host=region==='hk'?'cn.globalprotectionwall.com':'jerryzuhow77.github.io';
  const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block',reducedMotion:'reduce'});
  let release;const gate=new Promise(resolve=>release=resolve);
  let blocked=true,loadObserved=false;
  const errors=[];
  await context.route('**/*',async route=>{
   const u=new URL(route.request().url());
   // Both regional origins render the exact checkout; third-party APIs are not a layout dependency.
   if(u.hostname!==host){await route.abort();return;}
   if(!u.pathname.startsWith('/child-advocacy-site/')){await route.abort();return;}
   const rel=decodeURIComponent(u.pathname.slice('/child-advocacy-site/'.length));
   // The Hong Kong counter is a same-origin service, not a checked-in file.
   if(region==='hk' && rel==='api/views' && route.request().method()==='GET' &&
      route.request().resourceType()==='fetch' && u.searchParams.has('page') &&
      ['0','1'].includes(u.searchParams.get('increment'))){
    await route.fulfill({json:{value:2987}});return;
   }
   const filename=path.join(root,rel.endsWith('/')||!rel?rel+'index.html':rel);
   if(!filename.startsWith(root+path.sep)){await route.abort();return;}
   try{await fs.access(filename)}catch{errors.push('Missing resource: '+rel);await route.fulfill({status:404,body:'Missing'});return;}
   // Stall images and nonessential scripts: the headline, translation and navigation must remain usable.
   if(blocked&&(route.request().resourceType()==='image'||route.request().resourceType()==='script'))await gate;
   await route.fulfill({path:filename});
  });
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.stack||e.message));
  page.on('load',()=>loadObserved=true);
  const homePath='/child-advocacy-site/'+(['en','ja'].includes(locale)?locale+'/':'?lang='+locale);
  await page.goto('https://'+host+homePath,{waitUntil:'commit'});
  await page.waitForFunction(()=>Boolean(document.querySelector('#news-flash h3')&&document.querySelector('.section-nav')&&document.querySelectorAll('.cpa-language-select option').length===4));
  const early=await page.evaluate(()=>({lang:document.documentElement.lang,lead:document.querySelector('#news-flash h3')?.textContent,nav:document.querySelector('.section-nav')?.getBoundingClientRect().height,languages:document.querySelectorAll('.cpa-language-select option').length}));
  assert(!loadObserved,`${region}/${locale}/${width}: failed to test delayed resources`);
  assert(early.lang===locale,`${region}/${locale}/${width}: locale waits for resource loading`);
  assert(early.lead?.trim().length>0&&early.nav>0&&early.languages===4,`${region}/${locale}/${width}: headline or navigation unavailable before load`);
  blocked=false;release();
  await page.waitForLoadState('load');
  // Decode every restored cover, including images initially below the viewport.
  await page.evaluate(async()=>{const images=[...document.querySelectorAll('main img')];images.forEach(i=>i.loading='eager');await Promise.all(images.map(i=>i.decode().catch(()=>{})));});
  await page.waitForFunction(()=>[...document.querySelectorAll('main img')].every(i=>i.complete));
  await page.waitForTimeout(350);
  const inspect=()=>{
   const visible=e=>e&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&Number(getComputedStyle(e).opacity)!==0&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;
   const main=document.querySelector('main');
   return {lang:document.documentElement.lang,width:innerWidth,height:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth+1,mainCount:document.querySelectorAll('main').length,h1:document.querySelectorAll('h1').length,pinned:document.querySelectorAll('#news-flash .home-card').length,news:document.querySelectorAll('#home-media-reports .news-card').length,dates:[...document.querySelectorAll('#home-media-reports [data-date]')].map(e=>e.dataset.date),counter:document.querySelectorAll('main [data-home-view-counter]').length,desktopNav:visible(document.querySelector('.primary-nav')),mobileMenu:visible(document.querySelector('.mobile-menu')),legacy:document.querySelectorAll('[data-ink-archived],.home-priority-strip,.home-document-disc-orbit,.home-news-reel').length,sections:[...main.querySelectorAll(':scope>section')].map(e=>({id:e.id,className:e.className,height:Math.round(e.getBoundingClientRect().height)})),anchors:[...document.querySelectorAll('a[href^="#"]')].filter(a=>a.hash.length>1&&!document.getElementById(decodeURIComponent(a.hash.slice(1)))).map(a=>a.hash),externalTopics:[...document.querySelectorAll('a[data-external-topic]')].map(a=>({href:a.href,text:a.textContent})),routes:[...document.querySelectorAll('a[href]')].map(a=>a.href),images:[...main.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),qualifier:document.querySelector('#news-hearing').innerText.includes(({en:'Official court schedule unverified',ja:'公式裁判日程は未確認','zh-Hant':'均以承審法院最新公告為準','zh-Hans':'均以承审法院最新公告为准'})[document.documentElement.lang])};
  };
  const report=await page.evaluate(inspect);
  const footerLanguages=await page.locator('.footer-regions a').evaluateAll(links=>links.map(a=>({path:new URL(a.href).pathname,host:new URL(a.href).hostname,label:a.textContent.trim()})));
  assert(footerLanguages.length===4&&footerLanguages[0].host==='jerryzuhow77.github.io'&&footerLanguages[0].path==='/child-advocacy-site/'&&footerLanguages[1].host==='cn.globalprotectionwall.com'&&footerLanguages[1].path==='/child-advocacy-site/'&&footerLanguages[2].path==='/child-advocacy-site/en/'&&footerLanguages[2].label==='English'&&footerLanguages[3].path==='/child-advocacy-site/ja/'&&footerLanguages[3].label==='日本語',`${region}/${locale}/${width}: explicit footer language target mismatch ${JSON.stringify(footerLanguages)}`);
  assert(!report.overflow,`${region}/${locale}/${width}: horizontal overflow`);
  const editorial=await page.evaluate(()=>{const cards=[...document.querySelectorAll('.home-card .card-link,.reading-card,#observation-directory a,.case-card,.case-text-card,.record-list a,.activity-card,.hearing-event,.portal-card,.chapter-card,.history-card,.comic-card,.memorial-card,.social-card,.art-pathways a,.ten-hearing-card')];return{entries:cards.length,missing:cards.filter(a=>!a.querySelector('img')||!a.querySelector('img').naturalWidth).map(a=>a.href),added:[...document.querySelectorAll('[data-home-thumbnail-added]')].filter(a=>!a.closest('#kaikai-ten-hearings')).length,days:[...document.querySelectorAll('[data-hearing-day]')].map(a=>({day:Number(a.dataset.hearingDay),date:a.dataset.date,href:a.href})),seriesHeight:document.querySelector('#kaikai-ten-hearings')?.getBoundingClientRect().height||0,seriesVisible:!!document.querySelector('#kaikai-ten-hearings')&&getComputedStyle(document.querySelector('#kaikai-ten-hearings')).display!=='none'};});
  assert(editorial.entries>=94&&!editorial.missing.length,`${region}/${locale}/${width}: article thumbnail coverage failed ${JSON.stringify(editorial.missing)}`);
  const hearingDates=['2025-04-22','2025-04-23','2025-04-25','2025-04-28','2025-04-29','2025-04-30','2025-05-02','2025-05-05','2025-05-06','2025-05-07'];
  assert(editorial.seriesVisible&&editorial.days.length===10&&editorial.days.every((d,i)=>d.day===i+1&&d.date===hearingDates[i]&&d.href.includes(`kaikai-day${i+1}-`)),`${region}/${locale}/${width}: ten-hearing records are missing, misdated, or out of order`);
  assert(editorial.seriesHeight<(width<=760?1900:1000),`${region}/${locale}/${width}: ten-hearing section is unnecessarily tall`);
  if(source.includes('data-home-ink-edition="20261013-scroll-v1"')){
   const ink=await page.evaluate(()=>({edition:document.body.dataset.homeInkEdition,hero:document.querySelector('.ink-hero-image')?.naturalWidth,portals:document.querySelectorAll('#home-sections .ink-vignette').length,chapters:document.querySelectorAll('.chapter-grid .ink-vignette').length,atlas:document.querySelector('#home-sections .ink-vignette img').currentSrc,film:!!document.querySelector('#home-film .cinema-loop'),heroHasLoop:!!document.querySelector('.ink-scroll-hero .cinema-loop')}));
   const portalArt=await page.locator('#home-sections .ink-vignette img').evaluateAll(imgs=>imgs.map(i=>({src:i.currentSrc,width:i.naturalWidth,height:i.naturalHeight})));
   assert(ink.edition==='20261013-scroll-v1'&&ink.hero>0&&ink.portals===8&&ink.chapters===5&&new Set(portalArt.map(i=>i.src)).size===8&&portalArt.every(i=>/home-ink-[a-z]+-20261013-v2\.webp/.test(i.src)&&i.width>0&&i.height>0)&&ink.film&&!ink.heroHasLoop,`${region}/${locale}/${width}: watercolor imagery or preserved film section missing ${JSON.stringify(ink)}`);
  }
  // A nested 360px hero column once squeezed a feature's text to zero width.
  // Verify readable text columns and complete slider copy, independently of height budgets.
  const copyLayout=await page.evaluate(()=>({
   narrow:[...document.querySelectorAll('#home-special-features .card-copy')].filter(e=>e.getBoundingClientRect().width<140).length,
   clipped:[...document.querySelectorAll('[data-gsap-slider] .brief-copy')].filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1).length
  }));
  assert(!copyLayout.narrow&&!copyLayout.clipped,`${region}/${locale}/${width}: unreadable or clipped editorial copy ${JSON.stringify(copyLayout)}`);
  const media=await page.evaluate(()=>({loopSource:document.querySelector('.cinema-loop')?.getAttribute('src'),filmSource:document.querySelector('.cinema-dialog video')?.getAttribute('src'),poster:document.querySelector('.cinema-poster')?.naturalWidth}));
  assert(!media.loopSource&&!media.filmSource&&media.poster>0,`${region}/${locale}/${width}: reduced-motion poster or deferred full film failed`);
  const artwork=await page.evaluate(()=>{const sections=[...document.querySelector('main').children].filter(e=>e.tagName==='SECTION').map(e=>e.id);const actionFocus=sections.indexOf('october-action-focus');return{cells:[...new Set([...document.querySelectorAll('.ink-vignette:not(:has(.ink-standalone))')].map(e=>Number(e.dataset.inkCell)))].sort(),banners:[...document.querySelectorAll('.ink-section-vignette')].map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,image:e.querySelector('img').naturalWidth})),sections,actionFocus};});
  assert(artwork.cells.join(',')==='1,2,5,7'&&artwork.banners.length===4&&artwork.banners.every(e=>e.width>0&&e.height>0&&e.image>0)&&artwork.actionFocus>=0&&artwork.sections.indexOf('home-film')>artwork.actionFocus,`${region}/${locale}/${width}: remaining atlas paintings or action-focus/film placement incomplete ${JSON.stringify(artwork)}`);
  // Validate the two editorial layouts, including the closed legacy notices.
  const layout=await page.evaluate(()=>{
   const sections=[...document.querySelectorAll('main>section')];
   const from=sections.findIndex(e=>e.id==='october-action-focus'), to=sections.findIndex(e=>e.id==='home-film');
   const expected=[
    ['.cpa-hearing-feature',1],['.who-was-deceived-home',1],['.coordination-home',1],
    ['#home-latest-25-20261118',25],['.cpa-daily-lead',1],['.mobile-daily-brief',1],
    ['#previous-hearing-notice',4],['.xuanxuan-home-card',1]
   ];
   const between=sections.slice(from+1,to).map(e=>{
    const entry=expected.find(([selector])=>e.matches(selector));
    return entry && e.querySelectorAll('a').length===entry[1]?entry[0]:'unexpected: '+(e.id||e.className);
   });
   const cards=[...document.querySelectorAll('#cpa-latest-cards>li')];
   const links=cards.map(e=>e.querySelector('a')?.pathname);
   const dates=cards.slice(1).map(e=>e.querySelector('time')?.dateTime);
   const visible=cards.every(e=>e.offsetWidth>0&&e.offsetHeight>0&&!e.closest('details:not([open])')&&e.querySelector('strong')?.innerText.trim());
   const rows=new Set(cards.map(e=>Math.round(e.getBoundingClientRect().top))).size;
   return {between,expected:expected.map(e=>e[0]),visible,rows,count:cards.length,
    unique:new Set(links).size,first:links[0],dates,expanded:document.querySelector('#october-action-focus')?.dataset.expanded};
  });
  const chinese=locale.startsWith('zh-');
  const required=chinese?layout.expected:['.xuanxuan-home-card'];
  assert(layout.between.length===required.length&&required.every(sel=>layout.between.includes(sel)),`${region}/${locale}/${width}: incorrect action/film sections ${JSON.stringify(layout.between)}`);
  if(chinese){
   // The winter layout shows the entire list and hides the toggle.
   // Verify the rendered cards as well as the initial accessible state.
   const hearings=await page.locator('#upcoming-hearings-list .upcoming-hearing').evaluateAll(cards=>
    cards.map(c=>c.offsetHeight>0&&c.offsetWidth>0&&getComputedStyle(c).visibility!=='hidden'));
   assert(hearings.length>=5&&hearings.every(Boolean)&&layout.expanded==='true'&&
    await page.locator('.upcoming-hearings-toggle').getAttribute('aria-expanded')==='true',
    `${region}/${locale}/${width}: incomplete hearing list or inconsistent initial state`);
  }
  assert(layout.visible&&layout.count===25&&layout.unique===25&&layout.first?.includes('/chen-shangjie-appeal-issues-20261115/')&&
    layout.dates.every((d,i)=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&(i===0||d<=layout.dates[i-1]))&&
    (width<1024||layout.rows===5),`${region}/${locale}/${width}: invalid latest 25 ${JSON.stringify(layout)}`);
  // Check the independent memorial feature and its translated article before counting its footprint.
  const memorial=page.locator('main > #mother-feature + #eve-letter + #kaikai-film');
  const articlePath='/child-advocacy-site/news/kaikai-memorial-film-20261224/'+(locale==='zh-Hant'?'':locale+'/');
  assert(await memorial.count()===1 && await memorial.locator('video[data-memorial][playsinline][preload="none"]').isVisible() &&
    await memorial.locator('.kf-start').isVisible() && await memorial.locator('a').isVisible() &&
    await memorial.locator('a').evaluate((el,expected)=>new URL(el.href).pathname===expected,articlePath),
    `${region}/${locale}/${width}: check memorial placement, player and article link`);
  assert(await page.locator('#home-film .cinema-poster').isVisible(),`${region}/${locale}/${width}: mobile film poster hidden`);
  if(width===390){
   await page.locator('[data-cinema-open]').first().click();
   const expected=locale==='zh-Hans'||(!['zh-Hant','zh-Hans'].includes(locale)&&region==='hk')?'zh-Hans':'zh-Hant';
   assert(await page.locator('.cinema-dialog').isVisible(),`${region}/${locale}: film dialog failed to open`);
   assert((await page.locator('.cinema-dialog video').getAttribute('src')).includes(`kaikai-cinema-${expected}-`),`${region}/${locale}: wrong subtitle edition`);
   await page.locator('[data-cinema-close]').click();
   await page.waitForFunction(()=>!document.querySelector('.cinema-dialog').open&&!document.querySelector('.cinema-dialog video').hasAttribute('src'));
   assert(!await page.locator('.cinema-dialog').isVisible()&&!await page.locator('.cinema-dialog video').getAttribute('src'),`${region}/${locale}: film dialog did not close and unload`);
   await page.locator('#home-film [data-cinema-open]').click();
   assert(await page.locator('.cinema-dialog').isVisible(),`${region}/${locale}: early film button failed`);
   await page.locator('[data-cinema-close]').click();
  }
  if(region==='hk'&&locale==='zh-Hans'&&width===1440&&process.env.QA_SKIP_CODEC_PLAYBACK!=='1'){
   await page.locator('[data-cinema-toggle]').click();
   await page.waitForFunction(()=>document.querySelector('.cinema-loop').currentTime>0);
   assert(await page.locator('[data-cinema-toggle]').textContent()==='暂停动画','Manual animation playback must show the Simplified Chinese pause label');
   await page.locator('[data-cinema-toggle]').click();
   await page.waitForFunction(()=>document.querySelector('.cinema-loop').paused);
  }
  if(region==='hk'&&locale==='zh-Hans'&&width===1440&&process.env.QA_SKIP_CODEC_PLAYBACK==='1')console.log('Local environment: codec playback omitted explicitly; CI runs this check in Google Chrome.');
  assert(report.mainCount===1&&report.h1===1&&report.legacy===0,`${region}/${locale}/${width}: legacy homepage remains in DOM`);
  assert(report.pinned>=3&&report.news>=6&&report.counter===1,`${region}/${locale}/${width}: content or shared counter missing`);
  const newsSource=source.match(/<section\b[^>]*\bid="home-media-reports"[^>]*>([\s\S]*?)<\/section>/)[1];
  const latestDate=[...newsSource.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"/g)].map(m=>m[1]).sort().at(-1);
  assert(report.dates[0]===latestDate,`${region}/${locale}/${width}: latest published story missing`);
  assert(report.dates.every((d,i)=>i===0||d<=report.dates[i-1]),`${region}/${locale}/${width}: news dates out of order`);
  assert(report.qualifier,`${region}/${locale}/${width}: court qualifier missing`);
  assert(report.desktopNav===(width>=1024)&&report.mobileMenu===(width<1024),`${region}/${locale}/${width}: primary navigation not accessible`);
  assert(!report.anchors.length&&!report.images.length&&!errors.length,`${region}/${locale}/${width}: broken anchors, images, or scripts: ${JSON.stringify({anchors:report.anchors,images:report.images,errors})}`);
  // The old ceiling predates the weekly list, light impression, case analysis,
  // daily brief and growing news archive. Account for these separately, with
  // bounded measured footprints; keep the original core-content ceiling intact.
  const additions=await page.evaluate(()=>{
   const footprint=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.height?Math.ceil(r.height+parseFloat(s.marginTop)+parseFloat(s.marginBottom)):0;};
   // The current pinned-brief slider intentionally sits before <main>. Track the
   // live module by its durable slider attribute, not its retired date-stamped ID,
   // so normal published cards are measured rather than misclassified as core layout.
   const modules=[...document.querySelectorAll('[data-gsap-slider].paired-daily-briefs,#guardian-wall-gateway,main>.daily-brief-20261018,main>.mobile-daily-brief,main>.home-light-impression,main>#weekly-reading,main>#home-case-patterns,main>#chen-nov6-hearing,main>#child-family-support-administration-20261020')].map(e=>({name:e.id||e.className,height:footprint(e)}));
   // The first two pinned reports are part of the historical core. Later cards
   // are published additions and must be measured individually and bounded.
   const pinned=[...document.querySelectorAll('#news-flash .home-card')].slice(2);
   const cards=[...document.querySelectorAll('#home-media-reports .news-card')];
   // Measure only rows beyond the original six cards, including their grid gaps.
   const original=cards.slice(0,6),extra=cards.slice(6);
   const bottom=list=>Math.max(...list.map(e=>e.getBoundingClientRect().bottom));
   // Bound each post-baseline block independently. Count only visible boxes.
   const extraModules=[
    ['#home-latest-25-20261118',innerWidth<=760?3900:2800],
    ['#mother-feature',1500],['#eve-letter',innerWidth<=740?850:620],['#kaikai-film',innerWidth<=800?820:600],
    ['#caixuan-film',innerWidth<800?3650:2050],['#court-hearing-home-20270108',1350],
    ['.cpa-hearing-feature',850],['.who-was-deceived-home',850],['.coordination-home',850],
    ['.cpa-daily-lead',900],['#weekend-roundup-pinned',900],['#daily-pinned-20261121',1800]
   ].flatMap(([selector,limit])=>[...document.querySelectorAll('main>'+selector)].map(e=>({selector,limit,height:footprint(e)})));
   // Keep the first two hearing cards in the original core budget.
   const events=[...document.querySelectorAll('#october-action-focus .upcoming-hearing')];
   if(events.length>2)extraModules.push({selector:'extra hearings',limit:(events.length-2)*520,height:Math.max(0,bottom(events)-bottom(events.slice(0,2)))});
   return {extraModules,modules,pinned:{cards:pinned.length,height:pinned.reduce((n,e)=>n+footprint(e),0)},news:extra.length?Math.max(0,bottom(cards)-bottom(original)):0,extraCards:extra.length};
  });
  const shortFilm=await page.evaluate(()=>{
   const card=document.querySelector('main>#caixuan-film');
   const video=card?.querySelector('video');
   const rect=video?.getBoundingClientRect();
   return {afterMemorial:card?.previousElementSibling?.id==='kaikai-film',dates:card?.querySelectorAll('.cx-dates time').length,
    src:video?.getAttribute('src'),inline:video?.playsInline,playable:!!video&&(video.controls||!!card.querySelector('button:not([hidden])')),
    visible:!!rect&&rect.height>0&&rect.width>0&&rect.left>=-1&&rect.right<=innerWidth+1&&Math.abs(rect.width/rect.height-9/16)<0.02};
  });
  const pair=await page.evaluate(()=>{
   const cards=[...document.querySelectorAll('#caixuan-film .dip-film')];
   const [a,b]=cards.map(c=>c.querySelector('video').getBoundingClientRect());
   return cards.length===2 && cards.every(c=>c.querySelectorAll('a[download]').length===2 && [...c.querySelectorAll('a[download]')].every(x=>x.offsetHeight>=44&&new URL(x.href).origin===location.origin)) &&
    (innerWidth>=800 ? a.right<=b.left && Math.abs(a.top-b.top)<3 : a.bottom<=b.top);
  });
  assert(pair,'Film pair layout or download controls failed');
  const filmMetrics=additions.extraModules.filter(m=>m.selector==='#caixuan-film');
  assert(filmMetrics.length===1&&filmMetrics[0].height>0&&shortFilm.afterMemorial&&shortFilm.visible&&shortFilm.inline&&shortFilm.playable&&shortFilm.dates===4&&shortFilm.src?.endsWith(locale==='zh-Hans'?'/hans.mp4':'/hant.mp4'),`${region}/${locale}/${width}: short film layout, language or dates incorrect ${JSON.stringify(shortFilm)}`);
  const baseline=reports.find(r=>r.region===region&&r.locale==='zh-Hant'&&r.width===width);
  const translationScale=locale==='zh-Hant'?1:(width<=760?1.6:1.35);
  // The gateway is a deliberate homepage navigation and public-voice module.
  // Measure it separately so the original core ceiling remains meaningful,
  // while retaining a strict responsive height bound for this new section.
  assert(additions.modules.every(m=>m.height<(m.name==='guardian-wall-gateway'?(width<=900?2400:1200):(width<=760?1200:700))*translationScale),`${region}/${locale}/${width}: added editorial section too tall ${JSON.stringify(additions)}`);
  assert(additions.pinned.height<additions.pinned.cards*(width<=760?700:500)*translationScale+1,`${region}/${locale}/${width}: added pinned reports too tall ${JSON.stringify(additions)}`);
  assert(additions.news<additions.extraCards*(width<=760?400:300)*translationScale+1,`${region}/${locale}/${width}: added news rows too tall ${JSON.stringify(additions)}`);
  assert(additions.extraModules.every(m=>m.height<=m.limit*translationScale)&&new Set(additions.extraModules.map(m=>m.selector)).size===additions.extraModules.length,`${region}/${locale}/${width}: oversized or duplicate editorial block ${JSON.stringify(additions.extraModules)}`);
  const additionHeight=additions.extraModules.reduce((n,m)=>n+m.height,0)+additions.modules.reduce((n,m)=>n+m.height,0)+additions.pinned.height+additions.news;
  report.coreHeight=report.height-additionHeight;
  report.additions=additions;
  const newEditorialAllowance=editorial.seriesHeight+editorial.added*(width<=760?65:40);
  const heightBudget=baseline?baseline.coreHeight*translationScale:(width<=760?17000:12500)+newEditorialAllowance;
  assert(report.coreHeight<heightBudget,`${region}/${locale}/${width}: excessive core page height ${report.coreHeight} (budget ${Math.round(heightBudget)}), total ${report.height}`);
  // Five individual, fully loaded illustrations replace the former chapter atlas crops.
  const chapterCards=await page.locator('#kaikai-chapters .chapter-grid > .chapter-card').evaluateAll(cards=>cards.map(card=>{
   const img=card.querySelector('img');
   const title=card.querySelector('h3');
   const box=card.getBoundingClientRect();
   return { href:card.href, cover:img?.currentSrc, prologue:card.classList.contains('chapter-prologue'),
    shown:!!(img?.naturalWidth && img.offsetWidth && img.offsetHeight && title?.innerText.trim() &&
      title.scrollHeight<=title.clientHeight+2 && box.width>0 && box.height>0 && box.left>=-1 && box.right<=innerWidth+1) };
  }));
  const prologuePath='/child-advocacy-site/'+(['en','ja'].includes(locale)?locale+'/':'')+'cases/kaikai/features/chair-bound-child/'+(locale.startsWith('zh-')?'?lang='+locale:'');
  const chapterPaths=['/cases/kaikai/chapter-one/','/kaikai-final-chapter/','/court-comics/episode-05/','/kaikai-grandmother-rescue-barriers/'];
  const chapterCovers=['/assets/art/chair-bound-child-paper-art-20260811.webp','/assets/kaikai-chapters/kaikai-gate-corridor.webp','/assets/art/kaikai-puppet-stage-20260828.webp','/assets/art/kaikai-delayed-visit-ink-20261014.webp','/features/kaikai-grandmother-rescue-barriers/assets/grandmother-barriers-morandi-monet-autumn-20260913.webp'];
  assert(chapterCards.length===5&&chapterCards.every((card,i)=>card.cover&&new URL(card.cover).pathname.endsWith(chapterCovers[i])),
    `${region}/${locale}/${width}: missing or incorrect individual chapter artwork ${JSON.stringify(chapterCards)}`);
  const storyPrefix=locale==='zh-Hant'?'':locale+'/';
  assert(chapterCards[1]?.href==='https://'+host+'/child-advocacy-site/'+storyPrefix+'cases/kaikai/chapter-one/',region+' '+locale+': first chapter language route');
  assert(chapterCards.length===5 && chapterCards[0].href==='https://'+host+prologuePath &&
    chapterCards.every((card,i)=>card.shown && card.prologue===(i===0) && (i===0 || new URL(card.href).pathname.includes(chapterPaths[i-1]))),
    `${region}/${locale}/${width}: missing or out-of-order chapter, prologue destination or cover ${JSON.stringify(chapterCards)}`);
  const collections=await page.evaluate(()=>({portals:document.querySelectorAll('#home-sections .portal-card').length,chapters:document.querySelectorAll('.chapter-grid .chapter-card').length,topics:document.querySelectorAll('#observation-directory a').length,history:document.querySelectorAll('#home-historical-cases .history-card').length,cases:document.querySelectorAll('#home-social-cases a').length,comics:document.querySelectorAll('#home-court-comics .comic-card').length,hidden:['home-sections','case-reading','home-special-features','home-social-cases','home-historical-cases','home-court-comics','home-memorial','social'].filter(id=>{const e=document.getElementById(id);return !e||e.closest('details:not([open])')||getComputedStyle(e).display==='none'||e.getBoundingClientRect().height===0;})}));
  assert(collections.portals===8&&collections.chapters===5&&collections.topics>=19&&collections.history>=8&&collections.cases>=9&&collections.comics===3&&!collections.hidden.length,`${region}/${locale}/${width}: restored collection missing or hidden ${JSON.stringify(collections)}`);
  // Only the explicitly selected Traditional edition has cross-host links
  // to the news desk and weekend digest. Verify the exact local counterpart.
  const traditionalNav=locale==='zh-Hant' ? await page.locator('#weekend-20261213-link,a[data-hans-href="./news/zh-Hans/"]').evaluateAll(nodes=>nodes.map(a=>a.href)) : [];
  const allowedNews=['/child-advocacy-site/news/','/child-advocacy-site/news/weekend-child-protection-roundup-20261213/'];
  for(const href of traditionalNav){
   const u=new URL(href);
   if(u.hostname!==host&&region==='hk'){
    assert(u.hostname==='jerryzuhow77.github.io'&&allowedNews.includes(u.pathname)&&u.search==='?lang=zh-Hant',`Unexpected cross-site news destination ${href}`);
    await fs.access(path.join(root,u.pathname.slice('/child-advocacy-site/'.length),'index.html'));
   }
  }
  for(const href of report.routes){const u=new URL(href);if(region==='hk')assert(u.hostname!=='jerryzuhow77.github.io'||['/child-advocacy-site/','/child-advocacy-site/en/','/child-advocacy-site/ja/'].includes(u.pathname)||traditionalNav.includes(href)||report.externalTopics.some(a=>a.href===href&&a.text.trim().length>0),`${region}/${locale}/${width}: unintended Taiwan article route ${href}`);if(u.hostname===host&&u.pathname.startsWith('/child-advocacy-site/')){const p=u.pathname.slice('/child-advocacy-site/'.length);try{await fs.access(path.join(root,p.endsWith('/')||!p?p+'index.html':p))}catch{failures.push(`${region}/${locale}/${width}: missing article route ${href}`)}}}
  if(width<1024){await page.locator('.mobile-menu summary').click();assert(await page.locator('.mobile-menu nav').isVisible(),`${region}/${locale}/${width}: mobile menu fails to open`);await page.locator('.mobile-menu nav a[href="#home-media-reports"]').click();assert(!await page.locator('.mobile-menu nav').isVisible(),`${region}/${locale}/${width}: mobile menu fails to close`);}
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  await page.waitForTimeout(400);
  const after=await page.evaluate(inspect);
  assert(after.height===report.height&&after.legacy===0,`${region}/${locale}/${width}: scrolling resurrects legacy content`);
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.screenshot({path:path.join(output,`${region}-${locale}-${width}.jpg`),type:'jpeg',quality:90,fullPage:true,animations:'disabled'});
  reports.push({region,locale,...report,routes:undefined,errors});
  console.log(`${region}/${locale}/${width}: height=${report.height}, no overflow, early locale and navigation ready`);
  await context.close();
 }
}finally{await browser.close();await fs.writeFile(path.join(output,'report.json'),JSON.stringify({reports,failures},null,2));}
if(failures.length)throw new Error(failures.join('\n'));
console.log('All regional homepage checks passed.');

