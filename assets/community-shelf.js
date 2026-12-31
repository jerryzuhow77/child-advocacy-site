(() => {
 if(window.cpaShelfReady)return;
 window.cpaShelfReady=true;
 const root='/child-advocacy-site/', $=(q,p=document)=>p.querySelector(q), all=(q,p=document)=>[...p.querySelectorAll(q)];
 const lang=document.documentElement.lang,idx=Math.max(0,['zh-Hant','zh-Hans','en','ja'].indexOf(lang)),t=(...a)=>a[idx];
 const shelf=t('我的收藏','我的收藏','Saved','保存一覧'),wall=t('留言牆','留言墙','Messages','メッセージ'),save=t('收藏','收藏','Save','保存'),remove=t('取消收藏','取消收藏','Remove','解除');
 const key='cpa_article_bookmarks_v1',historyKey='cpa_recent_v1',meta='cpa_shelf_meta_v1';
 function read(k,d=[]){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}
 function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
 function item(a){
 const u=new URL(a?.href||location.href,location.href),path=u.pathname.replace(root,'').replace(/index\.html$/,'').split('/').filter(x=>x&&!/^(en|ja|zh-Hans|zh-Hant)$/i.test(x)).join('/');
 return {id:'official-'+path.toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/-+/g,'-'),url:u.pathname,title:a?.title||a?.innerText||$('h1')?.innerText||document.title,img:a?$('img',a)?.src:$('meta[property="og:image"]')?.content,date:$('time',a||document)?.dateTime?.slice(0,10)||''}
 }
 function tag(n,c,v){let x=document.createElement(n);x.className=c;if(v)x.textContent=v;return x}
 const button=(label,fn)=>{const b=tag('button','cpBtn',label);b.type='button';b.onclick=fn;return b};
 function remember(x){let m=read(meta,{});m[x.id]=x;write(meta,m)}
 const dialog=tag('dialog','cpShelf');dialog.id='saved';dialog.setAttribute('aria-label',shelf);document.body.append(dialog);
 let catalog={},recent=false,filter='';
 function refresh(){
 const ids=read(key);
 for(const b of all('.cpOpen'))b.textContent='★ '+shelf+' ('+ids.length+')';
 for(const b of all('.cpStar,.cpa-article-engagement .is-bookmark')){
 const on=ids.includes(b.dataset.k||item().id);
 b.setAttribute('aria-pressed',String(on));b.title=on?remove:save;
 if(b.classList.contains('cpStar')){b.textContent=on?'★':'☆';b.setAttribute('aria-label',b.title+' '+b.parentElement.querySelector('a').title)}
 else {b.classList.toggle('is-active',on);if($('span',b))$('span',b).textContent=on?'★':'☆';if($('b',b))$('b',b).textContent=on?t('已收藏','已收藏','Saved','保存済み'):save}
 }
 }
 function toggle(x){
 const ids=new Set(read(key));if(ids.has(x.id))ids.delete(x.id);else{ids.add(x.id);remember(x)}
 if(!write(key,[...ids]))alert(t('無法儲存','无法保存','Storage unavailable','保存できません'));
 refresh();if(dialog.open)draw()
 }
 function draw(){
 const head=tag('div','cpRow');head.append(button(shelf,()=>{recent=false;draw()}),button(t('最近閱讀','最近阅读','Recent','履歴'),()=>{recent=true;draw()}),button('✕',()=>dialog.close()));
 const sel=tag('select','cpBtn');[t('全部','全部','All','すべて'),t('庭審','庭审','Hearings','公判'),t('新聞','新闻','News','ニュース'),t('專題','专题','Features','特集'),t('其他','其他','Other','その他')].forEach((v,i)=>sel.add(new Option(v,String(i))));
 sel.value=filter||'0';sel.onchange=()=>{filter=sel.value;draw()};
 dialog.replaceChildren(head,tag('h2','',recent?head.children[1].textContent:shelf),sel);
 let n=0;
 for(const id of recent?read(historyKey):read(key).reverse()){
 const c=catalog[id],x=read(meta,{})[id]||{id,title:c?.title||id,url:c&&root+(c[['tw','hk','en','ja'][idx]]||c.tw)};
 if(+filter&&+filter!==(/hearing|court|trial/.test(id)?1:/^official-news/.test(id)?2:/feature|research/.test(id)?3:4))continue;
 const row=tag('div','cpRow'),a=tag('a','',x.title+' '+(x.date||''));
 if(x.url?.startsWith(root))a.href=x.url;
 if(x.img&&/^https:\/\/(jerryzuhow77.github.io|cn.globalprotectionwall.com)\//.test(x.img)){const img=tag('img','');img.src=x.img;img.alt='';img.onerror=()=>img.remove();row.append(img)}
 row.append(a,button(read(key).includes(id)?remove:save,()=>toggle(x)));dialog.append(row);n++
 }
 if(!n)dialog.append(tag('p','',t('尚無項目','暂无项目','No entries','項目はありません')))
 }
 async function open(){recent=false;filter='';draw();dialog.showModal();if(!Object.keys(catalog).length)try{catalog=await(await fetch(root+'assets/guardian-article-catalog-20261229.json')).json();draw()}catch{}}
 function opener(){const b=button(shelf,open);b.classList.add('cpOpen');return b}
 const style=tag('style','',`
 .cpBtn,.cpShelf .cpBtn{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:6px 12px;border:1px solid #bda679;border-radius:22px;background:#fffaf0;color:#184f45;font:600 14px/1.4 system-ui;cursor:pointer;white-space:nowrap}
 .cpShelf{margin:auto;padding:20px;width:min(590px,94vw);max-height:82dvh;box-sizing:border-box;background:#fffaf2;color:#25453e;border:0;border-radius:16px;overflow:auto}.cpShelf::backdrop{background:#08252299}.cpRow,.cpLinks{display:flex;align-items:center;gap:8px;padding:12px 0;flex-wrap:wrap}.cpRow{border-bottom:1px solid #e5dbc9}.cpRow a{flex:1;color:#22554e;min-width:95px;overflow-wrap:anywhere}.cpRow img{width:60px;height:46px;object-fit:cover;border-radius:6px}.cpRow :last-child{margin-left:auto}
 #cpVoices{margin:24px auto;padding:clamp(14px,2vw,28px);background:#f8f3e8;border-block:1px solid #d9c6a4;color:#194d44;box-sizing:border-box;max-width:100%}#cpVoices h2{font-size:clamp(21px,2vw,29px);margin:0}#cpVoices .cpGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}#cpVoices blockquote{margin:0;padding:18px;background:#fffdf8;border-radius:12px;border:1px solid #e3dac8;font:16px/1.75 system-ui;color:#505856;overflow-wrap:anywhere}#cpVoices b{display:block;color:#915833;font-size:14px}.cpLinks a.cpBtn{background:#165248;color:white;text-decoration:none}.cpLinks{justify-content:center}
 #spring27 #main-content #cpa-latest-cards>li{position:relative!important;min-width:0}
 #spring27 #main-content #cpa-latest-cards>li>a:has(.cpa-latest-cover){display:flex!important;flex-direction:column!important;align-items:stretch!important;height:100%!important;padding:10px!important;gap:10px!important;box-sizing:border-box!important}
 #spring27 #main-content #cpa-latest-cards>li>a .cpa-latest-cover:first-child{display:block!important;position:relative!important;aspect-ratio:16/9!important;width:100%!important;height:auto!important;overflow:hidden!important;border-radius:9px!important}
 #spring27 #main-content #cpa-latest-cards>li>a .cpa-latest-cover img{display:block!important;position:absolute!important;inset:0;width:100%!important;height:100%!important;object-fit:cover!important;opacity:1!important}
 #spring27 #main-content #cpa-latest-cards>li>button.cpStar{display:inline-flex!important;visibility:visible!important;opacity:1!important;position:absolute!important;right:13px;top:13px;z-index:5;width:40px;height:40px;padding:0;font-size:23px;background:#fffdf6f5;color:#80571c}
 #spring27 #main-content #cpa-latest-cards>li>a:after{display:none!important}
 .cpDock{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:14px 0}
 @media(max-width:760px){#cpVoices .cpGrid{grid-template-columns:1fr}#spring27 #main-content #cpa-latest-cards>li>a:has(.cpa-latest-cover){display:grid!important;grid-template-columns:28% 1fr!important;align-items:center!important;padding-right:50px!important}#spring27 #main-content #cpa-latest-cards>li>button.cpStar{right:5px;top:calc(50% - 20px)}#spring27 .home-footer-mobile-bar.cpMobile{grid-template-columns:repeat(5,1fr)!important}#spring27 .cpMobile a{min-width:0!important;font-size:12px!important;padding:3px!important}}
 `);document.head.append(style);
 const base=root+'global-protection-wall/?region='+(location.hostname.startsWith('cn.')?'hk':'tw')+'&lang='+encodeURIComponent(lang);
 function link(label,suffix){const a=tag('a','cpBtn',label);a.href=base+suffix;return a}
 let tracked=false;
 function init(){
 const bar=$('.cpa-article-engagement'),latest=$('#home-latest-25-20261118'),hero=$('#ny-focus');
 if(bar&&!$('.cpOpen')){
 const dock=tag('div','cpDock');dock.append(opener());bar.after(dock);
 if(!tracked){const x=item();remember(x);write(historyKey,[x.id,...read(historyKey).filter(k=>k!==x.id)].slice(0,25));tracked=true}
 }
 if(latest){
 const top=$('#ny-hero a');
 if(top&&!$('.cpJump')){
 const jump=top.cloneNode(false);jump.href=$('#cpVoices')?'#cpVoices':base+'&section=home#curatedMessages';jump.removeAttribute('data-hans-href');jump.classList.add('cpJump');jump.textContent=wall;top.parentNode.append(jump)
 }

 for(const a of all('#cpa-latest-cards > li > a')){
 const li=a.parentNode,cover=$('.cpa-latest-cover',a);
 if(cover&&!$('img',cover)&&$('#ny-focus img'))cover.append($('#ny-focus img').cloneNode());
 if($('.cpStar',li))continue;
 const b=button('☆',()=>toggle(item(a)));b.classList.add('cpStar');b.dataset.k=item(a).id;li.append(b)
 }
 const cards=all('#guardian-wall-gateway .voices article');
 if(!$('#cpVoices')){
 const section=tag('section','');section.id='cpVoices';for(const jump of all('.cpJump,.cpWallJump'))jump.href='#cpVoices';
 const grid=tag('div','cpGrid'),links=tag('div','cpLinks');
 section.append(tag('h2','',t('全球守護留言牆 · 精選留言','全球守护留言墙 · 精选留言','Guardian Wall · Selected messages','応援メッセージ・ピックアップ')),links,grid);
 links.append(link(t('我要留言','我要留言','Write','投稿'),'&section=guest-message'),link(t('依文章看留言','按文章看留言','By article','記事別'),'#articleVoices'),link(t('更多精選','更多精选','Read more','もっと読む'),'&section=home#curatedMessages'),opener());
 if(hero)hero.after(section);else latest.before(section);
 const style=tag('style','',`
 #main-content>#cpVoices{order:-95!important;grid-column:1/-1!important;min-width:0;width:100%;margin:12px 0 20px;scroll-margin-top:100px;border-radius:18px;border:1px solid #d9c6a4}
 #main-content>#cpVoices .cpControls button[hidden]{display:none!important}
 #cpVoices .cpGrid{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:thin;scrollbar-color:#809e91 transparent;padding:3px 0 10px;align-items:stretch}
 #cpVoices .cpGrid blockquote{box-sizing:border-box;flex:0 0 calc((100% - 24px)/3);min-width:0;scroll-snap-align:start;white-space:pre-line}
 #cpVoices .cpGrid:not(.expanded) blockquote{max-height:18rem;overflow:auto}
 #cpVoices .cpGrid.expanded{display:grid;overflow:visible}
 #cpVoices .cpControls{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:10px}
 #cpVoices .cpControls button{min-width:44px;min-height:44px;padding:6px 13px;border:1px solid #58786c;border-radius:24px;background:#fffdf8;color:#16463e;font:600 15px system-ui}
 #cpVoices .cpControls button:first-child{background:#174f45;color:white}
 #cpVoices .cpControls span{font:600 15px system-ui;font-variant-numeric:tabular-nums}
 @media(max-width:760px){#cpVoices .cpGrid blockquote{flex-basis:100%}}
 `);section.append(style);
 grid.dataset.live='true';const seen=new Set(),norm=v=>String(v||'').replace(/\s+/g,'').normalize('NFKC');
 function add(author,msg){
 msg=String(msg||'').trim();
 if(!msg||seen.size>=20||seen.has(norm(msg)))return;
 seen.add(norm(msg));const q=tag('blockquote','');q.tabIndex=0;
 q.append(tag('b','',author||'♡'),msg);grid.append(q)
 }
 function addSelections(){ for(const [author,excerpt] of [["豆子","希望更多人关注儿童成长环境，关注剀剀小朋友。"],["守护","守护儿童健康成长"],["一位心碎的母亲","…剀剀用生命为大家敲响警钟\n完善儿童保护法迫在眉睫…"],["一盏小灯","你已经不在，但是我们会帮你发声，这一路有的云爸爸妈妈可能坚持不住，但是你无需担心，对你的爱是会传递的，一棒接着一棒…"],["一束光","台灣寄養制度亟需改革，因為現行制度常忽略兒童的心理支持與長期安置規劃。…"],["justice for KK","剴剴不是沒有人愛的小孩\n剴剴是需要被保護的小孩\n剴剴是勇敢揭開黑暗的小孩…"],["孔","保护未成年，是每个人类的责任！抵制虐童！严惩虐童！…"],["一顆小太陽","我第一次知道剴剴案，是在2024年3月。當時只是從新聞得知有孩子遭受不當對待，雖然震驚，卻沒有深入了解。…"],["Jerry Chang","孩子不一定能清楚說出自己遭遇了什麼，但他們的沉默、退縮、害怕與反常，往往都在傳遞訊息。…"]])add(author,'「'+excerpt+'」'); }
 cards.forEach(c=>add($('small',c)?.innerText,$('p',c)?.textContent));
 addSelections();
 const bar=tag('div','cpControls'),count=tag('span',''),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=reduce.matches,expanded=false,hover=false,visible=true,timer;
 const play=button('',()=>{paused=!paused;draw();schedule()}),back=button('←',()=>move(-1)),next=button('→',()=>move(1)),expand=button('',()=>{expanded=!expanded;grid.classList.toggle('expanded',expanded);draw();schedule()});
 back.setAttribute('aria-label',t('上一則','上一条','Previous','前へ'));next.setAttribute('aria-label',t('下一則','下一条','Next','次へ'));
 grid.tabIndex=0;bar.append(play,back,count,next,expand);section.append(bar);
 const step=()=>grid.children[0]?.getBoundingClientRect().width+12||1;
 function draw(){
 const i=Math.round(grid.scrollLeft/step()),n=seen.size,k=Math.max(1,Math.round((grid.clientWidth+12)/step()));
 count.textContent=expanded?String(n):(i+1)+(k>1?'–'+Math.min(n,i+k):'')+' / '+n;
 play.textContent=paused?t('▶ 播放','▶ 播放','▶ Play','▶ 再生'):t('Ⅱ 暫停','Ⅱ 暂停','Ⅱ Pause','Ⅱ 一時停止');
 expand.textContent=expanded?t('收合','收起','Collapse','閉じる'):t('全部展開','全部展开','Show all','すべて表示');
 expand.setAttribute('aria-expanded',String(expanded));
 for(const b of [play,back,next])b.hidden=expanded||n<=k
 }
 function move(dir){
 const end=grid.scrollWidth-grid.clientWidth,x=grid.scrollLeft;
 grid.scrollTo({left:dir>0&&x>=end-2?0:dir<0&&x<2?end:x+dir*step(),behavior:reduce.matches||dir>0&&x>=end-2?'instant':'smooth'});schedule()
 }
 function schedule(){
 clearTimeout(timer);
 if(!paused&&!expanded&&!hover&&visible&&!document.hidden)timer=setTimeout(()=>move(1),1000)
 }
 grid.onscroll=draw;
 grid.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;schedule()}};
 grid.onpointerleave=()=>{hover=false;schedule()};
 grid.onfocusin=grid.onpointerdown=()=>{paused=true;draw();schedule()};
 document.addEventListener('visibilitychange',schedule);addEventListener('resize',draw);
 if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(grid);
 draw();schedule();
 if(location.hash==="#cpVoices")section.scrollIntoView({block:"center"});
 function syncVoices(){
 const source=$('#guardian-wall-gateway .voices');
 if(!source||source.dataset.live!=='true')return;
 const publicCards=all('article',source);
 if(!publicCards.length)return;
 grid.replaceChildren();seen.clear();
 for(const c of publicCards)add($('small',c)?.textContent,$('p',c)?.textContent);
 addSelections();
 draw();schedule()
 }
 document.addEventListener('cp-public-voices',syncVoices);
 syncVoices();

 }
 const nav=$('.home-footer-mobile-bar');
 if(nav&&!nav.classList.contains('cpMobile')){
 const a=tag('a','cpWallJump',wall);a.href=$('#cpVoices')?'#cpVoices':base+'&section=home#curatedMessages';const b=tag('a','',shelf);b.href='#saved';b.onclick=e=>{e.preventDefault();open()};
 nav.replaceChildren(nav.firstElementChild,nav.children[1],a,b,nav.lastElementChild);nav.classList.add('cpMobile')
 }
 for(const a of all('a[href*="global-protection.jerryzuhow77.chatgpt.site/"][href*="guest-message"]'))a.href=base+'&section=guest-message';
 }
 refresh()
 }
 document.addEventListener('click',e=>{if(e.target.closest('.is-bookmark')){remember(item());setTimeout(refresh,0)}});
 addEventListener('storage',refresh);
 const list=$('#cpa-latest-cards');
 if(list)new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeName==='LI'||n.nodeName==='A')))requestAnimationFrame(init)}).observe(list,{childList:true,subtree:true});
 // The home feed can arrive after all scheduled initialisation attempts.
 if($('#home-latest-25-20261118')&&!$('#guardian-wall-gateway .voices article')){
   const waitForVoices=new MutationObserver(()=>{
     if(!$('#guardian-wall-gateway .voices article'))return;
     waitForVoices.disconnect();init();
   });
   waitForVoices.observe(document.body,{childList:true,subtree:true});
   setTimeout(()=>waitForVoices.disconnect(),45000);
 }
 document.addEventListener('cp-public-voices',()=>{if(!$('#cpVoices'))init()});
 init();if(location.hash==="#saved")open();[450,1600,4000,9000].forEach(ms=>setTimeout(init,ms))
})();
