/* Supplement the current 25-item feed. Unrecognized articles always keep their full headline. */
(() => {
  'use strict';
  const root = document.querySelector('#spring27 #main-content');
  if (!root) return;
  const lang = Math.max(0,['zh-Hant','zh-Hans','en','ja'].indexOf(document.documentElement.lang));
  const copy = (...words) => words[lang];
  const names = {
  "chen-shangjie-appeal-issues-20261115": ["陳尚潔二審旁聽筆記", "陈尚洁二审旁听笔记", "Chen appeal hearing notes", "陳尚潔控訴審の傍聴記録"],
  "kaohsiung-childcare-tuen-mun-probation-20261230": ["高雄托育裁罰與屯門案", "高雄托育处罚与屯门案", "Kaohsiung and Tuen Mun", "高雄の保育処分と屯門事件"],
  "juvenile-justice-public-hearing-20261229": ["少事法公聽會", "少事法听证会", "Juvenile justice hearing", "少年事件法の公聴会"],
  "yilan-child-protection-new-taipei-school-safeguards-20261228": ["宜蘭幼童案與校園拍攝", "宜兰幼童案与校园拍摄", "Yilan and school filming", "宜蘭の事件と校内撮影"],
  "weekend-child-protection-roundup-20261227": ["桃園托嬰案與黃大仙案", "桃园托婴案与黄大仙案", "Taoyuan and Wong Tai Sin", "桃園と黄大仙の事件"],
  "tainan-madou-childcare-detention-20261226": ["台南麻豆居家托育案", "台南麻豆居家托育案", "Madou childcare case", "麻豆の家庭保育事件"],
  "taiwan-two-fatal-child-cases-20261225": ["桃園、深坑兩案定讞", "桃园、深坑两案定谳", "Two final judgments", "桃園・深坑の判決確定"],
  "hong-kong-minors-social-media-ai-review-20261224": ["香港兒童與社群媒體", "香港儿童与社交媒体", "Children and social media", "子どもとSNS"],
  "taiwan-crc-third-report-accountability-20261223": ["兒童權利國家報告", "儿童权利国家报告", "Taiwan’s CRC report", "子どもの権利報告書"],
  "hong-kong-mandatory-reporting-nine-months-20261222": ["香港強制舉報制度", "香港强制举报制度", "Mandatory reporting in HK", "香港の通報義務"],
  "tainan-infant-care-20261221": ["台南托育男嬰重傷案", "台南托育男婴重伤案", "Tainan infant injury case", "台南の乳児重傷事件"],
  "miaoli-child-alcohol-inquiry-20261220": ["竹南通報與台港供酒規定", "竹南通报与台港供酒规定", "Zhunan and alcohol rules", "竹南の通報と酒類の提供"],
  "keelung-preschool-indictment-20261219": ["基隆名人幼兒園案", "基隆名人幼儿园案", "Keelung preschool case", "基隆の幼稚園事件"],
  "social-work-weekly-002-20261218": ["研究週報 002・收養評估", "研究周报 002・收养评估", "Digest 002 · Adoption", "週報 002・養子縁組"],
  "social-work-weekly-001-20261211": ["研究週報 001・通報後續", "研究周报 001・通报后续", "Digest 001 · Follow-up", "週報 001・通報後の対応"],
  "kaikai-memorial-film-20261224": ["剴剴三週年紀念影片", "剀剀三周年纪念影片", "Memorial film for Kai Kai", "剴剴くんの追悼映像"],
  "child-work-screening-20261218": ["兒少工作證查核", "儿少工作证查核", "Child worker screening", "子どもに関わる職の審査"],
  "houli-sancai-preschool-20261217": ["后里三采幼兒園案", "后里三采幼儿园案", "Houli preschool case", "后里の幼稚園事件"],
  "charis-refund-mediation-20261217": ["夏莉絲退費案", "夏莉丝退费案", "Charis refunds", "保育料の返還問題"],
  "taitung-school-notification-20261216": ["台東目睹家暴兒少追蹤", "台东目睹家暴儿童追踪", "Witnessing violence at home", "家庭内暴力を目撃した子"],
  "liu-sisters-january-hearings-20261215": ["劉氏姊妹另案與一月庭期", "刘氏姐妹另案与一月庭期", "Liu sisters · January dates", "劉姉妹の別件と1月の日程"],
  "child-protection-hearing-procedure-20261215": ["台港兩案庭後進展", "台港两案庭后进展", "After the hearings", "台港の審理後の進展"],
  "residential-care-savings-safeguards-20261214": ["安置兒少的存款保障", "安置儿童的存款保障", "Children’s savings in care", "保護された子の預金"],
  "adoption-matching-constitutional-ruling-20261213": ["收養與重新媒合", "收养与重新媒合", "Adoption matching", "養子縁組と再マッチング"],
  "childcare-assessment-draft-20261210": ["托育評鑑修正草案", "托育评鉴修订草案", "Childcare review proposal", "保育評価の改正案"]
};
  function feed(){
    const list = root.querySelector('#cpa-latest-cards');
    const heading = root.querySelector('#cpa-latest-heading');
    if (!list || !heading || document.getElementById('folio-toggle')) return;
    const button = document.createElement('button');
    button.id = 'folio-toggle';
    button.type = 'button';
    button.setAttribute('aria-controls',list.id);
    const toggle = full => {
      list.classList.toggle('folio-full',full);
      button.setAttribute('aria-pressed',String(full));
      button.textContent=full?copy('精簡標題','精简标题','Short titles','短い見出し'):copy('完整標題','完整标题','Full titles','見出し全文');
    };
    button.addEventListener('click',()=>toggle(!list.classList.contains('folio-full')));
    const panel = document.createElement('div');
    panel.className = 'folio-heading';
    heading.before(panel);
    panel.append(heading,button);
    toggle(false);
    list.querySelectorAll('li > a').forEach((a,index)=>{
      const label = a.querySelector('strong');
      const date = a.querySelector('time');
      if (!label || !date) return;
      const topic = new URL(a.href).pathname.split('/').find(part=>Object.hasOwn(names,part));
      const original = (lang<2 && label.dataset[lang?'dailyHans':'dailyHant'] || label.textContent).trim();
      if (topic && original){
        a.title = original;
        const summary = document.createElement('span');
        summary.className = 'brief-title';
        summary.textContent = names[topic][lang];
        // The language synchronizer owns the original strong element.
        label.before(summary);
        a.setAttribute('aria-label',summary.textContent+' · '+date.dateTime+' · '+original);
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(date.dateTime)) {
        date.title=date.dateTime;
        date.textContent = date.dateTime.slice(5).replace('-','.');
      }
      if (!index && topic==='chen-shangjie-appeal-issues-20261115') {
        const pin = document.createElement('span');
        pin.className='folio-pin';
        pin.textContent=copy('置頂','置顶','Pinned','固定');
        date.prepend(pin);
        const aria=a.getAttribute('aria-label');
        if(aria)a.setAttribute('aria-label',pin.textContent+' · '+aria);
      }
    });
  }
  function remembrance(){
    const quiet = root.querySelector('#eve-letter');
    const host = document.querySelector('#ny-blossoms');
    const gs = window.gsap;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const visible = new Set();
    let paused = reduced.matches, busy = false;
    try {paused = paused || localStorage.getItem('cpa-spring-pause')==='1'} catch {}
    const opener=quiet?.querySelector('.quiet-actions a');
    if (opener) {
      const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
      icon.setAttribute('class','ny-icon folio-envelope');
      icon.setAttribute('aria-hidden','true');
      icon.setAttribute('viewBox','0 0 24 24');
      icon.innerHTML='<rect x="2.5" y="7.5" width="19" height="13" rx="1.5"/><path d="M3 8L12 15L21 8" class="folio-flap"/><path d="M3.5 19.5L9.5 13M20.5 19.5L14.5 13"/>';
      opener.lastElementChild?.matches('[aria-hidden]') && opener.lastElementChild.remove();
      opener.prepend(icon);
    }
    const allowed = () => !paused && !busy && !document.hidden && !reduced.matches;
    let loop;
    if (quiet && gs) {
      loop = gs.timeline({paused:true,repeat:-1,yoyo:true,defaults:{ease:'sine.inOut'}});
      loop.to(quiet.querySelector('.window-light'),{opacity:.84,duration:3.5},0)
          .to(quiet.querySelector('.quiet-stars'),{opacity:1,duration:2.4},0)
          .to(quiet.querySelector('.quiet-stars'),{opacity:.24,duration:2},2.4);
    }
    function render(){
      if(host){
        host.classList.toggle('reading-tribute',visible.size>0);
        if (visible.size || allowed()) host.getAnimations({subtree:true}).forEach(a=>{
          if(visible.size)a.pause();
          else if(host.style.visibility!=='hidden')a.play();
        });
      }
      quiet?.classList.toggle('folio-live',allowed() && visible.has(quiet));
      if(!loop)return;
      if (visible.has(quiet) && allowed()) loop.play();
      else loop.pause();
    }
    if('IntersectionObserver' in window){
      const io = new IntersectionObserver(entries=>{
        for(const entry of entries) {
          if(entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        render();
      });
      root.querySelectorAll('#ny-memory,#mother-feature,#eve-letter,#kaikai-film,#caixuan-film,#home-memorial').forEach(e=>io.observe(e));
    }
    document.addEventListener('ny-motion-state', e=>{paused=e.detail;render()});
    document.addEventListener('ny-media-state', e=>{busy=e.detail;render()});
    document.addEventListener('visibilitychange',render);
    reduced.addEventListener('change',render);
    // The number remains the real, formatted total. Animate its appearance once.
    const metric = root.querySelector('#ny-views [data-home-view-counter]');
    if (!metric || !gs) return;
    const number=metric.querySelector('[data-home-view-number]');
    const watcher = new MutationObserver(reveal);
    function reveal(){
      if(!number || metric.getAttribute('aria-busy')==='true' ||
         metric.classList.contains('is-local-fallback') || !/\d/.test(number.textContent)) return;
      watcher.disconnect();
      if(allowed()) gs.fromTo(number,{opacity:.6,y:4},{opacity:1,y:0,duration:.42,ease:'power2.out',clearProps:'opacity,transform'});
    }
    watcher.observe(metric,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-busy','class']});
    reveal();
  }
  const start=()=>{feed();remembrance()};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();