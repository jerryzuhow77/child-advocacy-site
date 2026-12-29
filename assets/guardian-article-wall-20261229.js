(() => {
  'use strict';
  const section = document.getElementById('articleVoices');
  if (!section) return;
  const $ = key => document.getElementById('av'+key);
  const labels = {
    'zh-Hant':['文章留言專區','選一篇文章，閱讀台灣與香港讀者已公開的留言。','搜尋文章','標題或日期','選擇文章','顯示設定','呈現方式','單則輪播','全部列出','自動換頁','關閉','淡入動畫','顯示設定只儲存在這個瀏覽器。','重新讀取','上一則','下一則','暫停','播放','前往原文留言','留言審核中心','正在讀取…','這篇文章還沒有公開留言。','暫時無法讀取，請稍後再試。','查無符合的文章。','訪客','目前載入','則公開留言','來源每次最多顯示 50 則，可能還有更多留言。','秒','瀏覽留言','請選擇文章','回覆'],
    'zh-Hans':['文章留言专区','选择一篇文章，阅读台湾与香港读者已公开的留言。','搜索文章','标题或日期','选择文章','显示设置','呈现方式','单条轮播','全部列出','自动翻页','关闭','淡入动画','显示设置只保存在此浏览器中。','重新读取','上一条','下一条','暂停','播放','前往原文留言','留言审核中心','正在读取…','这篇文章还没有公开留言。','暂时无法读取，请稍后再试。','没有匹配的文章。','访客','目前载入','条公开留言','来源每次最多显示 50 条，可能还有更多留言。','秒','浏览留言','请选择文章','回复'],
    'en':['Article comments','Choose an article to read published comments from both sites.','Search articles','Title or date','Choose an article','Display settings','View','Carousel','List','Auto advance','Off','Fade in','Settings are saved in this browser only.','Retry','Previous','Next','Pause','Play','Comment on the article','Moderation center','Loading…','No public comments yet.','Could not load comments. Please try again.','No articles match.','Guest','Showing','public comments','Only the first 50 comments may be available.','sec','Browse comments','Choose an article','Reply'],
    'ja':['記事別コメント','記事を選ぶと台湾・香港の公開コメントが読めます。','記事を検索','タイトルまたは日付','記事を選択','表示設定','表示方法','スライド','一覧','自動切替','オフ','フェードイン','設定はこのブラウザにのみ保存されます。','再読み込み','前へ','次へ','一時停止','再生','元の記事にコメントする','審査センター','読み込み中…','公開コメントはまだありません。','読み込めません。時間をおいてもう一度お試しください。','該当する記事はありません。','ゲスト','表示中','件の公開コメント','一度に取得できるのは最大50件です。','秒','コメントを読む','記事を選んでください','返信']
  };
  const fields='heading intro search placeholder choose settings view slide list speed off motion local retry prev next pause play open admin loading empty fail none guest showing total limit seconds navigate chooseOne reply'.split(' ');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const prefKey='gpw:public-article-display:v1';
  const tw='https://jerryzuhow77.github.io',hk='https://cn.globalprotectionwall.com';
  const prefix='/child-advocacy-site/';
  const endpoint=location.origin===hk ? prefix+'api/public/view-count' : 'https://global-protection.jerryzuhow77.chatgpt.site/api/public/view-count';
  const requestedKey=new URLSearchParams(location.search).get('article');
  let prefs={};
  try {prefs=JSON.parse(localStorage.getItem(prefKey)||'{}')||{}} catch {}
  $('View').value=prefs.view==='list'?'list':'slide';
  $('Speed').value=['0','6','10','16'].includes(prefs.speed)?prefs.speed:'10';
  $('Motion').checked=prefs.motion!==false&&!reduced.matches;
  let data={},words={},region,locale,current='',request,rows=[],index=0,timer,visible=true,paused=!!(reduced.matches||prefs.paused),partial=false;
  let state='loading',order=[];
  function storePrefs(){
    try{localStorage.setItem(prefKey,JSON.stringify({view:$('View').value,speed:$('Speed').value,motion:$('Motion').checked,paused,article:current}))}catch{}
  }
  const date=k=>k.match(/20\d{6}/)?.[0]||'';
  function setLanguage(){
    locale=Object.hasOwn(labels,document.documentElement.lang)?document.documentElement.lang:'zh-Hant';
    region=document.documentElement.dataset.wallRegion==='hk'?'hk':'tw';
    fields.forEach((k,i)=>{words[k]=labels[locale][i]});
    document.querySelectorAll('[data-av]').forEach(el=>{el.textContent=words[el.dataset.av]});
    $('Search').placeholder=words.placeholder;
    $('Nav').setAttribute('aria-label',words.navigate);
    $('Login').href=hk+'/admin?region='+region;
    for(const o of $('Speed').options)if(o.value!=='0')o.textContent=o.value+' '+words.seconds;
    if(order.length)options(current);
    show();
  }
  function options(want){
    const q=$('Search').value.trim().toLowerCase();
    const keys=order.filter(k=>!q||(data[k].title+' '+date(k)+' '+k).toLowerCase().includes(q));
    const sel=$('Select');sel.replaceChildren();
    if(!keys.length){sel.add(new Option(words.none,''));sel.disabled=true;return ''}
    sel.disabled=false;
    for(const key of keys){
      const y=date(key);
      sel.add(new Option((y?y.slice(0,4)+'/'+y.slice(4,6)+'/'+y.slice(6)+'　':'')+data[key].title,key))
    }
    sel.value=keys.includes(want)?want:keys[0];
    return sel.value;
  }
  function original(){
    const entry=data[current];
    $('Title').hidden=$('Open').hidden=!entry;
    if(!entry){$('Title').textContent='';return}
    const path=entry[locale]||(locale==='zh-Hans'?entry.hk:entry.tw);
    const url=(region==='hk'?hk:tw)+prefix+path;
    const reviewUrl=new URL(hk+'/admin');
    reviewUrl.searchParams.set('region',region);
    reviewUrl.searchParams.set('article',current);
    $('Login').href=reviewUrl.href;
    $('Title').textContent=entry.title;
    $('Title').href=url;$('Open').href=url+'#articleCommentsTitle'
  }
  function visibleRow(x){
    return x&&typeof x.content==='string'&&x.content.trim()&&(!x.status||['approved','published','public','visible'].includes(x.status))
      &&!x.hidden&&!x.hiddenAt&&!x.deleted&&!x.deletedAt&&x.isPublic!==false&&x.approved!==false
      &&!(x.nickname==='官網功能測試'&&x.content==='功能測試，請勿公開');
  }
  function card(row){
    const el=document.createElement('article'),body=document.createElement('blockquote'),by=document.createElement('div');
    body.textContent=row.content;
    const author=document.createElement('strong');author.textContent=(row.reply?words.reply+' · ':'')+(row.nickname||words.guest);
    by.className='av-by';by.append(author);
    if(row.createdAt&&Number.isFinite(Date.parse(row.createdAt))){
      const time=document.createElement('time');
      time.dateTime=new Date(row.createdAt).toISOString();
      time.textContent=new Date(row.createdAt).toLocaleString(locale,{timeZone:'Asia/Taipei',dateStyle:'medium',timeStyle:'short'});by.append(time)
    }
    el.append(body,by);return el;
  }
  function schedule(){
    clearTimeout(timer);
    if(document.getElementById('wallReview')?.open||!visible||document.hidden||paused||$('View').value!=='slide'||rows.length<2||!Number($('Speed').value))return;
    timer=setTimeout(()=>{index=(index+1)%rows.length;show(true)},Number($('Speed').value)*1000);
  }
  function show(animate=false){
    original();
    const list=$('View').value==='list',n=rows.length,box=$('Cards');
    box.dataset.view=list?'list':'slide';
    $('Nav').hidden=list||n<2;$('Play').hidden=$('Speed').value==='0';
    $('Play').textContent=paused?words.play:words.pause;
    $('Speed').disabled=list;$('Motion').disabled=list||reduced.matches;
    $('Number').textContent=n?(index+1)+' / '+n:'';
    $('Total').textContent=n?words.showing+' '+n+' '+words.total:'';
    $('Status').hidden=!state;$('Status').textContent=words[state]||'';
    $('Retry').hidden=state!=='fail';$('Notice').hidden=!partial;$('Notice').textContent=partial?words.limit:'';
    box.replaceChildren();
    if(n){
      if(list)box.append(...rows.map(card));
      else {
        box.append(card(rows[index]));
        if(animate&&$('Motion').checked&&!reduced.matches){
          if(window.gsap)window.gsap.fromTo(box.firstChild,{opacity:0,y:10},{opacity:1,y:0,duration:.55,ease:'power2.out'});
          else box.firstChild.animate?.([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:500})
        }
      }
    }
    schedule()
  }
  async function choose(k){
    request?.abort();
    const ctrl=request=new AbortController();
    index=0;rows=[];partial=false;current=Object.hasOwn(data,k)?k:'';
    if(current&&location.href){
      const url=new URL(location.href);
      if(url.hash==='#articleVoices'||url.searchParams.has('article')){
        url.searchParams.set('article',current);
        history.replaceState(history.state,'',url.href)
      }
    }
    state=current?'loading':'none';show();
    if(!current)return;
    const deadline=setTimeout(()=>ctrl.abort(),18000);
    try{
      const r=await fetch(endpoint,{method:'POST',signal:ctrl.signal,credentials:'omit',cache:'no-store',redirect:'error',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'read',channel:'official-article',articleKey:k,clientId:crypto.randomUUID()})});
      if(!r.ok)throw Error();
      const result=await r.json();
      if(ctrl!==request)return;
      if(!Array.isArray(result.comments)||result.error||result.ok===false)throw Error();
      for(const c of result.comments.filter(visibleRow)){
        rows.push(c);
        if(Array.isArray(c.replies))for(const reply of c.replies.filter(visibleRow))rows.push({...reply,reply:true})
      }
      partial=result.comments.length>=50||result.commentCount>result.comments.length||!!result.hasMore;
      state=rows.length?'':'empty';storePrefs()
    }catch{if(ctrl===request)state='fail'}
    finally{clearTimeout(deadline);if(ctrl===request)show(true)}
  }

  function sort(){
    order=Object.keys(data).sort((a,b)=>date(b).localeCompare(date(a))||data[a].title.localeCompare(data[b].title,'zh-TW'));
  }
  // New pages are discoverable without a release of the portal.
  async function refreshCatalog(){
    try{
      const r=await fetch(prefix+'sitemap.xml',{credentials:'omit',signal:AbortSignal.timeout(9000)});
      if(!r.ok)return;
      const xml=await r.text(),fresh={};
      for(const m of xml.matchAll(/<loc>https:\/\/(?:cn\.globalprotectionwall\.com|jerryzuhow77\.github\.io)\/child-advocacy-site\/([a-zA-Z0-9_/-]+\/)<\/loc>/g)){
        const p=m[1],parts=p.split('/').filter(x=>x&&!/^(en|ja|zh-Hans|zh-Hant)$/i.test(x));
        if(parts.length<2||!['news','cases','activity-records','historical-cases','hearing-records','features','court-comics'].includes(parts[0])||parts.join('/')==='activity-records/albums')continue;
        const k='official-'+parts.join('-').toLowerCase().replace(/-+/g,'-');
        if(data[k])continue;
        const item=fresh[k]||(fresh[k]={title:parts.at(-1),tw:p,hk:p});
        if(parts.join('/')+'/'===p)item.tw=p;
        if(p.includes('zh-Hans/'))item.hk=p;
        for(const lang of ['en','ja'])if(p.startsWith(lang+'/')||p.includes('/'+lang+'/'))item[lang]=p
      }
      if(!Object.keys(fresh).length)return;
      const recent=Object.keys(fresh).sort((a,b)=>date(b).localeCompare(date(a))).slice(0,16);
      await Promise.all(recent.map(async k=>{
        try{
          const r=await fetch(prefix+fresh[k].tw,{credentials:'omit',signal:AbortSignal.timeout(6000)});
          if(!r.ok)return;
          const title=(await r.text()).match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
          if(title)fresh[k].title=title.trim().replace(/\s+/g,' ').slice(0,140)
        }catch{}
      }));
      Object.assign(data,fresh);sort();options(current)
    }catch{}
  }
  async function init(){
    state='loading';show();
    try{
      const r=await fetch(prefix+'assets/guardian-article-catalog-20261229.json',{credentials:'omit',signal:AbortSignal.timeout(12000)});
      if(!r.ok)throw Error();
      data=await r.json();sort();if(!order.length)throw Error();
      $('Search').disabled=false;
      if(requestedKey&&!Object.hasOwn(data,requestedKey))await refreshCatalog();
      if(requestedKey&&!Object.hasOwn(data,requestedKey)){
        options('');$('Select').selectedIndex=-1;state='none';show();return
      }
      choose(options(requestedKey||prefs.article||'official-news-kaikai-mother-20261215'));
      if(!requestedKey)refreshCatalog()
    }catch{state='fail';show()}
  }
  $('Settings').onclick=()=>{
    $('Prefs').hidden=!$('Prefs').hidden;
    $('Settings').setAttribute('aria-expanded',String(!$('Prefs').hidden))
  };
  $('Retry').onclick=()=>current?choose(current):init();
  for(const id of ['View','Motion','Speed'])$(id).onchange=()=>{
    if(id==='Speed')paused=$('Speed').value==='0';
    storePrefs();show(true)
  };
  $('Play').onclick=()=>{paused=!paused;storePrefs();show()};
  for(const id of ['Prev','Next'])$(id).onclick=()=>{
    if(!rows.length)return;
    index=(index+(id==='Prev'?-1:1)+rows.length)%rows.length;
    paused=true;show(true)
  };
  let delay;
  $('Search').oninput=()=>{
    clearTimeout(delay);
    const wanted=options(current);
    if(wanted===current&&wanted)return;
    request?.abort();request=null;rows=[];partial=false;current='';state=wanted?'loading':'none';show();
    if(wanted)delay=setTimeout(()=>choose(wanted),420)
  };
  $('Select').onchange=()=>{clearTimeout(delay);choose($('Select').value)};
  $('Search').onkeydown=e=>{if(e.key==='Enter'&&$('Select').value){clearTimeout(delay);choose($('Select').value)}};
  reduced.addEventListener?.('change',()=>{if(reduced.matches){paused=true;$('Motion').checked=false}show()});
  document.getElementById('wallReview')?.addEventListener('close',schedule);
  document.addEventListener('visibilitychange',schedule);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(section);
  new MutationObserver(setLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-wall-region']});
  setLanguage();init()
})();
