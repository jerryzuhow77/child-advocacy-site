/* Spring journal. Enhance the published markup only after language and feed selection. */
(() => {
  'use strict';
  const main = document.querySelector('#spring27 #main-content');
  if (!main || !main.querySelector('#ny-hero')) return;
  const one = (s, root = main) => root.querySelector(s);
  const all = (s, root = main) => Array.from(root.querySelectorAll(s));
  const lang = document.documentElement.lang;
  const t = (tw, cn, en, ja) => ({'zh-Hans':cn,en,ja}[lang] || tw);
  const button = (name, handler) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.className = 'jr-more';
    b.addEventListener('click', handler);
    return b;
  };
  const head = document.getElementById('ny-top');
  const hero = one('#ny-hero');
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const gs = window.gsap;
  const lastFocus = one('#ny-calendar .ny-more');
  // Keep the film's original, localized date data as the sole source for venue details.
  function dates() {
    const calendar = one('#ny-calendar'), info = one('#ny-schedule-details');
    if (!calendar || !info || !lastFocus) return;
    const block = document.createElement('div');
    block.className = 'jr-venue';
    block.id = info.id;
    info.removeAttribute('id');
    block.tabIndex = -1;
    const show = (open, focus) => {
      block.hidden = !open;
      lastFocus.setAttribute('aria-expanded', String(open));
      if (focus) (open ? block : lastFocus).focus({preventScroll:true});
    };
    // Move the original venue/court links under the calendar. Keep times in the film data.
    const byDate = new Map(all('.ny-row time',calendar).map(e=>[e.dateTime,e]));
    all('.cx-row',info).forEach(row=>{
      const note = one('small',row), time = one('time',row);
      if (!note || !time) return;
      const date = byDate.get(time.dateTime);
      if (!date) return;
      const item = document.createElement('p');
      const stamp = document.createElement('b');
      stamp.textContent = date.textContent;
      item.append(stamp,note);
      block.append(item);
    });
    if (!block.childElementCount) {info.id = block.id; return;}
    const close = button(t('收合詳情','收起详情','Close details','詳細を閉じる'),()=>show(false,true));
    block.append(close);
    calendar.after(block);
    info.hidden = true;
    info.classList.add('jr-source');
    lastFocus.setAttribute('aria-controls',block.id);
    lastFocus.addEventListener('click',e=>{
      e.preventDefault();
      show(block.hidden,false);
    });
    all('.ny-row[href="#ny-schedule-details"]',calendar).forEach(link=>{
      link.addEventListener('click',()=>show(true,false));
    });
    window.addEventListener('hashchange',()=>{
      if(location.hash==='#ny-schedule-details') show(true,true);
    });
    show(location.hash==='#ny-schedule-details',false);
  }
  const closed = [];
  function limit(panel, selector, n, label) {
    if(!panel) return;
    const entries = all(selector,panel);
    if(entries.length<=n) return;
    const rest = entries.slice(n);
    const fold = button('',()=>set(fold.getAttribute('aria-expanded')!=='true',true));
    const set = (open, manual=false) => {
      for(const e of rest) e.classList.toggle('jr-folded',!open);
      fold.textContent = open ? t('收合','收起','Show less','閉じる')+'  −' : label+'  ＋';
      fold.setAttribute('aria-expanded',String(open));
      if(manual && !open) fold.scrollIntoView({block:'nearest'});
    };
    const id = panel.id || ('jr-list-'+closed.length);
    panel.id=id;
    fold.setAttribute('aria-controls',id);
    panel.after(fold);
    closed.push({panel,set,rest});
    set(false);
  }
  function revealTarget(){
    if(!location.hash) return;
    let target;
    try {target=document.getElementById(decodeURIComponent(location.hash.slice(1)))} catch {return}
    if(!target) return;
    for(const {panel,set,rest} of closed) {
      if(panel===target || rest.some(r=>r.contains(target))) set(true);
    }
    if(target.id==='ny-schedule-details'||target.id==='observation-directory'||target.closest('.jr-venue')) {
      requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
    }
  }
  function digest() {
    const news = one('#home-media-reports');
    const source = all('#cpa-latest-cards a[href*="/social-work-weekly-"]');
    if(!news || !source.length) return;
    const weekly = document.createElement('div');
    weekly.id='jr-research';
    const h = document.createElement('h2');
    h.textContent=t('研究週報','研究周报','Research digest','研究週報');
    weekly.append(h);
    const articles = source;
    const seen = new Set();
    for(const a of articles) {
      const name = one('strong',a), time = one('time',a);
      if(!name || !time || seen.has(a.href)) continue;
      const item = document.createElement('a');
      item.href=a.href;
      const copy = document.createElement('strong');
      copy.textContent=name.textContent;
      const art=one('img',a);
      if(art && seen.size===0) item.append(art.cloneNode(true));
      item.append(time.cloneNode(true),copy);
      weekly.append(item);
      seen.add(a.href);
    }
    if(seen.size) news.before(weekly);
  }
  function lineup() {
    dates();
    for(const card of all('#october-action-focus :is(.hearing-event,.upcoming-hearing), #news-hearing :is(.hearing-event,.upcoming-hearing)')){
      const title=one('h3',card);
      if(!title) continue;
      const content=Array.from(card.children).filter(el=>!el.matches('time,h3,.hearing-pending-label'));
      if(!content.length) continue;
      const notes=document.createElement('details');
      const summary=document.createElement('summary');
      summary.textContent=t('庭訊資料','庭讯资料','Hearing details','期日の詳細');
      summary.setAttribute('aria-label',summary.textContent+' · '+title.textContent);
      notes.append(summary,...content);
      card.append(notes);
    }
    digest();
    const allNews=t('展開全部新聞','展开全部新闻','Show all news','ニュースをすべて表示');
    const allCases=t('所有案件','全部案件','All cases','すべての事件');
    const more=t('展開全部','展开全部','Show all','すべて表示');
    limit(one('#home-media-reports>.grid'),':scope>.news-card',4,allNews);
    limit(one('#home-historical-cases .history-grid'),':scope>.history-card',3,allCases);
    limit(one('#home-social-cases .case-grid'),':scope>a',6,allCases);
    limit(one('#observation-directory'),':scope>.topic-group',0,t('展開專題索引','展开专题索引','Open topic index','特集一覧を開く'));
    limit(one('#news-flash>.grid'),':scope>.home-card',3,more);
    limit(one('#news-activity .activity-list'),':scope>.activity-card',2,more);

    const extra = one('#caixuan-film:not(:has(.dip-film)) .cx-body');
    if(extra && all(':scope>p',extra).length>2) {
      const details=document.createElement('details');
      const summary=document.createElement('summary');
      summary.textContent=t('影片背景與資料來源','影片背景与资料来源','Context and sources','動画の背景と出典');
      details.append(summary,...Array.from(extra.children).slice(1));
      extra.append(details);
    }
    function wall(){
      const section=one('#guardian-wall-gateway');
      const aside=section?.querySelector('aside');
      if(!aside) return false;
      const h=one('header h2',section);
      if(h) h.textContent=t('全球守護留言牆','全球守护留言墙','Guardian Wall','世界の応援メッセージ');
      const hub=one('.more',aside);
      if(hub && !one('.jr-articles',aside)){
        const a=document.createElement('a');
        a.className='jr-articles';
        a.href='/child-advocacy-site/global-protection-wall/?region='+
          (location.hostname==='cn.globalprotectionwall.com'?'hk':'tw')+'&lang='+lang+'#articleVoices';
        a.textContent=t('依文章瀏覽留言','按文章浏览留言','Browse comments by article','記事別のコメントを見る');
        aside.append(a);
      }
      return true;
    }
    if(!wall()){
      const observer=new MutationObserver(()=>{if(wall()) observer.disconnect()});
      observer.observe(main,{childList:true});
      setTimeout(()=>observer.disconnect(),15000);
    }
    const rainbow=one('#rainbow-kai h2');
    if (lang==='zh-Hans' && rainbow?.firstChild?.nodeType===3)
      rainbow.firstChild.textContent=rainbow.firstChild.textContent.replace('每個孩子，都值得被接住','每个孩子，都值得被接住');
    window.addEventListener('hashchange',revealTarget);
    main.addEventListener('click',e=>{
      const a=e.target.closest('a[href="#observation-directory"]');
      if(a) closed.find(v=>v.panel.id==='observation-directory')?.set(true);
    });
    revealTarget();
  }
  function motion() {
    let paused=mq.matches, busy=false, last=scrollY, queued=false;
    try {paused=paused||localStorage.getItem('cpa-spring-pause')==='1'}catch{}
    const effects=new Set();
    const pan=one('.ny-pan',hero);
    const scroll = () => {
      queued=false;
      const y=Math.max(0,scrollY), delta=y-last;
      const still=paused||busy||mq.matches;
      if(head) {
        if(y<90 || still || head.matches(':focus-within') || one('details[open]',head)) head.classList.remove('jr-away');
        else if(Math.abs(delta)>6) head.classList.toggle('jr-away',delta>0 && y>160);
      }
      if(Math.abs(delta)>6) last=y;
      if(!pan) return;
      if(still) {pan.style.removeProperty('translate');return}
      if(y<=hero.offsetHeight+100) pan.style.translate='0 '+Math.min(16,y*.035)+'px';
    };
    const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(scroll)}};
    addEventListener('scroll',schedule,{passive:true});
    head?.addEventListener('focusin',()=>head.classList.remove('jr-away'));
    document.addEventListener('ny-motion-state',e=>{
      paused=e.detail;
      if(paused) effects.forEach(tween=>tween.progress(1));
      schedule();
    });
    document.addEventListener('ny-media-state',e=>{busy=e.detail;schedule()});
    if(!gs||!('IntersectionObserver' in window)) return;
    const observer=new IntersectionObserver(entries=>{
      const groups = new Map();
      for (const entry of entries) {
        if(!entry.isIntersecting) continue;
        const node=entry.target;
        observer.unobserve(node);
        if(paused||busy||document.hidden||mq.matches) continue;
        if(node.matches('h2')){
          gs.fromTo(node,{'--jr-stroke':0},{'--jr-stroke':1,duration:.75,ease:'power3.out'});
        }else{
          const key=Math.round(entry.boundingClientRect.top);
          if(!groups.has(key)) groups.set(key,[]);
          groups.get(key).push(node);
        }
      }
      for(const cards of groups.values()){
        const tween=gs.fromTo(cards,{y:10,opacity:.72},{y:0,opacity:1,duration:.46,stagger:.045,ease:'power2.out',
          clearProps:'opacity,transform',onComplete:()=>effects.delete(tween)});
        effects.add(tween);
      }
    },{threshold:.04});
    all('.section-heading h2,#ny-memory h2,#jr-research h2,#cpa-latest-heading,.case-card,.history-card,.comic-card,.feature-card').forEach(node=>observer.observe(node));
  }
  const init=()=>{lineup();motion()};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
