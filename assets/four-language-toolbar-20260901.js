(() => {
  "use strict";
  if (window.__cpaFourLanguageToolbarReady) return;
  window.__cpaFourLanguageToolbarReady = true;
  window.__cpaFourLanguageToolbar = true;

  const ROOT = "/child-advocacy-site/";
  const INTERACTIONS_ONLY = !!document.currentScript?.hasAttribute("data-cpa-article-interactions-only");
  const TOOLBAR_STYLE = `${ROOT}assets/four-language-toolbar-20260901.css?v=20261113-scroll-with-page-1`;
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
  // Use measured API counts and documented migration floors only; unavailable is not zero.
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

  let volatileClientId;
  function clientId(){try{let v=localStorage.getItem("cpa_engagement_client_v1");if(!v){v=crypto.randomUUID();localStorage.setItem("cpa_engagement_client_v1",v)}return v}catch(_){return volatileClientId ||= Date.now()+"-"+Math.random().toString(36).slice(2)}}
  function locale(){const q=new URLSearchParams(location.search).get("lang")?.trim().toLowerCase();if(q==="zh-hans"||q==="zh-cn")return"zh-Hans";if(q==="zh-hant"||q==="zh-tw")return"zh-Hant";if(q==="en")return"en";if(q==="ja")return"ja";const v=(document.documentElement.lang||"zh-Hant").toLowerCase();if(v.startsWith("zh-hans")||v==="zh-cn")return"zh-Hans";if(v.startsWith("en"))return"en";if(v.startsWith("ja"))return"ja";return"zh-Hant"}
  function neutralRoute(){let p=location.pathname.replace(/^\/child-advocacy-site\/?/i,"").replace(/index\.html$/i,"").replace(/^\/+|\/+$/g,"");const parts=p.split("/").filter(Boolean);if(/^(?:en|ja|zh-hans|zh-hant)$/i.test(parts[0]||""))parts.shift();if(/^(?:en|ja|zh-hans|zh-hant)$/i.test(parts[parts.length-1]||""))parts.pop();p=parts.filter(x=>!/^zh-hans$/i.test(x)).join("/");return p?`${p}/`:""}
  function articleKey(route){const slug=route.replace(/\/+$/g,"").toLowerCase().replace(/[^a-z0-9_-]+/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"");return slug?`official-${slug}`:"homepage-all-languages-v1"}
  function format(value){const l=locale(),tag=l==="zh-Hans"?"zh-CN":l==="zh-Hant"?"zh-TW":l;try{return new Intl.NumberFormat(tag).format(value)}catch(_){return String(value)}}
  function countValue(value){if(value===null||value===undefined||value===""||typeof value==="boolean")return null;const n=Number(value);return Number.isSafeInteger(n)&&n>=0?n:null}
  async function historicalView(route,key){const floor=countValue(ARTICLE_HISTORY_FLOORS[route]),slug=key.replace(/^official-/,""),values=floor===null?[]:[floor];try{const r=await boundedFetch(`${WORKER_API}?page=${encodeURIComponent(`page-${slug}`)}&increment=0&ts=${Date.now()}`,{cache:"no-store",credentials:"omit"});const d=await r.json(),n=countValue(d.count);if(r.ok&&n!==null)values.push(n)}catch(_){}return values.length?Math.max(...values):null}
  // Suppress only the published QA fixture while central moderation is pending.
  function publicMetrics(key, data) {
    if (key !== "official-news-kaikai-mother-20261215" || !Array.isArray(data.comments)) return data;
    const comments = data.comments.filter(c => !(c.nickname === "官網功能測試" && c.content === "功能測試，請勿公開"));
    const removed = data.comments.length - comments.length;
    if (!removed) return data;
    return { ...data, comments, commentCount: Math.max(comments.length, (Number(data.commentCount) || 0) - removed) };
  }
  async function request(key,payload={action:"read"}){
    const r=await boundedFetch(ENGAGEMENT_API,{method:"POST",cache:"no-store",credentials:"omit",headers:{"content-type":"application/json"},body:JSON.stringify({...payload,channel:"official-article",articleKey:key})});
    if(!r.ok)throw new Error(`engagement ${r.status}`);
    const data=await r.json();
    if(!data||typeof data!=="object"||data.ok===false||data.error)throw new Error("Invalid engagement response");
    return publicMetrics(key,data);
  }
  function showView(element,value){const n=countValue(value);if(!element||n===null)return;const label=element.querySelector("b");if(label)label.textContent=format(n);element.hidden=false}
  let articleViewPromise=null;
  async function recordOrReadView(route,element,onMetrics){
    if(!route||document.querySelector("[data-home-view-counter]"))return null;
    const key=articleKey(route),seen=`cpa_article_viewed_${key}`;
    let inc=true;try{inc=!sessionStorage.getItem(seen)}catch(_){}
    const historical=historicalView(route,key);
    let data=null,current=null;
    try{
      if(inc)try{sessionStorage.setItem(seen,"pending")}catch(_){}
      data=await request(key,{action:inc?"view":"read",clientId:clientId()});
      current=countValue(data.viewCount);
      if(current===null)throw new Error("invalid counter");
      try{sessionStorage.setItem(seen,"1")}catch(_){}
      const knownFloor=countValue(ARTICLE_HISTORY_FLOORS[route]);
      if(knownFloor!==null)current=Math.max(current,knownFloor);
      showView(element,current);onMetrics?.({...data,viewCount:current});
    }catch(_){if(inc)try{sessionStorage.removeItem(seen)}catch(_){}}
    const previous=await historical;
    const values=[current,previous].filter(n=>n!==null);
    if(!values.length)return data;
    const value=Math.max(...values);
    showView(element,value);return {...data,viewCount:value};
  }
  function setFromStorage(name,key,value=true){try{const set=new Set(JSON.parse(localStorage.getItem(name)||"[]"));value?set.add(key):set.delete(key);localStorage.setItem(name,JSON.stringify([...set].slice(-300)));return set.has(key)}catch(_){return false}}
  function hasStored(name,key){try{return new Set(JSON.parse(localStorage.getItem(name)||"[]")).has(key)}catch(_){return false}}
  function isArticle(){return supportsComments(neutralRoute())}
  function supportsComments(route){const path=route.replace(/\/+$/g,"");const articleRoute=/^(?:cases|hearing-records|activity-records|features|historical-cases|news|court-comics)\//.test(path);const articleMetadata=!!document.querySelector('meta[property="og:type"][content="article"],script[type="application/ld+json"]');return !COMMENT_INDEX_ROUTES.has(path)&&(articleRoute||articleMetadata)}
  function ensureComments(){if(document.querySelector('script[data-cpa-site-layer="article-comments"]'))return;const s=document.createElement("script");s.src=`${ROOT}assets/article-comments-20260828.js?v=20260905-comment-key-3&fix=20261215-hk-2`;s.defer=true;s.dataset.cpaSiteLayer="article-comments";document.head.appendChild(s)}
  function renderEngagement(route,initial){
    if(!route||!supportsComments(route)||document.querySelector(".cpa-article-engagement"))return;
    const words=copy[locale()],key=articleKey(route),bar=document.createElement("section");
    if(!document.querySelector('link[data-cpa-article-engagement-style]')){
      const style=document.createElement("link");style.rel="stylesheet";style.href=ROOT+"assets/article-engagement-20261221.css?v=1";style.dataset.cpaArticleEngagementStyle="";document.head.appendChild(style);
    }
    bar.className="cpa-article-engagement";bar.dataset.cpaArticleKey=key;
    bar.setAttribute("aria-label",`${words.like}、${words.comment}、${words.share}、${words.bookmark}、${words.views}`);
    bar.innerHTML=`<button type="button" class="is-like" aria-pressed="false"><span aria-hidden="true">♡</span><b>${words.like}</b><em>—</em></button><button type="button" class="is-comment"><span aria-hidden="true">💬</span><b>${words.comment}</b><em>—</em></button><button type="button" class="is-bookmark" aria-pressed="false"><span aria-hidden="true">☆</span><b>${words.bookmark}</b></button><span class="is-view" aria-live="polite"><span aria-hidden="true">◉</span><b>${words.views}</b><em>—</em></span>`;
    const main=document.querySelector("main")||document.body,anchor=main.querySelector(":scope > article,:scope > .report-wrap")||main.firstElementChild;
    const slot=main.querySelector("[data-rainbow-actions]");
    if(slot)slot.append(bar);else if(anchor)anchor.before(bar);else main.prepend(bar);
    const like=bar.querySelector(".is-like"),comment=bar.querySelector(".is-comment"),bookmark=bar.querySelector(".is-bookmark"),view=bar.querySelector(".is-view em");
    const liked=hasStored(LIKED_KEY,key);like.setAttribute("aria-pressed",String(liked));like.classList.toggle("is-active",liked);
    function paintBookmark(saved){bookmark.setAttribute("aria-pressed",String(saved));bookmark.classList.toggle("is-active",saved);bookmark.querySelector("span").textContent=saved?"★":"☆";bookmark.querySelector("b").textContent=saved?words.bookmarked:words.bookmark}
    paintBookmark(hasStored(BOOKMARK_KEY,key));
    function paint(data){
      if(!data)return;
      for(const [selector,field] of [[".is-like em","likeCount"],[".is-comment em","commentCount"],[".is-view em","viewCount"]]){
        const n=countValue(data[field]);if(n===null)continue;
        const el=bar.querySelector(selector);
        if((field==="viewCount"||field==="likeCount")&&countValue(el.dataset.value)!==null&&n<Number(el.dataset.value))continue;
        el.dataset.value=String(n);el.textContent=format(n);
      }
    }
    addShare(bar);
    const status=bar.querySelector("output");
    const notice={
      "zh-Hant":["已收藏於此瀏覽器","已取消收藏","無法儲存收藏，請允許瀏覽器儲存資料。","留言區暫時無法開啟，請重新整理頁面。","瀏覽次數暫時無法讀取"],
      "zh-Hans":["已收藏于此浏览器","已取消收藏","无法保存收藏，请允许浏览器保存数据。","留言区暂时无法打开，请刷新页面。","浏览次数暂时无法读取"],
      en:["Saved in this browser","Removed from saved articles","Could not save. Allow browser storage.","Comments could not open. Refresh the page.","Views temporarily unavailable"],
      ja:["このブラウザーに保存しました","保存を解除しました","保存できません。ブラウザーの保存を許可してください。","コメント欄を開けません。再読み込みしてください。","閲覧数を一時的に取得できません"]
    }[locale()];
    paint(initial);
    articleViewPromise ||= recordOrReadView(route,null,paint);
    articleViewPromise.then(data=>{paint(data);if(view.textContent==="—")view.title=notice[4]}).catch(()=>{view.title=notice[4]});
    like.addEventListener("click",async()=>{
      if(like.getAttribute("aria-busy")==="true"||like.getAttribute("aria-pressed")==="true")return;
      like.setAttribute("aria-busy","true");status.textContent="";
      try{
        const data=await request(key,{action:"like",clientId:clientId()});
        if(countValue(data.likeCount)===null)throw new Error("Unconfirmed like");
        setFromStorage(LIKED_KEY,key,true);like.setAttribute("aria-pressed","true");like.classList.add("is-active");paint(data);
      }catch(_){status.textContent=navigationCopy[locale()][5]}finally{like.removeAttribute("aria-busy")}
    });
    bookmark.addEventListener("click",()=>{
      const next=bookmark.getAttribute("aria-pressed")!=="true";
      setFromStorage(BOOKMARK_KEY,key,next);
      const persisted=hasStored(BOOKMARK_KEY,key);
      paintBookmark(persisted);status.textContent=persisted!==next?notice[2]:(next?notice[0]:notice[1]);
    });
    comment.addEventListener("click",()=>{ensureComments();let attempts=0;const go=()=>{const target=document.querySelector("[data-article-comments]");if(target){target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});target.querySelector("textarea")?.focus({preventScroll:true})}else if(attempts++<40)setTimeout(go,120);else status.textContent=notice[3]};go()});
    ensureComments();
    // The moderation list reports authoritative public count after its own fallback read.
    document.addEventListener("cpa:article-metrics",event=>{if(event.detail?.key===key)paint(event.detail.data)});
  }
  const navigationCopy = {
    'zh-Hant': ['回首頁','章節','分享','連結已複製','請複製連結','目前無法按讚，請稍後再試。'],
    'zh-Hans': ['回首页','章节','分享','链接已复制','请复制链接','目前无法点赞，请稍后再试。'],
    en: ['Home','Sections','Share','Link copied','Copy this link','Unable to like right now. Please try again.'],
    ja: ['ホーム','目次','共有','リンクをコピーしました','リンクをコピー','現在いいねを送信できません。後でもう一度お試しください。']
  };
  function addShare(bar) {
    const words=navigationCopy[locale()],button=document.createElement('button');
    button.type='button';button.className='is-share';button.innerHTML='<span aria-hidden="true">↗</span><b></b>';button.querySelector("b").textContent=words[2];
    bar.querySelector('.is-bookmark').before(button);
    const status=document.createElement('output');status.setAttribute('aria-live','polite');bar.append(status);
    button.addEventListener('click',async()=>{
      const url=new URL(location.href);url.hash='';for(const name of [...url.searchParams.keys()])if(name!=='lang')url.searchParams.delete(name);
      try {if(navigator.share){await navigator.share({title:document.title,url:url.href});return;}
        await navigator.clipboard.writeText(url.href);status.textContent=words[3];
      } catch(error) {if(error.name!=='AbortError')window.prompt(words[4],url.href);}
    });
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
    if(location.hash)select.value=decodeURIComponent(location.hash.slice(1));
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
    renderEngagement(route,null);
    const viewLabel=toolbar.querySelector(".cpa-four-language-views");
    const promise=articleViewPromise||recordOrReadView(route,viewLabel);
    promise.then(data=>showView(viewLabel,data?.viewCount)).catch(()=>{});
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
    // The action row (and its real view request) must not wait for the language manifest.
    renderEngagement(neutralRoute(),null);
    if(INTERACTIONS_ONLY)return;
    if(document.querySelector("[data-rainbow-actions]")){render(null);addNavigation();return;}
    const homeRoute=neutralRoute()==="";if(homeRoute){render(null);addNavigation();}
    let manifest=null;try{const r=await boundedFetch(ROUTES_URL,{cache:"no-store"});if(r.ok)manifest=await r.json()}catch(_){}
    if(!homeRoute)render(manifest);
    repairOnlineSafetyVisual();addNavigation();let pending=false;new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;addNavigation()})}).observe(document.querySelector("main")||document.body,{childList:true,subtree:true});
  }
  document.readyState==="loading"?document.addEventListener("DOMContentLoaded",init,{once:true}):init();
  // A cached or restored page must not lose its reading controls.
  if(typeof window.addEventListener==="function")window.addEventListener("pageshow",()=>{if(!document.getElementById("cpa-four-language-toolbar")){try{init()}catch(_){}}});
})();
