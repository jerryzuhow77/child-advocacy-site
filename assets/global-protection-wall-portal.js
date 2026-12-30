(function(){
  'use strict';
  const wallBase='https://global-protection.jerryzuhow77.chatgpt.site/';
  // Temporary direct Sites route while custom-domain DNS validation is pending.
  // Restore wall.globalprotectionwall.com after both custom domains report active.
  const mainlandWallBase='https://cn.globalprotectionwall.com/';
  const supported=['zh-Hant','zh-Hans','en','ja'];
  const regions=['tw','hk'];
  const sections=['home','bulletins','guest-message','member-submit','guidelines'];
  const copy={
    'zh-Hant':{
      skip:'跳至留言牆內容',alliance:'護童行動聯盟',officialBadge:'留言牆社群空間',title:'全球守護留言牆',
      officialHome:'官網首頁',wallHome:'留言牆首頁',guest:'訪客留言',member:'會員投稿',guidelines:'社群守則',
      openSeparate:'獨立開啟',connected:'人的聲音，在這裡相遇',connectedHint:'官網記住事實；留言牆留下祝福、文章與倡議',
      facts:'官網・事實',voices:'留言牆・聲音',fallbackHint:'若登入或投稿受瀏覽器限制，可使用右上方「獨立開啟」。',
      loading:'正在連接全球守護留言牆…',frameTitle:'全球守護留言牆',regionLabel:'留言牆地區',taiwan:'台灣',hongKong:'香港'
    },
    'zh-Hans':{
      skip:'跳至留言墙内容',alliance:'护童行动联盟',officialBadge:'简体留言墙社群空间',title:'全球守护留言墙',
      officialHome:'官网首页',wallHome:'留言墙首页',guest:'访客留言',member:'会员投稿',guidelines:'社群守则',
      openSeparate:'独立打开',connected:'人的声音，在这里相遇',connectedHint:'官网记住事实；留言墙留下祝福、文章与倡议',
      facts:'官网・事实',voices:'留言墙・声音',fallbackHint:'简体版连接 cn.globalprotectionwall.com；若嵌入浏览受限，请使用右上方“独立打开”。',
      loading:'正在连接简体全球守护留言墙…',frameTitle:'全球守护留言墙简体版',regionLabel:'留言墙地区',taiwan:'台湾',hongKong:'香港'
    },
    en:{
      skip:'Skip to the Guardian Wall',alliance:'Child Protection Action Alliance',officialBadge:'Community space',title:'Global Guardian Wall',
      officialHome:'Official site',wallHome:'Wall home',guest:'Visitor message',member:'Member post',guidelines:'Community guidelines',
      openSeparate:'Open separately',connected:'People’s voices meet here',connectedHint:'The official site keeps the facts; the Wall keeps messages, stories and calls for change',
      facts:'Official site · Facts',voices:'Guardian Wall · Voices',fallbackHint:'If your browser blocks sign-in or posting, use “Open separately”.',
      loading:'Connecting to the Global Guardian Wall…',frameTitle:'Global Guardian Wall',regionLabel:'Wall region',taiwan:'Taiwan',hongKong:'Hong Kong'
    },
    ja:{
      skip:'守護壁の内容へ移動',alliance:'児童保護行動連盟',officialBadge:'守護壁コミュニティ',title:'グローバル守護壁',
      officialHome:'公式サイト',wallHome:'守護壁ホーム',guest:'訪問者メッセージ',member:'会員投稿',guidelines:'コミュニティ規則',
      openSeparate:'別画面で開く',connected:'人の声が、ここで出会う',connectedHint:'公式サイトは事実を記録し、守護壁はメッセージ・記事・提言を残します',
      facts:'公式サイト・事実',voices:'守護壁・声',fallbackHint:'ログインや投稿が制限された場合は「別画面で開く」をご利用ください。',
      loading:'グローバル守護壁に接続しています…',frameTitle:'グローバル守護メッセージウォール',regionLabel:'地域',taiwan:'台湾',hongKong:'香港'
    }
  };

  const language=document.getElementById('portalLanguage');
  const external=document.querySelector('[data-open-wall]');
  const launchWall=document.querySelector('[data-launch-wall]');
  const officialHomeLinks=document.querySelectorAll('[data-official-home-link]');
  const curatedGrid=document.getElementById('curatedMessageGrid');
  if(!language||!external)return;

  const requested=new URLSearchParams(location.search);
  let locale=supported.includes(requested.get('lang'))?requested.get('lang'):'zh-Hant';
  let section=sections.includes(requested.get('section'))?requested.get('section'):'home';
  const mirrorHost=location.hostname==='cn.globalprotectionwall.com';
  let region=regions.includes(requested.get('region'))?requested.get('region'):(mirrorHost?'hk':'tw');


  const header=document.querySelector('.portal-header');
  if(header&&'ResizeObserver' in window){
    new ResizeObserver(()=>document.documentElement.style.setProperty('--wall-head',Math.ceil(header.getBoundingClientRect().height)+'px')).observe(header);
  }
  const sectionNames='sections full picked articles admin open info separate dismiss'.split(' ');
  const wallWords={
    'zh-Hant':['留言牆專區','原版留言牆','精選留言','文章留言','審核中心','在新分頁開啟原站','可在下方瀏覽原留言牆。若登入或投稿受瀏覽器限制，請在新分頁開啟原站。','獨立開啟','關閉'],
    'zh-Hans':['留言墙专区','原版留言墙','精选留言','文章留言','审核中心','在新标签页打开原站','可在下方浏览原留言墙。如果浏览器限制登录或投稿，请在新标签页打开原站。','独立打开','关闭'],
    en:['Wall sections','Original wall','Highlights','Article comments','Review','Open the original site','Browse the original wall below. If sign-in or posting is unavailable, open the original site in a new tab.','Open separately','Close'],
    ja:['メッセージボードのメニュー','元のボード','注目の声','記事別コメント','審査センター','元のサイトを開く','下で元のボードを閲覧できます。ログインや投稿ができない場合は、新しいタブで開いてください。','別画面で開く','閉じる']
  };
  const nativeWall=document.getElementById('wallOriginal');
  const review=document.getElementById('wallReview');
  const frameBox=document.getElementById('wallPanel');
  const reviewUrl=(withArticle=false)=>{
    const url=new URL('admin',mainlandWallBase);
    url.searchParams.set('region',region);
    const key=document.getElementById('avSelect')?.value;if(!withArticle)url.searchParams.set('article','official-global-protection-wall');
    if(withArticle&&/^official-[a-z0-9_-]{1,255}$/.test(key||''))url.searchParams.set('article',key);
    return url
  };
  function syncIntegrated(){
    const strings=Object.fromEntries(sectionNames.map((k,i)=>[k,wallWords[locale][i]]));
    document.querySelectorAll('[data-w]').forEach(el=>el.textContent=strings[el.dataset.w]);
    document.querySelectorAll('[data-w-label]').forEach(el=>el.setAttribute('aria-label',strings[el.dataset.wLabel]));
    document.querySelectorAll('[data-wall-review]').forEach(el=>el.href=reviewUrl(el.hasAttribute('data-context-article')).href);
    if(nativeWall){
      launchWall.href=wallUrl();
      document.querySelectorAll('[data-w="full"]').forEach(el=>el.textContent=copy[locale].guest);
      launchWall.textContent=copy[locale].openSeparate;
      document.querySelectorAll('[data-i18n="fallbackHint"]').forEach(el=>el.hidden=true);
    }
  }
  function showReview(link){
    const url=reviewUrl(link.hasAttribute('data-context-article'));
    document.getElementById('wallSeparate').href=url.href;
    url.pathname='/admin/reader/panel';
    const panel=document.createElement('iframe');
    panel.src=url.href;panel.title=wallWords[locale][4];panel.referrerPolicy='strict-origin';
    frameBox.replaceChildren(panel);
    review.showModal();
    document.documentElement.classList.add('review-active');
  }
  if(review&&frameBox&&typeof review.showModal==='function'){
    document.querySelectorAll('[data-wall-review]').forEach(link=>link.addEventListener('click',event=>{
      if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();showReview(link);
    }));
    document.getElementById('wallDismiss').addEventListener('click',()=>review.close());
    review.addEventListener('close',()=>{frameBox.replaceChildren();document.documentElement.classList.remove('review-active')});
    window.addEventListener('pagehide',()=>{if(review.open)review.close();frameBox.replaceChildren()});
  }
  const wallUrl=()=>{
    // Taiwan and Hong Kong share the primary application, while the selected
    // region controls the wall content and submission context.
    const local=section==='guest-message'||section==='home';
    const regionalBase=local?location.origin+location.pathname:wallBase;
    const path=section==='member-submit'?'submit/':section==='guidelines'?'guidelines/':'';
    const target=new URL(path,regionalBase);
    target.searchParams.set('region',region);
    if(locale!=='zh-Hant')target.searchParams.set('lang',locale);
    if(section==='bulletins')target.hash='bulletins';
    if(local){target.searchParams.set('section','guest-message');target.hash='wallLaunchPanel'}
    return target.toString();
  };

  const syncParentUrl=()=>{
    const params=new URLSearchParams();
    if(locale!=='zh-Hant')params.set('lang',locale);
    if(section!=='home')params.set('section',section);
    params.set('region',region);
    const key=new URLSearchParams(location.search).get('article');
    if(key&&/^official-[a-z0-9_-]{1,255}$/.test(key))params.set('article',key);
    const query=params.toString();
    history.replaceState({locale,section,region},'',`${location.pathname}${query?`?${query}`:''}${['#articleVoices','#curatedMessages','#wallLaunchPanel'].includes(location.hash)?location.hash:''}`);
  };

  const renderCopy=()=>{
    const t=copy[locale];
    document.documentElement.lang=locale;
    document.documentElement.dataset.wallRegion=region;
    document.title=`${t.title}｜${t.officialBadge} · ${t.alliance}`;
    document.querySelectorAll('[data-i18n]').forEach(node=>{
      const key=node.dataset.i18n;
      if(Object.prototype.hasOwnProperty.call(t,key))node.textContent=t[key];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(node=>{
      const key=node.dataset.i18nAria;
      if(Object.prototype.hasOwnProperty.call(t,key))node.setAttribute('aria-label',t[key]);
    });
    const officialHome=locale==='en'?'../en/':locale==='ja'?'../ja/':locale==='zh-Hans'?'../?lang=zh-Hans':'../';
    officialHomeLinks.forEach(link=>{link.href=officialHome;link.setAttribute('aria-label',t.officialHome);});
    language.value=locale;
    document.querySelectorAll('[data-wall-section]').forEach(button=>button.setAttribute('aria-current',String(button.dataset.wallSection===section)));
    document.querySelectorAll('[data-wall-region]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.wallRegion===region)));
  };

  const loadWall=()=>{
    const target=wallUrl();
    external.href=target;
    if(launchWall)launchWall.href=target;
    renderCopy();
    syncIntegrated();
    syncParentUrl();
  };

  const safeText=(value)=>String(value||'').replace(/\s+/g,' ').trim();
  const messageRows=(payload)=>Array.isArray(payload)?payload:Array.isArray(payload?.messages)?payload.messages:Array.isArray(payload?.items)?payload.items:[];
  const messageBody=(row)=>safeText(row.message||row.content||row.body||row.text||row.excerpt);
  const messageAuthor=(row)=>safeText(row.display_name||row.displayName||row.author_name||row.author?.display_name||row.nickname)||'守護留言者';
  const messageRegion=(row)=>safeText(row.region_label||row.region||row.country||row.location)||'守護留言牆';
  const renderCurated=(rows)=>{
    if(!curatedGrid)return;
    const selected=rows.filter(row=>row&&messageBody(row)&&!row.hidden&&!row.deleted&&!row.deletedAt&&row.approved!==false&&row.isPublic!==false&&(!row.status||['approved','published','visible','public'].includes(row.status))).slice(0,12);
    if(!selected.length){
      curatedGrid.innerHTML='<div class="curated-message-empty"><span>尚無公開精選留言</span><p>留言通過審核並同意公開後，會由留言牆資料直接呈現在這裡。</p><button type="button" data-empty-wall-action>成為第一個留下觀點的人</button></div>';
      curatedGrid.querySelector('[data-empty-wall-action]')?.addEventListener('click',()=>{section='guest-message';loadWall();if(section==='guest-message')document.getElementById('wallLaunchPanel').scrollIntoView();else window.location.assign(wallUrl());});
      return;
    }
    curatedGrid.innerHTML=selected.map((row,index)=>'<article class="curated-message-card"><span>0'+(index+1)+'</span><blockquote>「'+messageBody(row).replace(/[<>&]/g,char=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[char]))+'」</blockquote><footer><strong>'+messageAuthor(row).replace(/[<>&]/g,char=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[char]))+'</strong><small>'+messageRegion(row).replace(/[<>&]/g,char=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[char]))+'</small></footer></article>').join('');
  };
  const loadCurated=async()=>{
    if(!curatedGrid)return;
    const bases=[wallBase,mainlandWallBase];
    for(const base of bases){
      try{
        const response=await fetch(new URL('api/public/messages?limit=12',base),{credentials:'omit',headers:{Accept:'application/json'},signal:AbortSignal.timeout(9000)});
        if(!response.ok)continue;
        const rows=messageRows(await response.json());
        if(!rows.some(row=>messageBody(row)))continue;
        renderCurated(rows);
        return;
      }catch(_){ }
    }
    renderCurated([]);
  };

  document.querySelectorAll('[data-wall-section]').forEach(button=>button.addEventListener('click',()=>{
    section=button.dataset.wallSection;
    loadWall();
    if(section==='home'&&nativeWall){
      location.hash='wallLaunchPanel';
      document.getElementById('wallLaunchPanel').scrollIntoView({block:'start'});
    }else if(section==='guest-message')document.getElementById('wallLaunchPanel').scrollIntoView();else window.location.assign(wallUrl());
  }));
  document.querySelectorAll('[data-wall-region]').forEach(button=>button.addEventListener('click',()=>{
    region=button.dataset.wallRegion;syncParentUrl();location.reload();
  }));
  language.addEventListener('change',()=>{locale=language.value;syncParentUrl();location.reload();});
  window.addEventListener('popstate',()=>{
    const params=new URLSearchParams(location.search);
    locale=supported.includes(params.get('lang'))?params.get('lang'):'zh-Hant';
    section=sections.includes(params.get('section'))?params.get('section'):'home';
    region=regions.includes(params.get('region'))?params.get('region'):(mirrorHost?'hk':'tw');
    loadWall();
    loadCurated();
  });
  loadWall();
  loadCurated();
})();


