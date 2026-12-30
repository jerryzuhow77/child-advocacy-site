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
 const jump=top.cloneNode(false);jump.href='#cpVoices';jump.removeAttribute('data-hans-href');jump.classList.add('cpJump');jump.textContent=wall;top.parentNode.append(jump)
 }

 for(const a of all('#cpa-latest-cards > li > a')){
 const li=a.parentNode,cover=$('.cpa-latest-cover',a);
 if(cover&&!$('img',cover)&&$('#ny-focus img'))cover.append($('#ny-focus img').cloneNode());
 if($('.cpStar',li))continue;
 const b=button('☆',()=>toggle(item(a)));b.classList.add('cpStar');b.dataset.k=item(a).id;li.append(b)
 }
 const cards=all('#guardian-wall-gateway .voices article');
 if(!cards.length&&!$('#cpVoices')&&hero&&document.readyState==='complete'){
 const jump=$('.cpJump');if(jump)jump.href=base+'#curatedMessages'
 }
 if(cards.length&&!$('#cpVoices')){
 const section=tag('section','');section.id='cpVoices';if($('.cpJump'))$('.cpJump').href='#cpVoices';
 const grid=tag('div','cpGrid'),links=tag('div','cpLinks');
 section.append(tag('h2','',t('全球守護留言牆 · 精選留言','全球守护留言墙 · 精选留言','Guardian Wall · Selected messages','応援メッセージ・ピックアップ')),links,grid);
 links.append(link(t('我要留言','我要留言','Write','投稿'),'&section=guest-message'),link(t('依文章看留言','按文章看留言','By article','記事別'),'#articleVoices'),link(t('更多精選','更多精选','Read more','もっと読む'),'&section=home#curatedMessages'),opener());
 cards.slice(0,12).forEach((c,i)=>{const q=tag('blockquote','');q.append(tag('b','',$('small',c)?.innerText),$('p',c)?.textContent||'');q.hidden=i>=6;grid.append(q)});
 if(cards.length>6)section.append(button('+',e=>{all('blockquote',grid).forEach(q=>q.hidden=false);e.target.remove()}));
 if(hero)hero.after(section);else latest.before(section);
 const extra=button(t('展開更多留言','展开更多留言','Show more','さらに表示'),async()=>{
 extra.disabled=true;
 for(const host of ['https://cn.globalprotectionwall.com/','https://global-protection.jerryzuhow77.chatgpt.site/']){
 try{
 const res=await fetch(host+'api/public/messages?limit=12',{credentials:'omit',signal:AbortSignal.timeout(4000)});
 const data=await res.json(),rows=Array.isArray(data)?data:data.messages||data.items||[];
 for(const r of rows){
 if(!r||r.hidden||r.deleted||r.deletedAt||r.approved===false||r.isPublic===false||(r.status&&!['approved','published','visible','public'].includes(r.status)))continue;
 const msg=String(r.message||r.content||r.body||r.text||r.excerpt||'').trim();
 if(!msg||grid.innerText.includes(msg)||grid.children.length>=12)continue;
 const q=tag('blockquote','');q.append(tag('b','',r.display_name||r.displayName||r.nickname||'♡'),msg);grid.append(q)
 }
 if(grid.children.length>6)break
 }catch{}
 }
 extra.replaceWith(link(t('到留言牆閱讀','到留言墙阅读','Open wall','一覧へ'),'#curatedMessages'))
 });
 const more=tag('div','cpLinks');more.append(extra);section.append(more);
 if(window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches)window.gsap.from(grid.children,{y:10,duration:.45,stagger:.06});
 }
 const nav=$('.home-footer-mobile-bar');
 if(nav&&!nav.classList.contains('cpMobile')){
 const a=tag('a','',wall);a.href='#cpVoices';const b=tag('a','',shelf);b.href='#saved';b.onclick=e=>{e.preventDefault();open()};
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
 init();if(location.hash==="#saved")open();[450,1600,4000,9000].forEach(ms=>setTimeout(init,ms))
})();
