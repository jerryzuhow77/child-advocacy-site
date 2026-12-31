(() => {
  "use strict";
  if (window.__cpaFourLanguageToolbarReady) return;
  window.__cpaFourLanguageToolbarReady = true;
  window.__cpaFourLanguageToolbar = true;

  const ROOT = "/child-advocacy-site/";
  const INTERACTIONS_ONLY = !!document.currentScript?.hasAttribute("data-cpa-article-interactions-only") || !!document.currentScript?.hasAttribute("data-cpa-actions-only");
  const TOOLBAR_STYLE = `${ROOT}assets/four-language-toolbar-20260901.css?v=20261221-actions2`;
  if (!INTERACTIONS_ONLY && document.createElement && !document.querySelector('link[data-cpa-four-language-toolbar-style]')) {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = TOOLBAR_STYLE;
    style.dataset.cpaFourLanguageToolbarStyle = "true";
    document.head.appendChild(style);
  }
  const ROUTES_URL = `${ROOT}data/four-language-routes.json?v=20260912-6`;
  const ENGAGEMENT_API = (location.hostname === 'cn.globalprotectionwall.com' ? '/child-advocacy-site/api/public/view-count' : "https://global-protection.jerryzuhow77.chatgpt.site/api/public/view-count");
  const WORKER_API = (location.hostname === 'cn.globalprotectionwall.com' ? '/child-advocacy-site/api/views' : "https://sweet-art-bed8child-advocacy-page-views.jerryzuhow77.workers.dev/views");
  const BOOKMARK_KEY = "cpa_article_bookmarks_v1";
  const LIKED_KEY = "cpa_engagement_liked_v1";
  const TW_SITE_HOST = "jerryzuhow77.github.io";
  const TW_SITE_BASE = `https://${TW_SITE_HOST}${ROOT}`;
  const HK_MIRROR_HOST = "cn.globalprotectionwall.com";
  const HK_SITE_BASE = "https://cn.globalprotectionwall.com/child-advocacy-site/";
  // The shared moderation service permits only publisher links. An explicit
  // HK marker must win over device language and must not change the locale.
  if (location.hostname === TW_SITE_HOST && location.pathname.startsWith(ROOT) &&
      new URLSearchParams(location.search).get("cpa_source") === "hk") {
    location.replace("https://" + HK_MIRROR_HOST + location.pathname);
    return;
  }
  function normalizedLocale(value){
    return ({"zh-hant":"zh-Hant","zh-tw":"zh-Hant","zh-hans":"zh-Hans","zh-cn":"zh-Hans",en:"en",ja:"ja"})[String(value||"").trim().toLowerCase()]||"";
  }
  function rememberLocale(value){
    const language=normalizedLocale(value);
    if(!language)return;
    try{localStorage.setItem("siteLang",language)}catch(_){}
  }
  // A translated news article has its own URL. A preference saved by another
  // tab must not turn the Traditional Chinese document into a Hans-labelled page.
  function articleHansEdition(){
    if(location.hostname!==TW_SITE_HOST && location.hostname!==HK_MIRROR_HOST)return null;
    const path=location.pathname.replace(/index\.html$/, "");
    if(!path.startsWith(ROOT+"news/") || path===ROOT+"news/")return null;
    const link=document.querySelector('link[rel="alternate"][hreflang="zh-Hans"]');
    if(!link || !link.href)return null;
    try{
      const url=new URL(link.href,location.href);
      if(url.origin!==new URL(HK_SITE_BASE).origin || url.pathname!==path+"zh-Hans/")return null;
      return url;
    }catch(_){return null;}
  }
  const articleHans=articleHansEdition();
  if(articleHans && normalizedLocale(new URLSearchParams(location.search).get("lang"))==="zh-Hans"){
    const target=new URL(location.href);
    target.host=HK_MIRROR_HOST;
    target.pathname=articleHans.pathname;
    target.searchParams.delete("lang");
    rememberLocale("zh-Hans");
    location.replace(target.href);
    return;
  }
  function shouldUseHongKongMirror(){
    if(location.hostname!==TW_SITE_HOST||!location.pathname.startsWith(ROOT))return false;
    const query=normalizedLocale(new URLSearchParams(location.search).get("lang"));
    if(query){rememberLocale(query);return query==="zh-Hans";}
    if(articleHans)return false;
    const physical=(location.pathname.slice(ROOT.length).split("/")[0]||"").toLowerCase();
    if(physical==="en"||physical==="ja"){rememberLocale(physical);return false;}
    const declared=(document.documentElement.lang||"").toLowerCase();
    if(declared.startsWith("en")||declared.startsWith("ja")){rememberLocale(declared.startsWith("en")?"en":"ja");return false;}
    if(declared.startsWith("zh-hans")||declared==="zh-cn")return true;
    try{
      const saved=(localStorage.getItem("siteLang")||"").toLowerCase();
      if(saved)return saved==="zh-hans"||saved==="zh-cn";
    }catch(_){}
    const languages=[...(navigator.languages||[]),navigator.language||""].map(value=>String(value).toLowerCase());
    return languages.some(value=>value==="zh-cn"||value==="zh-sg"||value.startsWith("zh-hans"));
  }
  function redirectMainlandToMirror(){
    if(!shouldUseHongKongMirror())return false;
    const target=new URL(location.href);
    target.protocol="https:";
    target.host=HK_MIRROR_HOST;
    if(!/(?:^|\/)zh-hans(?:\/|$)/i.test(target.pathname))target.searchParams.set("lang","zh-Hans");
    location.replace(target.href);
    return true;
  }
  if(redirectMainlandToMirror())return;
  function applySimplifiedMirrorMetadata(){
    const query=(new URLSearchParams(location.search).get("lang")||"").toLowerCase();
    if(location.hostname!==HK_MIRROR_HOST||(query!=="zh-hans"&&query!=="zh-cn"))return;
    document.documentElement.lang="zh-Hans";
    document.documentElement.dataset.cpaLocale="zh-Hans";
    const href=new URL(location.href);
    href.hash="";
    const simplifiedNewsPath = ROOT + "news/zh-Hans/";
    if (href.pathname === simplifiedNewsPath || href.pathname === simplifiedNewsPath + "index.html") {
      href.pathname = simplifiedNewsPath;
      href.search = "";
    }
    const canonical=document.querySelector('link[rel="canonical"]');
    if(canonical)canonical.href=href.href;
    const alternate=document.querySelector('link[rel="alternate"][hreflang="zh-Hans"]');
    if(alternate)alternate.href=href.href;
    const ogUrl=document.querySelector('meta[property="og:url"]');
    if(ogUrl)ogUrl.content=href.href;
  }
  applySimplifiedMirrorMetadata();
  const ARTICLE_HISTORY_FLOORS = Object.freeze({
    "cases/lin-xinci/features/missing-four-days/": 33,
    "historical-cases/regions/japan/kurihara-mia/": 39
  });
  const COMMENT_INDEX_ROUTES = new Set(["", "about", "social", "news", "cases", "hearing-records", "activity-records", "activity-records/albums", "court-comics", "global-protection-wall"]);
  function boundedFetch(url, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    return fetch(url, {...options, signal: controller.signal}).finally(() => clearTimeout(timer));
  }
  const localeNames = { "zh-Hant": "繁中", "zh-Hans": "簡中", en: "English", ja: "日本語" };
  const copy = {
    "zh-Hant": { brand:"護童行動聯盟",official:"官方網站",views:"瀏覽",unavailable:"尚未提供此語言版本",aria:"四語頂端工具列",like:"按讚",comment:"留言",bookmark:"收藏",bookmarked:"已收藏",share:"分享" },
    "zh-Hans": { brand:"护童行动联盟",official:"官方网站",views:"浏览",unavailable:"尚未提供此语言版本",aria:"四语顶端工具栏",like:"点赞",comment:"留言",bookmark:"收藏",bookmarked:"已收藏",share:"分享" },
    en: { brand:"Child Protection Action Alliance",official:"Official Site",views:"Views",unavailable:"This language edition is not available yet",aria:"Four-language top toolbar",like:"Like",comment:"Comments",bookmark:"Save",bookmarked:"Saved",share:"Share" },
    ja: { brand:"子ども保護行動連盟",official:"公式サイト",views:"閲覧",unavailable:"この言語版はまだ公開されていません",aria:"4言語トップツールバー",like:"いいね",comment:"コメント",bookmark:"保存",bookmarked:"保存済み",share:"共有" },
  };

  function clientId(){try{let v=localStorage.getItem("cpa_engagement_client_v1");if(!v){v=crypto.randomUUID();localStorage.setItem("cpa_engagement_client_v1",v)}return v}catch(_){return ""}}
  function locale(){const q=new URLSearchParams(location.search).get("lang")?.trim().toLowerCase();if(q==="zh-hans"||q==="zh-cn")return"zh-Hans";if(q==="zh-hant"||q==="zh-tw")return"zh-Hant";if(q==="en")return"en";if(q==="ja")return"ja";const v=(document.documentElement.lang||"zh-Hant").toLowerCase();if(v.startsWith("zh-hans")||v==="zh-cn")return"zh-Hans";if(v.startsWith("en"))return"en";if(v.startsWith("ja"))return"ja";return"zh-Hant"}
  function neutralRoute(){let p=location.pathname.replace(/^\/child-advocacy-site\/?/i,"").replace(/index\.html$/i,"").replace(/^\/+|\/+$/g,"");const parts=p.split("/").filter(Boolean);if(/^(?:en|ja|zh-hans|zh-hant)$/i.test(parts[0]||""))parts.shift();const l=locale();if((l==="en"||l==="ja")&&parts[parts.length-1]?.toLowerCase()===l)parts.pop();p=parts.filter(x=>!/^zh-hans$/i.test(x)).join("/");return p?`${p}/`:""}
  function articleKey(route){const slug=route.replace(/\/+$/g,"").toLowerCase().replace(/[^a-z0-9_-]+/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"");return slug?`official-${slug}`:"homepage-all-languages-v1"}
  function format(value){const l=locale(),tag=l==="zh-Hans"?"zh-CN":l==="zh-Hant"?"zh-TW":l;try{return new Intl.NumberFormat(tag).format(value)}catch(_){return String(value)}}
  async function historicalView(route,key) {
    let value=ARTICLE_HISTORY_FLOORS[route] ?? null;
    try {
      const slug=key.replace(/^official-/,"");
      const response=await boundedFetch(`${WORKER_API}?page=${encodeURIComponent("page-"+slug)}&increment=0&ts=${Date.now()}`,{cache:"no-store",credentials:"omit"});
      const data=await response.json();
      if(response.ok && validCount(data.count)) value=Math.max(value??0,Number(data.count));
    } catch (_) {}
    return value;
  }
  function validCount(n){return /^\d+$/.test(String(n)) && Number.isSafeInteger(Number(n))}
  // Suppress only the published QA fixture while central moderation is pending.
  function publicMetrics(key, data) {
    if (key === "official-news-september-26-visit-20261230" && Array.isArray(data.comments)) {
      const comments = data.comments.filter(c => c.id !== "38db52e5-ea20-4bc0-800f-9460cff8cbcb");
      const removed = data.comments.length - comments.length;
      return { ...data, comments, commentCount: Math.max(comments.length, (Number(data.commentCount) || 0) - removed) };
    }
    if (key !== "official-news-kaikai-mother-20261215" || !Array.isArray(data.comments)) return data;
    const comments = data.comments.filter(c => !(c.nickname === "官網功能測試" && c.content === "功能測試，請勿公開"));
    const removed = data.comments.length - comments.length;
    if (!removed) return data;
    return { ...data, comments, commentCount: Math.max(comments.length, (Number(data.commentCount) || 0) - removed) };
  }
  async function request(key,payload={action:"read"}){
    const response=await boundedFetch(ENGAGEMENT_API,{
      method:"POST",cache:"no-store",credentials:"omit",headers:{"content-type":"application/json"},
      body:JSON.stringify({...payload,channel:"official-article",articleKey:key})
    });
    if(!response.ok)throw new Error("engagement "+response.status);
    const data=await response.json();
    if(!data || data.ok===false || data.error)throw new Error("Invalid response");
    return publicMetrics(key,data);
  }

  // Mount independently of the translation manifest. A late read must never
  // replace an acknowledged like or reduce the count shown on this page.
  function paintMetrics(data){
    const bar=document.querySelector(".cpa-article-engagement");
    if(!bar || !data)return;
    for(const [name,field] of [["like","likeCount"],["comment","commentCount"],["view","viewCount"]]){
      const node=bar.querySelector(".is-"+name+" em");
      if(!node || !validCount(data[field]))continue;
      const n=Number(data[field]);
      if(name!=="comment" && n<Number(node.dataset.value??-1))continue;
      node.dataset.value=String(n);
      node.textContent=format(n);
    }
  }
  let counterPromise;
  function sharedCounter(route){
    if(!counterPromise)counterPromise=loadCounter(route);
    return counterPromise;
  }
  async function loadCounter(route){
    if(!route||document.querySelector("[data-home-view-counter]"))return null;
    const key=articleKey(route),seen="cpa_article_viewed_"+key;
    let inc=true,data={};
    try{inc=!sessionStorage.getItem(seen);if(inc)sessionStorage.setItem(seen,"pending")}catch(_){}
    try{
      data=await request(key,{action:inc?"view":"read",clientId:clientId()});
      if(!validCount(data.viewCount))throw new Error("Invalid count");
      try{sessionStorage.setItem(seen,"1")}catch(_){}
    }catch(_){
      try{if(inc)sessionStorage.removeItem(seen)}catch(_){}
      // An uncertain write is never repeated.
      if(inc)try{data=await request(key)}catch(_){}
    }
    paintMetrics(data);
    const previous=await historicalView(route,key);
    if(previous!==null)data.viewCount=Math.max(previous,validCount(data.viewCount)?Number(data.viewCount):0);
    paintMetrics(data);
    return data;
  }
  async function recordOrReadView(route,element){
    const data=await sharedCounter(route);
    if(!validCount(data?.viewCount))return;
    element.querySelector("b").textContent=format(Number(data.viewCount));
    element.hidden=false;
  }
  function setFromStorage(name,key,value=true){
    try{
      const set=new Set(JSON.parse(localStorage.getItem(name)||"[]"));
      value?set.add(key):set.delete(key);
      localStorage.setItem(name,JSON.stringify([...set].slice(-300)));
      return true;
    }catch(_){return false}
  }
  function hasStored(name,key){try{return new Set(JSON.parse(localStorage.getItem(name)||"[]")).has(key)}catch(_){return false}}
  function isArticle(){return supportsComments(neutralRoute())}
  function supportsComments(route){const path=route.replace(/\/+$/g,"");const articleRoute=/^(?:cases|hearing-records|activity-records|features|historical-cases|news|court-comics)\//.test(path);const articleMetadata=!!document.querySelector('meta[property="og:type"][content="article"],script[type="application/ld+json"]');return !COMMENT_INDEX_ROUTES.has(path)&&(articleRoute||articleMetadata)}
  function ensureComments(){if(document.querySelector('script[data-cpa-site-layer="article-comments"]'))return;const s=document.createElement("script");s.src=`${ROOT}assets/article-comments-20260828.js?v=20260905-comment-key-3&fix=20261215-hk-2`;s.defer=true;s.dataset.cpaSiteLayer="article-comments";document.head.appendChild(s)}
  function renderEngagement(route){if(!route||!isArticle()||!supportsComments(route)||document.querySelector(".cpa-article-engagement"))return;const words=copy[locale()],key=articleKey(route),bar=document.createElement("section");bar.className="cpa-article-engagement";bar.setAttribute("aria-label",`${words.like}、${words.comment}、${words.bookmark}、${words.share}、${words.views}`);bar.innerHTML=`<button type="button" class="is-like" aria-pressed="false"><span>♡</span><b>${words.like}</b><em>—</em></button><button type="button" class="is-comment"><span>💬</span><b>${words.comment}</b><em>—</em></button><button type="button" class="is-bookmark" aria-pressed="false"><span>☆</span><b>${words.bookmark}</b></button><span class="is-view"><span>◉</span><b>${words.views}</b><em>—</em></span>`;
    if(!document.querySelector('link[data-cpa-article-engagement-style]')){
      const style=document.createElement("link");style.rel="stylesheet";style.href=ROOT+"assets/article-engagement-20261221.css?v=3-sc-views";style.dataset.cpaArticleEngagementStyle="";document.head.appendChild(style);
    }
    const main=document.querySelector("main")||document.body,anchor=main.querySelector(":scope > article,:scope > .report-wrap")||main.firstElementChild;const slot=main.querySelector("[data-article-actions],[data-rainbow-actions]");if(slot)slot.append(bar);else if(anchor)anchor.before(bar);else main.prepend(bar);
    const like=bar.querySelector(".is-like"),comment=bar.querySelector(".is-comment"),bookmark=bar.querySelector(".is-bookmark");
    const liked=hasStored(LIKED_KEY,key);like.setAttribute("aria-pressed",String(liked));if(liked)like.classList.add("is-active");
    const saved=hasStored(BOOKMARK_KEY,key);bookmark.setAttribute("aria-pressed",String(saved));bookmark.classList.toggle("is-active",saved);bookmark.querySelector("span").textContent=saved?"★":"☆";bookmark.querySelector("b").textContent=saved?words.bookmarked:words.bookmark;
    const messages={
      "zh-Hant":["已收藏在這個瀏覽器","已取消收藏","無法儲存收藏，請檢查瀏覽器設定","留言區暫時無法載入，請重新整理","瀏覽次數"],
      "zh-Hans":["已收藏在此浏览器","已取消收藏","无法保存收藏，请检查浏览器设置","留言区暂时无法加载，请刷新页面","浏览次数"],
      en:["Saved in this browser","Removed from saved articles","Cannot save. Check browser storage settings.","Comments could not load. Refresh the page.","Views"],
      ja:["このブラウザに保存しました","保存を解除しました","保存できません。ブラウザの設定をご確認ください","コメントを読み込めません。再読み込みしてください","閲覧回数"]
    }[locale()];
    const status=addShare(bar);
    bar.id="cpa-article-actions";
    bar.querySelector(".is-view b").textContent=messages[4];
    bar.querySelectorAll("button span,.is-view span").forEach(el=>el.setAttribute("aria-hidden","true"));
    like.querySelector("span").textContent=liked?"♥":"♡";
    like.addEventListener("click",async()=>{
      if(like.getAttribute("aria-busy")==="true"||like.getAttribute("aria-pressed")==="true")return;
      like.setAttribute("aria-busy","true");
      status.textContent="";
      try{
        const data=await request(key,{action:"like",clientId:clientId()});
        if(!validCount(data.likeCount))throw new Error("Missing like count");
        setFromStorage(LIKED_KEY,key);
        like.setAttribute("aria-pressed","true");
        like.classList.add("is-active");
        like.querySelector("span").textContent="♥";
        paintMetrics({likeCount:data.likeCount});
      }catch(_){status.textContent=navigationCopy[locale()][5]}
      finally{like.removeAttribute("aria-busy")}
    });
    bookmark.addEventListener("click",()=>{
      const next=bookmark.getAttribute("aria-pressed")!=="true";
      if(!setFromStorage(BOOKMARK_KEY,key,next)){status.textContent=messages[2];return}
      bookmark.setAttribute("aria-pressed",String(next));
      bookmark.classList.toggle("is-active",next);
      bookmark.querySelector("span").textContent=next?"★":"☆";
      bookmark.querySelector("b").textContent=next?words.bookmarked:words.bookmark;
      status.textContent=messages[next?0:1];
    });
    comment.addEventListener("click",()=>{
      ensureComments();
      let attempts=0;
      const go=()=>{
        const section=document.querySelector("[data-article-comments]");
        if(!section){
          if(attempts++<40)setTimeout(go,120);
          else status.textContent=messages[3];
          return;
        }
        const input=section.querySelector('textarea[name="content"]');
        const target=input?.closest("form")||section;
        input?.focus({preventScroll:true});
        target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"center"});
      };
      go();
    });
    ensureComments();
    // Some older features own their counter. Reuse it without recording an extra visit.
    const feature=document.querySelector("[data-home-view-counter]");
    if(feature){
      const syncFeature=()=>{
        const value=feature.dataset.sharedViewCount;
        if(!validCount(value))return;
        paintMetrics({viewCount:value});
        bar.querySelector(".is-view em").removeAttribute("title");
      };
      feature.addEventListener("cpa:feature-views",syncFeature);
      syncFeature();
    }
    document.addEventListener("cpa:article-metrics",event=>{
      const data=event.detail;
      if(data?.key!==key)return;
      paintMetrics(feature?{likeCount:data.likeCount,commentCount:data.commentCount}:data);
    });
    sharedCounter(route).then(data=>{if(!validCount(data?.viewCount)){const el=bar.querySelector(".is-view em");if(el.textContent==="—")el.title=({ "zh-Hant":"瀏覽次數暫時無法讀取","zh-Hans":"浏览次数暂时无法读取",en:"Views temporarily unavailable",ja:"閲覧数を一時的に取得できません" })[locale()]}}).catch(()=>{});
  }
  const navigationCopy = {
    'zh-Hant': ['回首頁','章節','分享','連結已複製','請複製連結','目前無法按讚，請稍後再試。'],
    'zh-Hans': ['回首页','章节','分享','链接已复制','请复制链接','目前无法点赞，请稍后再试。'],
    en: ['Home','Sections','Share','Link copied','Copy this link','Unable to like right now. Please try again.'],
    ja: ['ホーム','目次','共有','リンクをコピーしました','リンクをコピー','現在いいねを送信できません。後でもう一度お試しください。']
  };
  function addShare(bar) {
    const words=navigationCopy[locale()],button=document.createElement('button');
    button.type='button';button.className='is-share';button.innerHTML='<span aria-hidden="true">↗</span><b>'+words[2]+'</b>';
    bar.querySelector('.is-bookmark').before(button);
    const status=document.createElement('output');status.setAttribute('aria-live','polite');bar.append(status);
    button.addEventListener('click',async()=>{
      status.textContent='';
      const url=new URL(location.href);url.hash='';
      for(const param of [...url.searchParams.keys()])if(/^(utm_|fbclid$|gclid$|publish_verify$|cpa_source$)/i.test(param))url.searchParams.delete(param);if(bar.closest('[data-rainbow-actions]'))url.searchParams.delete('v');
      try {if(navigator.share){await navigator.share({title:document.title,url:url.href});return;}
        await navigator.clipboard.writeText(url.href);status.textContent=words[3];
      } catch(error) {if(error.name!=='AbortError')window.prompt(words[4],url.href);}
    });
    return status;
  }
  function addNavigation() {
    const toolbar=document.getElementById('cpa-four-language-toolbar');if(!toolbar)return;
    const words=navigationCopy[locale()],home=toolbar.querySelector('.cpa-four-language-brand');
    home.setAttribute('aria-label',words[0]);home.title=words[0];
    home.href=locale()==='en'||locale()==='ja'?ROOT+locale()+'/':(locale()==='zh-Hans'?HK_SITE_BASE:ROOT);
    home.querySelector('span').textContent='⌂';home.querySelector('b').textContent=words[0];
    if(!toolbar.dataset.languagePreferenceBound){
      toolbar.dataset.languagePreferenceBound='true';
      const select=toolbar.querySelector('.cpa-language-select');
      select?.addEventListener('change',()=>{
        const option=select.selectedOptions[0];
        if(!option||option.disabled||!option.value)return;
        const language=normalizedLocale(option.dataset.locale)||'zh-Hant',target=new URL(option.value,location.href);
        rememberLocale(language);
        if(location.hostname===HK_MIRROR_HOST&&target.hostname===TW_SITE_HOST)target.searchParams.set('lang',language);
        location.href=target.href;
      });
    }
    if(!neutralRoute())return;
    const main=document.querySelector('main')||document.body;
    let headings=[...main.querySelectorAll('h2,h3')].filter(h=>!h.closest('nav,aside,footer,[data-article-comments]'));
    if(headings.length>40&&headings.some(h=>h.tagName==='H2'))headings=headings.filter(h=>h.tagName==='H2');
    const signature=headings.map(h=>h.textContent.trim()).join('\n');
    if(toolbar.dataset.chapterSignature===signature)return;
    toolbar.dataset.chapterSignature=signature;
    toolbar.querySelector('.cpa-chapter-select')?.remove();
    if(!headings.length)return;
    const select=document.createElement('select');select.className='cpa-chapter-select';select.setAttribute('aria-label',words[1]);
    select.add(new Option(words[1],''));
    const targets=[];
    for(const heading of headings){
      const label=heading.textContent.trim().replace(/\s+/g,' ');if(!label)continue;
      if(!heading.id){let n=targets.length+1;while(document.getElementById('cpa-section-'+n))n++;heading.id='cpa-section-'+n;}
      select.add(new Option(label,heading.id));targets.push(heading);
    }
    select.addEventListener('change',()=>{const target=document.getElementById(select.value);if(!target)return;
      for(let parent=target.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
      if(!('cpaOriginalScrollMarginTop' in target.dataset))target.dataset.cpaOriginalScrollMarginTop=target.style.scrollMarginTop;
      target.style.scrollMarginTop=target.dataset.cpaOriginalScrollMarginTop;
      const authoredMargin=Number.parseFloat(getComputedStyle(target).scrollMarginTop)||0;
      target.style.scrollMarginTop=Math.max(authoredMargin,toolbar.getBoundingClientRect().height+16)+'px';
      target.scrollIntoView({block:'start',behavior:'auto'});history.replaceState(null,'','#'+encodeURIComponent(target.id));
    });
    toolbar.querySelector('.cpa-four-language-actions').prepend(select);
    if(location.hash){const id=decodeURIComponent(location.hash.slice(1));if(targets.some(h=>h.id===id))select.value=id;}
  }
  function languageUrl(key,href){
    if(!href){
      return "";
    }
    if(key!=="zh-Hans"){
      try{return new URL(href,TW_SITE_BASE).href}catch(_){return href}
    }
    try{
      const direct=new URL(href,"https://jerryzuhow77.github.io");
      if(direct.hostname==="cn.globalprotectionwall.com")return direct.href;
      const relative=direct.pathname.replace(/^\/child-advocacy-site\/?/i,"");
      return HK_SITE_BASE+relative+direct.search+direct.hash;
    }catch(_){return href}
  }
  function pageAlternateRoutes(){
    const routes={};
    const aliases={"zh-hant":"zh-Hant","zh-tw":"zh-Hant","zh-hans":"zh-Hans","zh-cn":"zh-Hans",en:"en",ja:"ja"};
    document.querySelectorAll('link[rel~="alternate"][hreflang][href]').forEach(link=>{
      const key=aliases[(link.getAttribute("hreflang")||"").toLowerCase()];
      if(key&&!routes[key])routes[key]=link.href;
    });
    return routes;
  }
  function render(manifest){
    if(document.getElementById("cpa-four-language-toolbar"))return;
    const route=neutralRoute();
    const homepagePath=location.pathname.replace(/\/+$/, "") || "/";
    if(!route && homepagePath !== "/" && homepagePath !== "/child-advocacy-site") {document.documentElement.classList.remove("cpa-four-language-toolbar-active");return;}
    if(!route) document.documentElement.classList.add("cpa-four-language-toolbar-active");
    document.documentElement.classList.add("cpa-four-language-toolbar-active");
    document.getElementById("cpa-mobile-bar")?.remove();
    document.getElementById("cpa-mobile-menu")?.remove();
    document.documentElement.classList.remove("cpa-menu-open");
    // A declared route group is authoritative; unavailable editions stay visibly disabled.
    const language=locale(),words=copy[language],routes=manifest?.routes?.[route]||pageAlternateRoutes(),toolbar=document.createElement("aside");
    toolbar.id="cpa-four-language-toolbar";
    toolbar.setAttribute("aria-label",words.aria);
    const options=Object.keys(localeNames).map(k=>{
      const href=languageUrl(k,routes[k]);
      const selected=language===k?" selected":"";
      if(!href)return `<option value="" data-locale="${k}" disabled${selected}>${localeNames[k]} — ${words.unavailable}</option>`;
      return `<option value="${href}" data-locale="${k}"${selected}>${localeNames[k]}</option>`;
    }).join("");
    toolbar.innerHTML=`<a class="cpa-four-language-brand" href="${ROOT}"><span aria-hidden="true">♥</span><b>${words.brand}</b><small>${words.official}</small></a><div class="cpa-four-language-actions"><span class="cpa-four-language-views" hidden aria-live="polite"><span>◉ ${words.views}</span><b>—</b></span><nav class="cpa-four-language-nav" aria-label="${words.aria}"><label class="cpa-language-picker"><span>${language==="en"?"Language":language==="ja"?"言語":language==="zh-Hans"?"语言":"語言"}</span><select class="cpa-language-select" aria-label="${words.aria}">${options}</select></label></nav></div>`;
    document.body.prepend(toolbar);
    document.querySelectorAll(".public-view-count-article,#cpa-page-views,[data-lx-counter],[data-km-view-counter]").forEach(n=>n.remove());
    renderEngagement(route);
    recordOrReadView(route,toolbar.querySelector(".cpa-four-language-views"));
  }
  function repairOnlineSafetyVisual(){
    if(!location.pathname.includes('/online-safety-help-route-20261024/'))return;
    const cover=document.querySelector('.cover img');
    if(!cover)return;
    cover.style.height='auto';
    cover.style.aspectRatio='16 / 9';
    cover.style.objectFit='cover';
    cover.src='/child-advocacy-site/assets/art/child-online-safety-help-route-20261024-visual.webp?v=20261024-visual-2';
  }
  async function init(){
    renderEngagement(neutralRoute());
    // The standalone reader already provides its own chapter and language navigation.
    if(INTERACTIONS_ONLY||document.querySelector("script[data-cpa-actions-only]"))return;
    if(document.querySelector("[data-rainbow-actions]")){render(null);addNavigation();return;}const homeRoute=neutralRoute()==="";if(homeRoute){render(null);addNavigation();}let manifest=null;try{const r=await boundedFetch(ROUTES_URL,{cache:"no-store"});if(r.ok)manifest=await r.json()}catch(_){}if(!homeRoute)render(manifest);repairOnlineSafetyVisual();addNavigation();let pending=false;new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;addNavigation()})}).observe(document.querySelector("main")||document.body,{childList:true,subtree:true})}
  document.readyState==="loading"?document.addEventListener("DOMContentLoaded",init,{once:true}):init();
  // A cached or restored page must not lose its reading controls.
  if(typeof window.addEventListener==="function")window.addEventListener("pageshow",()=>{if(!document.getElementById("cpa-four-language-toolbar")){try{init()}catch(_){}}});
})();


/* Community shelf */
;(()=>{if(typeof document==='undefined'||!document.createElement||!document.head||typeof window==='undefined'||window.cpaShelfRequested)return;
 function attach(){if(window.cpaShelfRequested)return;window.cpaShelfRequested=true;const s=document.createElement('script');s.src='/child-advocacy-site/assets/community-shelf.js?v=voices2031';document.head.appendChild(s)}
 if(document.readyState==='loading')window.addEventListener?.('DOMContentLoaded',attach,{once:true});else attach();
})();
