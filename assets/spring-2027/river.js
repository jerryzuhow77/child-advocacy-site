/* Spring river · controls progressively enhance the existing illustration and links. */
(() => {
'use strict';
function start(){
 const $=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const hero=$('#ny-hero'), pan=$('.ny-pan'), motion=$('#ny-motion'), gs=window.gsap;
 if(!hero||!pan||$('.rv-tools'))return;
 const lang=document.documentElement.lang, t=(tw,cn,en,ja)=>({'zh-Hans':cn,en,ja}[lang]||tw);
 const base='/child-advocacy-site/', mq=matchMedia('(prefers-reduced-motion: reduce)');
 const create=(type,cls,txt)=>{const n=document.createElement(type);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
 const button=(label,cls,action)=>{
   const n=create('button',cls,label);n.type='button';n.addEventListener('click',action);return n;
 };
 const link=(title,url)=>{const a=create('a','rv-btn',title);a.href=url;return a};
 const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const put=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
 const json=(k,d)=>{try{return JSON.parse(get(k))||d}catch{return d}};
 const plain=e=>!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&!e.button;
 let busy=false;
 const still=()=>mq.matches||motion?.dataset.paused==='true'||document.hidden;
 const fx=new Set();
 function play(el,frames,ms=420,delay=0){
   if(!el?.animate||still()||(busy&&!el.closest('dialog')))return;
   const a=el.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.22,.68,.24,1)',fill:'backwards'});
   fx.add(a);a.oncancel=a.onfinish=()=>fx.delete(a);return a;
 }
 const dialog=create('dialog','rv-modal'), panel=create('div','rv-inner');
 dialog.setAttribute('aria-labelledby','rv-title');
 const dismiss=button('×','rv-x',()=>dialog.close());
 dismiss.setAttribute('aria-label',t('關閉','关闭','Close','閉じる'));
 dialog.append(dismiss,panel);document.body.append(dialog);
 dialog.addEventListener('click',e=>{if(e.target===dialog&&!dismiss.disabled)dialog.close()});
 dialog.addEventListener('cancel',e=>{if(dismiss.disabled)e.preventDefault()});
 dialog.addEventListener('close',()=>{panel.replaceChildren();document.documentElement.classList.remove('rv-lock')});
 function open(title,...nodes){
   const h=create('h2','',title);h.id='rv-title';panel.replaceChildren(h,...nodes);
   if(!dialog.open)dialog.showModal();
   document.documentElement.classList.add('rv-lock');
   dialog.scrollTop=0;dismiss.focus({preventScroll:true});
   play(panel,[{opacity:.55,translate:'0 9px'},{opacity:1,translate:'0 0'}],300);
 }
 const tools=create('div','rv-tools'), note=create('div','rv-note');
 note.setAttribute('role','status');hero.append(note);
 $('.ny-copy',hero).append(tools);
 let timer;
 function hint(text){
   note.textContent=text;note.hidden=false;
   clearTimeout(timer);timer=setTimeout(()=>{note.hidden=true},4000);
   play(note,[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}]);
 }
 // Only the sky behind the cut paper changes. The text stays on its own reading surface.
 const sky=create('div','rv-sky');sky.ariaHidden='true';$('.ny-scene',pan).before(sky);
 const scene=create('select','rv-light');
 const phases=['auto','morning','day','dusk','night'];
 const names=[t('隨時間','随时间','Auto','自動'),t('晨霧','晨雾','Dawn','朝霧'),t('晴晝','晴昼','Day','昼'),t('夕照','夕照','Dusk','夕暮れ'),t('月夜','月夜','Night','月夜')];
 const skyIcon=create('span','rv-sun');skyIcon.ariaHidden='true';
 scene.setAttribute('aria-label',t('切換景色','切换景色','Change light','景色を変更'));
 phases.forEach((v,i)=>scene.add(new Option(names[i],v)));
 scene.value=phases.includes(get('cpa-river-light'))?get('cpa-river-light'):'auto';
 function light(){
   const h=new Date().getHours();
   const v=scene.value==='auto'?h<6||h>=19?'night':h<11?'morning':h<17?'day':'dusk':scene.value;
   if(hero.dataset.sky===v)return;
   hero.dataset.sky=v;skyIcon.textContent=v==='night'?'☾':v==='dusk'?'◒':'☼';
   scene.title=names[phases.indexOf(v)];
 }
 scene.onchange=()=>{put('cpa-river-light',scene.value);light()};
 const control=create('label','rv-phase');control.append(skyIcon,scene);tools.append(control);
 light();setInterval(light,60000);
 const ns='http://www.w3.org/2000/svg';
 function wrap(el,others=[]){
   if(!el)return;
   const group=document.createElementNS(ns,'g');el.before(group);group.append(el,...others);return group;
 }
 const boat=wrap($('#ny-boat')),lamb=wrap($('use[clip-path="url(#ny-sheep)"]'),[$('#ny-head')].filter(Boolean));
 const ear=wrap($('#ny-flap'));
 const eyelid=document.createElementNS(ns,'g');
 eyelid.innerHTML='<ellipse cx="1630" cy="504" rx="6" ry="5.3" fill="#f6e3c6"/><path d="M1626 504q4 4 8 0" stroke="#4e3729" fill="none" stroke-width="1.6"/>';
 eyelid.style.opacity='0';$('#ny-head')?.append(eyelid);
 const canvas=create('canvas','rv-water');canvas.ariaHidden='true';pan.append(canvas);
 const ctx=canvas.getContext('2d'), waves=[];
 let frame=0,last=0;
 function draw(now){
   ctx.clearRect(0,0,canvas.width,canvas.height);
   for(const w of waves){
     const p=Math.min(1,(now-w.time)/1600);
     if(p<=0)continue;
     for(let i=0;i<3;i++){
       const r=p*85-i*14;if(r<1)continue;
       ctx.strokeStyle='rgba(255,248,208,'+(.96*(1-p))+')';ctx.lineWidth=2;
       ctx.beginPath();ctx.ellipse(w.x,w.y,r,r*.22,0,0,Math.PI*2);ctx.stroke();
     }
   }
   while(waves.length&&now-waves[0].time>1600)waves.shift();
   frame=waves.length?requestAnimationFrame(draw):0;
 }
 function ripple(x,y){
   if(still()||busy||!ctx)return;
   if(canvas.width!==2172){canvas.width=2172;canvas.height=724}
   waves.push({x:x*2172,y:y*724,time:performance.now()});
   if(!frame)frame=requestAnimationFrame(draw);
 }
 const move=(x,y)=>{pan.style.setProperty('--rx',x+'px');pan.style.setProperty('--ry',y+'px')};
 function pointer(e){
   if(still()||busy)return;
   const rect=pan.getBoundingClientRect(),x=(e.clientX-rect.x)/rect.width,y=(e.clientY-rect.y)/rect.height;
   if(e.pointerType==='mouse'&&innerWidth>900)move((x-.5)*9,(y-.5)*5);
   if(x>.414&&x<.573&&y>.68&&y<.936&&(e.type==='pointerdown'||performance.now()-last>450)){
     last=performance.now();ripple(x,y);
   }
 }
 hero.addEventListener('pointermove',pointer,{passive:true});hero.addEventListener('pointerdown',pointer,{passive:true});
 hero.addEventListener('pointerleave',()=>move(0,0));
 const stop=()=>{
   move(0,0);waves.length=0;fx.forEach(a=>a.cancel());
   all('.rv-petal').forEach(p=>p.remove());
 };
 document.addEventListener('ny-motion-state',e=>{if(e.detail)stop()});
 document.addEventListener('ny-media-state',e=>{busy=e.detail;if(busy&&!dialog.open)stop()});
 mq.addEventListener('change',e=>{if(e.matches)stop()});
 pan.removeAttribute('aria-hidden');
 function spot(id,label,x,y,w,h,fn){
   const b=button('','rv-hot rv-'+id,()=>fn(b));b.title=label;b.setAttribute('aria-label',label);
   b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';pan.append(b);return b;
 }
 const wish=t('願每個孩子，都能平安長大。','愿每个孩子，都能平安长大。','May every child grow up safe.','すべての子どもが、健やかに育ちますように。');
 const blossom=t('願每個孩子的聲音，都有人聽見。','愿每个孩子的声音，都有人听见。','May every child be heard.','すべての子どもの声が届きますように。');
 const lantern=t('點亮燈籠','点亮灯笼','Light the lantern','灯籠をともす');
 for(const [key,x,y,w,h,txt] of [['big',86.5,31,11,26,wish],['small',62,27,6,15,blossom]]){
   spot(key,lantern,x,y,w,h,b=>{
     const lit=b.classList.toggle('rv-lit');b.setAttribute('aria-pressed',lit);
     if(lit)hint(txt);else note.hidden=true;
   }).setAttribute('aria-pressed','false');
 }
 spot('plum',t('輕觸梅花','轻触梅花','Scatter petals','梅の花に触れる'),74,12,12,18,b=>{
   hint(blossom);
   if(still()||busy||$('.rv-petal'))return;
   for(let i=0;i<(innerWidth<701?6:13);i++){
     const p=create('i','rv-petal');p.ariaHidden='true';pan.append(p);
     const x=Math.random()*170-112;
     const a=play(p,[{opacity:0,transform:'translate(0,0)'},{opacity:.92,offset:.22,transform:'translate('+x/2+'px,50px) rotate(74deg)'},{opacity:0,transform:'translate('+x+'px,'+pan.offsetHeight*.7+'px) rotate(290deg)'}],1850+Math.random()*1000,i*75);
     a?.finished.then(()=>p.remove(),()=>p.remove());
   }
 });
 spot('lamb',t('跟小羊打招呼','跟小羊打招呼','Greet the lamb','子羊にあいさつ'),77.6,77,8,21,()=>{
   hint(t('新春平安，謝謝你和我們一起守護孩子。','新春平安，谢谢你和我们一起守护孩子。','Thank you for standing with children.','子どもたちを一緒に見守ってくれてありがとう。'));
   play(eyelid,[{opacity:0},{opacity:1},{opacity:1},{opacity:0}],270,210);
   play(lamb,[{translate:'0 0'},{translate:'0 -14px'},{translate:'0 0'},{translate:'0 -5px'},{translate:'0 0'}],850);
   if(ear){ear.style.transformOrigin='1646px 499px';play(ear,[{rotate:'0deg'},{rotate:'-23deg'},{rotate:'0deg'},{rotate:'-15deg'},{rotate:'0deg'}],750)}
 });
 const write=t('寫下祝福','写下祝福','Write a wish','願いを書く');
 const wall=$('.ny-actions [data-ny-wall]');
 const wallURL='https://global-protection.jerryzuhow77.chatgpt.site/?region='+(location.hostname.startsWith('cn.')?'hk':'tw')+'&lang='+encodeURIComponent(lang)+'#guest-message';
 let sailing=false;
 function sail(){
   if(sailing)return;
   note.hidden=true;ripple(.479,.864);
   if(!boat||still()||busy)return compose();
   sailing=true;boat.style.transformOrigin='1042px 615px';
   const a=play(boat,[{transform:'translate(0,0)'},{transform:'translate(60px,-47px) scale(.82) rotate(-4deg)'},{transform:'translate(129px,-123px) scale(.48)',opacity:.5}],920);
   const finish=()=>{sailing=false;if(!dialog.open&&hero.getBoundingClientRect().bottom>0)compose()};
   if(a)a.finished.then(finish,()=>{sailing=false});else finish();
 }
 spot('boat',write,47.7,85,7,13,sail);
 wall?.addEventListener('click',e=>{if(plain(e)){e.preventDefault();compose()}});

 const fullWall=t('留言規範、隱私告知與完整留言牆','留言规范、隐私告知与完整留言墙','Wall rules, privacy and full guest form','投稿規約・プライバシーと投稿フォーム');
 const moreWall=()=>{const a=link(fullWall,wallURL);a.className='rv-text';a.target='_blank';a.rel='noopener noreferrer';return a};
 function compose(){
   const form=create('form','rv-form');
   const intro=create('p','',t('暱稱、標題與留言將送交全球守護留言牆人工審核。通過後才可能公開。請勿填寫姓名、學校、地址或聯絡方式。','昵称、标题与留言将提交全球守护留言墙人工审核。通过后才可能公开。请勿填写姓名、学校、地址或联系方式。','The Guardian Wall reviews your nickname, title and message before possible publication. Omit names, schools, addresses and contact details.','ニックネーム、題名、本文は運営の審査後に公開される場合があります。氏名・学校・住所・連絡先は書かないでください。'));
   function field(label,type,max,min=1){
     const wrap=create('label'),el=create(type==='textarea'?'textarea':'input');
     el.required=true;el.autocomplete='off';if(type!=='textarea')el.type=type;
     if(type==='checkbox'){wrap.className='rv-check';wrap.append(el,create('span','',label))}
     else {el.minLength=min;el.maxLength=max;wrap.append(label,el)}
     el.oninput=()=>el.setCustomValidity('');form.append(wrap);return el;
   }
   const name=field(t('公開暱稱','公开昵称','Public nickname','公開ニックネーム'),'text',24);
   const subject=field(t('標題','标题','Title','題名'),'text',100);
   const body=field(t('留言（至少 5 字）','留言（至少 5 字）','Message (5+ characters)','メッセージ（5文字以上）'),'textarea',2000,5);
   form.append(moreWall());
   const safety=field(t('文字沒有可識別個資或未公開案情','文字没有可识别个人信息或未公开案情','I left out identifying or confidential information.','個人情報や未公開の事件情報は含みません。'),'checkbox');
   const terms=field(t('我已閱讀並同意留言規範與隱私告知','我已阅读并同意留言规范与隐私告知','I have read and agree to the rules and privacy notice.','投稿規約とプライバシーに関する説明を読み、同意します。'),'checkbox');
   const send=create('button','rv-btn',t('送交人工審核','提交人工审核','Send for review','審査に送る'));
   const status=create('div','rv-status');status.setAttribute('role','status');form.append(send,status);
   open(write,intro,form);
   form.onsubmit=async e=>{
     e.preventDefault();if(send.disabled)return;
     for(const el of [name,subject,body])if(el.value.trim().length<el.minLength){
       el.setCustomValidity(t('請補足內容，不計前後空白。','请补足内容，不计前后空格。','Please add text, excluding surrounding spaces.','空白を除いて入力してください。'));
       el.reportValidity();return;
     }
     const data={nickname:name.value.trim(),title:subject.value.trim(),content:body.value.trim(),language:lang,safety:safety.checked,terms:terms.checked};
     const lock=v=>{[...form.elements,dismiss].forEach(el=>el.disabled=v)};
     lock(true);status.textContent=t('送出中…','提交中…','Sending…','送信中…');
     const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),21000);
     try{
       const r=await fetch('https://cn.globalprotectionwall.com/child-advocacy-site/api/spring-wish',{
         method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),
         credentials:'omit',cache:'no-store',signal:ctl.signal,redirect:'error'});
       const receipt=await r.json();
       if(!r.ok||!receipt.ok||typeof receipt.accessCode!=='string'||!receipt.accessCode.trim())throw Error();
       const fold=create('div','rv-fold');
       fold.ariaHidden='true';
       fold.innerHTML='<svg viewBox="0 0 100 66" width="86" height="60"><path fill="#c17e45" d="M20 39 49 6 80 39Z"/><path fill="#f2cb8a" d="M49 6v39L20 39Z"/><path fill="#9a5027" d="M2 25 49 41 98 25 78 56H22Z"/><path fill="#df9c49" d="M2 25 78 56H22Z"/></svg>';
       const msg=create('p','',t('審核通過前不會公開。請立即保存這組私人查詢碼，日後可用來查詢或修改退回的稿件。遺失無法補發。','审核通过前不会公开。请立即保存这组私人查询码，日后可用来查询或修改退回的稿件。遗失无法补发。','Pending moderation. Save this private code now to check your submission or edit a returned draft. It cannot be recovered.','承認されるまで公開されません。確認や差し戻し後の修正に必要な非公開の照会コードを保存してください。再発行はできません。'));
       const code=create('code','rv-code',receipt.accessCode);
       open(t('已送交審核','已提交审核','Sent for review','審査に送りました'),fold,msg,code,moreWall());
       play($('svg',fold),[{clipPath:'inset(0 0 80% 0)',transform:'translate(-45px,0) rotateX(82deg)'},{offset:.45,clipPath:'inset(0)',transform:'translate(-30px,0)'},{transform:'translate(65px,-5px) scale(.66)'}],1800);
     }catch{
       status.textContent=t('尚未確認送達，請保留原文，先至完整留言牆查核，避免重複送件。','尚未确认送达，请保留原文，先到完整留言墙核实，避免重复提交。','Delivery unconfirmed. Keep your text and check the full wall before resending.','到着を確認できません。文章を保存し、再送前に投稿先をご確認ください。');
     }finally{clearTimeout(timer);lock(false)}
   };
 }
 // Share the language-neutral article keys used by the existing article toolbar.
 const keyOf=href=>{
   const parts=new URL(href).pathname.replace(/index\.html$/i,'').split('/').filter(Boolean);
   if(parts[0]==='child-advocacy-site')parts.shift();
   if(/^(en|ja|zh-hans|zh-hant)$/i.test(parts[0]))parts.shift();
   if(/^(en|ja)$/i.test(parts.at(-1)))parts.pop();
   return 'official-'+parts.filter(x=>!/^zh-hans$/i.test(x)).join('/').toLowerCase().replace(/[^a-z0-9_-]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'');
 };
 const store='cpa_article_bookmarks_v1',meta='cpa_river_titles_v1';
 const saved=()=>{const a=json(store,[]);return new Set(Array.isArray(a)?a.filter(k=>typeof k==='string'):[])};
 const caption=t('我的收藏','我的收藏','Saved','お気に入り');
 const saveText=t('收藏','收藏','Save','保存'),remove=t('移除收藏','移除收藏','Remove','解除');
 const shelf=button(caption,'rv-shelf',()=>{
   const opener=$('.cpOpen');if(opener)opener.click();else showShelf();
 });
 const book='<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M6 4 Q6 3 7 3 H17 Q18 3 18 4 V21 L12 16 6 21Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
 shelf.insertAdjacentHTML('afterbegin',book);
 const tally=create('span');shelf.append(tally);tools.append(shelf);
 const current=new Map(),cards=$('#cpa-latest-cards');
 let catalog;
 function sync(){
   const items=saved();tally.textContent=' '+items.size;
   for(const b of all('[data-rv-key]')){
     const on=items.has(b.dataset.rvKey);b.setAttribute('aria-pressed',String(on));
     const title=on?remove:saveText;b.title=title;b.setAttribute('aria-label',title);
     if(!b.querySelector('svg'))b.textContent=title;
   }
 }
 function toggle(item,el){
   const star=item.anchor?.parentElement?.querySelector('.cpStar');
   if(star){star.click();sync();return}
   const set=saved(),names=json(meta,{}),on=!set.has(item.key);
   if(on&&set.size>=300){alert(t('收藏已達 300 篇，請先移除一篇。','收藏已达 300 篇，请先移除一篇。','Remove a saved article first (limit 300).','上限300件です。1件解除してください。'));return}
   if(on){set.add(item.key);names[item.key]={url:item.url,title:item.title}}
   else {set.delete(item.key);delete names[item.key]}
   if(!put(store,JSON.stringify([...set]))){alert(t('瀏覽器無法儲存收藏','浏览器无法保存收藏','Browser storage unavailable','保存できません'));return}
   put(meta,JSON.stringify(names));sync();
   if(!on||still())return;
   fly(el);
 }
 function fly(el){
   const a=el.getBoundingClientRect(),end=shelf.getBoundingClientRect();
   const icon=create('i','rv-fly');icon.innerHTML=book;icon.ariaHidden='true';
   Object.assign(icon.style,{left:a.x+'px',top:a.y+'px'});
   (dialog.open?panel:document.body).append(icon);
   const x=end.top<0?innerWidth-65:end.x,y=end.top<0?22:end.y;
   const f=play(icon,[{opacity:1,transform:'scale(1.2)'},{opacity:0,transform:'translate('+(x-a.x)+'px,'+(y-a.y)+'px) scale(.65)'}],620);
   f?.finished.then(()=>icon.remove(),()=>icon.remove());setTimeout(()=>icon.remove(),740);
 }
 function saveButton(item,small){
   const b=button(saveText,small?'rv-mini rv-save':'rv-btn rv-soft',()=>toggle(item,b));b.dataset.rvKey=item.key;
   if(small)b.innerHTML=book;return b;
 }
 async function showShelf(){
   const box=create('div','rv-books');
   open(caption,create('p','',t('收藏保存在目前瀏覽器，台港兩站分開儲存。','收藏保存在当前浏览器，台港两站分别保存。','Saved in this browser, separately for each site.','このブラウザ内でサイトごとに保存されます。')),box);
   const items=[...saved()].reverse(),names=json(meta,{});
   if(!items.length){box.textContent=t('點選文章旁的書籤，即可在這裡重讀。','点击文章旁的书签，即可在这里重读。','Use a bookmark beside an article to find it here.','記事横のしおりで保存できます。');return}
   if(!catalog&&items.some(k=>!current.has(k))){
     box.textContent='…';
     try{const r=await fetch(base+'assets/guardian-article-catalog-20261229.json',{credentials:'omit'});if(r.ok)catalog=await r.json()}catch{}
   }
   box.replaceChildren();
   for(const key of items){
     const v=catalog?.[key],path=v?.[lang==='zh-Hans'?'hk':lang==='zh-Hant'?'tw':lang]||v?.tw;
     const item=current.get(key)||(path?{title:v.title,url:base+path}:names[key])||{};
     let dest;
     try{const u=new URL(item.url||'',location.origin);if(u.pathname.startsWith(base)&&['jerryzuhow77.github.io','cn.globalprotectionwall.com',location.hostname].includes(u.hostname)&&u.protocol==='https:')dest=u.href}catch{}
     const row=create('div'),a=create(dest?'a':'span','',item.title||key.replace(/^official-/,'').replaceAll('-',' '));
     if(dest)a.href=dest;
     row.append(a,button(remove,'rv-text',e=>{if(saved().has(key))toggle({key},e.currentTarget);showShelf()}));box.append(row);
   }
 }
 addEventListener('storage',e=>{if(e.key===store)sync()});addEventListener('pageshow',sync);
 const peek=t('預覽','预览','Preview','プレビュー'), read=t('閱讀全文','阅读全文','Read article','全文を読む');
 const hover=create('aside','rv-hover');hover.hidden=true;hover.ariaHidden='true';document.body.append(hover);
 let wait,active,previewTimer;
 const descriptions=new Map();
 function hide(){clearTimeout(wait);clearTimeout(previewTimer);hover.hidden=true;active=null}
 addEventListener('scroll',hide,{passive:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 function preview(item,popup=false){
   hide();const box=create('div','rv-preview'),img=create('img');
   img.alt='';img.src=item.img;img.onerror=()=>img.remove();
   const detail=create('p','rv-summary');box.append(img,create('small','',item.date));
   if(!popup)box.append(create('strong','',item.title));
   box.append(detail);
   if(popup){
     const actions=create('div','rv-buttons');actions.append(link(read,item.url),saveButton(item,false));
     open(item.title,box,actions);sync();
   }else{
     active=item;hover.replaceChildren(box);hover.hidden=false;
     const r=item.anchor.getBoundingClientRect(),w=hover.offsetWidth;
     hover.style.left=(r.right+w+14<innerWidth?r.right+9:Math.max(5,r.left-w-9))+'px';
     hover.style.top=Math.max(10,Math.min(innerHeight-378,r.y-40))+'px';
     play(hover,[{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],210);
   }
   // Read text metadata only. No script execution or page view requests.
   async function describe(){
     const u=new URL(item.url);
     if(!u.pathname.startsWith(base)||!['jerryzuhow77.github.io','cn.globalprotectionwall.com',location.hostname].includes(u.hostname))return;
     try{
       if(!descriptions.has(u.pathname)){
         const r=await fetch(u.pathname,{credentials:'omit',redirect:'error'});
         if(!r.ok)return;
         const src=(await r.text()).split(/<\/head>/i)[0];
         const template=create('template');template.innerHTML=src;
         const text=$('meta[name="description"],meta[property="og:description"]',template.content)?.content?.trim()||'';
         descriptions.set(u.pathname,text);
       }
       const desc=descriptions.get(u.pathname);
       if(desc&&desc!==item.title)detail.textContent=desc.length>128?desc.slice(0,126)+'…':desc;
     }catch{}
   }
   if(popup)describe();else previewTimer=setTimeout(describe,300);
 }
 function populate(){
   all('#cpa-latest-cards>li').forEach((li,i)=>{
     const anchor=$('a',li);if(!anchor||$('.rv-pair',li))return;
     const item={anchor,key:keyOf(anchor.href),title:$('strong',anchor)?.textContent.trim()||anchor.title,
       url:anchor.href,img:$('img',anchor)?.src||$('.ny-editor img')?.src||base+'assets/spring-2027/sky.webp',
       date:$('time',anchor)?.dateTime||''};
     current.set(item.key,item);
     const pair=create('div','rv-pair'),eye=button('','rv-mini',()=>preview(item,true));
     eye.title=peek;eye.setAttribute('aria-label',peek+' · '+item.title);
     eye.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12 Q12 -2 22 12 Q12 26 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
     pair.append(eye,saveButton(item,true));li.append(pair);

     anchor.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&innerWidth>=960){hide();wait=setTimeout(()=>preview(item),420)}});
     anchor.addEventListener('pointerleave',()=>{if(!active||active===item)hide()});
   });sync();
 }
 populate();if(cards)new MutationObserver(populate).observe(cards,{childList:true});

 // The shared community module arrives asynchronously on both home and article pages.
 function joinCommunity(){
   const jump=$('.ny-actions .cpJump');
   if(jump)tools.append(jump);
   const grid=$('#cpVoices .cpGrid');
   const cards=all('.gwg-wheel article');
   if(grid&&cards.length&&$('.gwg-wheel')?.dataset.live==='true'&&!grid.dataset.live){
     grid.dataset.live='true';
     grid.replaceChildren(...cards.map((card,i)=>{
       const q=create('blockquote');q.hidden=i>=6;
       q.append(create('b','',$('small',card)?.textContent),$('p',card)?.textContent||'');return q;
     }));
     const section=grid.parentElement;
     const more=$(':scope>button',section);
     more?.remove();
     const expand=$(':scope>.cpLinks:last-child button',section);
     if(expand){
       const b=button(expand.textContent,'cpBtn',()=>{
         const closed=grid.children[6]?.hidden;
         Array.from(grid.children).forEach((q,i)=>q.hidden=i>=6&&!closed);
         b.textContent=closed?t('收合留言','收起留言','Show fewer','閉じる'):expand.textContent;
         b.setAttribute('aria-expanded',closed?'true':'false');
       });
       if(cards.length>6)expand.replaceWith(b);else expand.remove();
     }
   }
 }
 document.addEventListener('click',e=>{
   // The shelf redraws and detaches the clicked button before the event bubbles.
   if(e.composedPath().some(el=>el.classList?.contains('cpShelf'))){sync();return}
   const target=e.target.closest('.cpStar');
   if(target){
     if(target.matches('.cpStar')&&target.getAttribute('aria-pressed')==='true')fly(target);
     sync();
   }
 });
 document.addEventListener('cp-public-voices',joinCommunity);
 document.addEventListener('load',e=>{if(e.target.matches?.('script[src*="community-shelf"]'))joinCommunity()},true);
 joinCommunity();[500,1800,4200,9400].forEach(ms=>setTimeout(joinCommunity,ms));
 // Derive every hearing card from the same localized entries and posted links.
 for(const row of all('#ny-calendar .ny-row')){
   row.setAttribute('aria-haspopup','dialog');
   row.addEventListener('click',e=>{
     if(!plain(e))return;
     e.preventDefault();e.stopImmediatePropagation();
     const d=$('time',row),key=d.dateTime.slice(0,16);
     const source=all('#october-action-focus article time').find(v=>v.dateTime.slice(0,16)===key)?.closest('article');
     const place=all('.jr-venue p').find(n=>$('b',n)?.textContent===d.textContent);
     const info=create('div','rv-date');
     info.append(create('b','',key.replace('T','  ')+'  ·  UTC+8'));
     if(source&&$('p',source))info.append(create('p','',$('p',source).textContent));
     if(place)info.append($('small',place).cloneNode(true));
     const warning=$('#ny-calendar .ny-note');
     if(warning)info.append(create('p','',warning.textContent));
     const action=$('.upcoming-hearing-link',source||info)||$('#october-action-focus .upcoming-hearings-all,#october-action-focus .section-all');
     if(action)info.append(link(action.textContent,action.href));
     if(!place&&row.host!==location.host)info.append(link(t('法院公告','法院公告','Court notice','裁判所の公告'),row.href));
     open((source&&$('h3',source)?.textContent)||$('b',row).textContent,info);
   },true);
 }
 const letter=$('#eve-letter .quiet-actions a');
 if(letter)letter.addEventListener('click',e=>{
   if(!plain(e))return;e.preventDefault();
   const art=create('div','rv-envelope');
   art.ariaHidden='true';
   art.innerHTML='<div><i></i><b></b></div>';
   const text=create('p','rv-hand',$('#folio-letter-title')?.textContent);
   const buttons=create('div','rv-buttons'),film=$('#eve-letter a[href="#kaikai-film"]');
   buttons.append(link(read,letter.href));
   if(film)buttons.append(button(film.textContent.trim(),'rv-btn rv-soft',()=>{
     dialog.close();location.hash='kaikai-film';$('#kaikai-film')?.scrollIntoView();
   }));
   open($('#eve-letter .quiet-copy p')?.textContent||letter.textContent,art,text,buttons);
   play($('b',art),[{transform:'rotateX(0)'},{transform:'rotateX(180deg)'}],720);
   play($('i',art),[{translate:'0 0'},{translate:'0 -42px'}],700,360);
   const u=new URL(letter.href);
   if(u.pathname.startsWith(base))fetch(u.pathname,{credentials:'omit',redirect:'error'}).then(r=>r.ok?r.text():'').then(src=>{
     const tpl=create('template');tpl.innerHTML=src.split(/<\/head>/i)[0];
     const excerpt=$('meta[name="description"]',tpl.content)?.content?.trim();
     if(excerpt&&excerpt.length>6)text.textContent=excerpt;
   }).catch(()=>{});
 });
 const num=$('#ny-views [data-home-view-number]');
 if(num){
   let last='';
   const pulse=()=>{
     const value=num.textContent.trim();
     if(!/\d/.test(value)||value===last||num.closest('.is-local-fallback'))return;
     last=value;play(num,[{opacity:.6,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],500);
   };
   new MutationObserver(pulse).observe(num,{subtree:true,characterData:true,childList:true});pulse();
 }
 const running=new Set();
 function ink(node){
   if(!node||busy||still())return;
   if(!gs){play(node,[{opacity:.6},{opacity:1}],620);return}
   const timeline=gs.timeline({onComplete:()=>running.delete(timeline)});
   running.add(timeline);
   if(node.matches('.ny-editor')){
     timeline.fromTo($('img',node),{clipPath:'ellipse(24% 48% at 78% 60%)'},
      {clipPath:'ellipse(126% 150% at 78% 60%)',duration:1.45,ease:'power2.out',clearProps:'clipPath'});
     const h=$('h2',node);if(h)timeline.fromTo(h,{opacity:.38,y:6},{opacity:1,y:0,duration:.8,clearProps:'opacity,transform'},.22);
   }else if(node.matches('.reading-grid')){
     const links=all('.reading-card',node);
     if(links.length)timeline.fromTo(links,{opacity:.68,y:8},{opacity:1,y:0,duration:.55,stagger:.12,clearProps:'opacity,transform'});
   }else{
     timeline.fromTo(node,{clipPath:'inset(0 22% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.9,clearProps:'clipPath',ease:'power3.out'});
   }
 }
 const finish=()=>running.forEach(a=>a.progress(1));
 document.addEventListener('ny-motion-state',e=>{if(e.detail)finish()});
 document.addEventListener('ny-media-state',e=>{if(e.detail)finish()});
 if('IntersectionObserver'in window){
   const io=new IntersectionObserver(es=>es.forEach(e=>{
     if(e.isIntersecting){io.unobserve(e.target);ink(e.target)}
   }));
   all('.ny-editor,#case-reading .reading-grid,#home-special-features .section-heading,#observation-directory>.topic-group').forEach(n=>io.observe(n));
 }
 // Extend the four-step reading path with a chronological strip of posted hearings.
 const schedule=$('#october-action-focus .upcoming-hearings-grid,#october-action-focus .hearing-events');
 if(schedule){
   const rail=create('nav','rv-rail');
   rail.setAttribute('aria-label',t('庭期時間軸','庭期时间轴','Hearing timeline','期日の時系列'));
   for(const r of all('#ny-calendar .ny-row')){
     const dot=button($('b',r).textContent,'rv-dot',()=>r.click());dot.prepend(create('b','',$('time',r).textContent));rail.append(dot);
   }
   if(rail.children.length)schedule.before(rail);
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
