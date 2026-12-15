(()=>{function mount(){const join=document.getElementById('join');if(!join||document.getElementById('guardian-wall-gateway'))return;const lang=document.documentElement.lang;
const hans=lang==='zh-Hans';
const t=hans?{title:'从阅读出发，让守护被听见',intro:'新闻、庭讯、案件与制度观察，带你找到可查阅的公共记录；也欢迎把关心与建议留在守护留言墙。',wall:'守护留言墙',wallIntro:'来自不同地区的关心与建议，经审核后成为持续对话的一部分。',read:'进入专区',write:'留下你的观点',all:'查看精选留言墙',href:'/child-advocacy-site/global-protection-wall/?region=hk&lang=zh-Hans&section=guest-message',items:[['最新消息','追踪儿童保护相关的公开资讯与行动。'],['庭讯与旁听','依程序阅读可查阅的法院与旁听记录。'],['案件记录','从事件脉络理解需要被持续追问的责任。'],['制度观察','从公开资料一起检视保护制度的缺口。'],['历史案件','让制度记忆成为今天的提醒。'],['加入行动','从阅读、留言到参与，让关心走得更远。']],voices:[]}:{title:'從閱讀出發，讓守護被聽見',intro:'新聞、庭訊、案件與制度觀察，帶你找到可查閱的公共紀錄；也歡迎把關心與建議留在守護留言牆。',wall:'守護留言牆',wallIntro:'來自不同地區的關心與建議，經審核後成為持續對話的一部分。',read:'進入專區',write:'留下你的觀點',all:'查看精選留言牆',href:'/child-advocacy-site/global-protection-wall/?region=tw&lang=zh-Hant&section=guest-message',items:[['最新消息','追蹤兒少保護相關的公開資訊與行動。'],['庭訊與旁聽','依程序閱讀可查閱的法院與旁聽紀錄。'],['案件紀錄','從事件脈絡理解需要被持續追問的責任。'],['制度觀察','從公開資料一起檢視保護制度的缺口。'],['歷史案件','讓制度記憶成為今天的提醒。'],['加入行動','從閱讀、留言到參與，讓關心走得更遠。']],voices:[]};
if(lang==='en') Object.assign(t,{
  title:'Read the records and share your thoughts',
  intro:'Explore news, hearings, cases and policy analysis. You can also leave a message on the wall.',
  wall:'Message wall',wallIntro:'After review, we share comments and suggestions from different regions here.',
  read:'Explore',write:'Leave a message (Chinese site)',all:'Read selected messages (Chinese site)',
  empty:'Selected messages will appear here after review and with the authors’ consent.',
  items:[
    ['Latest news','Follow public updates and action on child protection.'],
    ['Court hearings','Read reports from the courtroom by stage of proceedings.'],
    ['Case records','Explore the background of each case and questions of accountability.'],
    ['Policy analysis','Examine gaps in child protection using public records.'],
    ['Past cases','See what earlier cases can teach us today.'],
    ['Get involved','Read, leave a message or join an initiative.']
  ]
});
if(lang==='ja') Object.assign(t,{
  title:'記録を読み、子どもを守る声を届けよう',
  intro:'ニュース、裁判、事件、制度に関する公開記録を紹介します。ご意見やご提案はメッセージボードにお寄せください。',
  wall:'メッセージボード',wallIntro:'各地から寄せられたご意見やご提案を、内容を確認したうえで紹介します。',
  read:'一覧を見る',write:'メッセージを投稿する（中国語サイト）',all:'選ばれたメッセージを読む（中国語サイト）',
  empty:'内容を確認し、投稿者の同意を得たメッセージをここに掲載します。',
  items:[
    ['最新ニュース','子どもの保護に関する最新情報や活動を紹介します。'],
    ['裁判・傍聴記録','審理の段階ごとに法廷での傍聴記録を読めます。'],
    ['事件の記録','事件の背景をたどり、責任の所在を考えます。'],
    ['制度の検証','公開資料から子どもを守る制度の課題を探ります。'],
    ['過去の事件','過去の事件から得た教訓を今に生かします。'],
    ['活動に参加する','記録を読む、声を寄せる、活動に加わるなどの方法があります。']
  ]
});
const routes=['./news/','./hearing-records/','./cases/','#home-special-features','#home-historical-cases','#join'];
if(hans){
  routes[0]='./news/zh-Hans/';
  routes[1]='https://cn.globalprotectionwall.com/child-advocacy-site/hearing-records/?lang=zh-Hans';
  routes[2]='https://cn.globalprotectionwall.com/child-advocacy-site/cases/?lang=zh-Hans';
}else if(lang==='zh-Hant' && location.hostname==='cn.globalprotectionwall.com'){
  routes[0]='https://jerryzuhow77.github.io/child-advocacy-site/news/?lang=zh-Hant';
}
const cards=t.items.map((x,i)=>'<a class="gmc" href="'+routes[i]+'"><b>0'+(i+1)+'</b><strong>'+x[0]+'</strong><span>'+x[1]+'</span><em>'+t.read+' →</em></a>').join('');const voices=t.voices.length?t.voices.map(x=>'<article><small>'+x[0]+'</small><p>「'+x[1]+'」</p></article>').join(''):'<p class="voice-empty">'+(t.empty||'目前尚無公開精選留言；通過審核且作者同意公開後，會在此呈現。')+'</p>';const section=document.createElement('section');section.className='home-section gwg';section.id='guardian-wall-gateway';section.innerHTML='<header><small>READING MAP · GUARDIAN VOICES</small><h2>'+t.title+'</h2><p>'+t.intro+'</p></header><div class="gwg-layout"><div class="gmc-grid">'+cards+'</div><aside><i>✦</i><h3>'+t.wall+'</h3><p>'+t.wallIntro+'</p><div class="voices">'+voices+'</div><a class="button" href="'+t.href+'">'+t.write+' →</a><a class="more" href="'+t.href.replace('section=guest-message','section=home')+'#curatedMessages'+'">'+t.all+' →</a></aside></div>';join.before(section);const voiceBox=section.querySelector('.voices');(async()=>{const bases=hans?['https://cn.globalprotectionwall.com/','https://global-protection.jerryzuhow77.chatgpt.site/']:['https://global-protection.jerryzuhow77.chatgpt.site/','https://cn.globalprotectionwall.com/'];for(const base of bases){try{const response=await fetch(new URL('api/public/messages?limit=12',base),{headers:{Accept:'application/json'}});if(!response.ok)continue;const data=await response.json();const rows=Array.isArray(data)?data:Array.isArray(data.messages)?data.messages:Array.isArray(data.items)?data.items:[];const selected=rows.filter(row=>String(row.excerpt||row.message||row.content||row.body||row.text||'').trim()).slice(0,6);if(!selected.length)continue;voiceBox.innerHTML='';selected.forEach(row=>{const article=document.createElement('article');const small=document.createElement('small');const paragraph=document.createElement('p');small.textContent=String(row.display_name||row.displayName||row.author_name||row.nickname||'守護留言者');paragraph.textContent='「'+String(row.excerpt||row.message||row.content||row.body||row.text).replace(/\s+/g,' ').trim()+'」';article.append(small,paragraph);voiceBox.append(article)});break}catch(_){}}})();const style=document.createElement('style');style.textContent='.gwg{position:relative;isolation:isolate;overflow:hidden;width:min(1440px,calc(100% - 32px));margin:38px auto 48px;padding:48px 34px;border-block:1px solid #bfc8c0;background:linear-gradient(112deg,rgba(241,237,225,.94),rgba(231,239,234,.84) 54%,rgba(244,234,222,.88));box-shadow:inset 0 1px rgba(255,255,255,.85)}.gwg:before,.gwg:after{content:"";position:absolute;z-index:-1;pointer-events:none;border-radius:50%;filter:blur(2px)}.gwg:before{width:360px;height:250px;top:-138px;left:-96px;background:radial-gradient(ellipse,rgba(30,79,77,.18),rgba(30,79,77,0) 72%);transform:rotate(-18deg)}.gwg:after{width:410px;height:245px;right:-145px;bottom:-158px;background:radial-gradient(ellipse,rgba(170,88,59,.15),rgba(170,88,59,0) 70%);transform:rotate(14deg)}.gwg header{position:relative;max-width:760px;margin:0 auto 34px;text-align:center}.gwg header:after{content:"✦";display:block;margin-top:13px;color:#9a5f47;font-size:15px;letter-spacing:.32em}.gwg header small{font-size:11px;letter-spacing:.16em;color:#834d36;font-weight:700}.gwg h2{margin:10px 0 8px;font-size:32px;color:#173f40}.gwg header p{margin:0;line-height:1.9;color:#5c5a54}.gwg-layout{display:grid;grid-template-columns:1.55fr .72fr;gap:28px}.gmc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.gmc{display:flex;min-height:174px;flex-direction:column;padding:18px;text-decoration:none;color:inherit;border:1px solid #cfc3af;background:rgba(255,252,245,.82);box-shadow:0 8px 20px rgba(77,69,53,.06)}.gmc:hover{transform:translateY(-3px)}.gmc b{font-size:11px;color:#a95f43}.gmc strong{margin:12px 0 7px;font-size:20px;color:#173f40}.gmc span{font-size:13px;line-height:1.7;color:#65615a}.gmc em{margin-top:auto;padding-top:13px;font-style:normal;font-size:12px;color:#834d36}.gwg aside{padding:27px 24px;border:1px solid #cfc3af;background:linear-gradient(160deg,#fffaf0,#edf2ec)}.gwg aside i{display:inline-flex;width:32px;height:32px;align-items:center;justify-content:center;border-radius:50%;background:#285b59;color:#fff;font-style:normal}.gwg h3{margin:11px 0 5px;font-size:25px;color:#173f40}.gwg aside>p{margin:0 0 16px;font-size:13px;line-height:1.75;color:#5c5a54}.voices{display:grid;gap:9px;margin-bottom:16px}.voices article{padding:10px 12px;border-left:3px solid #91aaa4;background:rgba(255,255,255,.58)}.voices article:nth-child(2){border-color:#c78567}.voices small{color:#7a5b46;font-weight:700}.voices p{margin:4px 0 0;font-size:12px;line-height:1.6}.gwg .button{display:flex;justify-content:center;margin-bottom:12px}.more{display:block;text-align:center;color:#5c5a54;font-size:13px;text-decoration:none}@media(max-width:900px){.gwg-layout{grid-template-columns:1fr}.gmc-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:560px){.gwg{margin:42px 0 28px;padding:28px 0}.gwg h2{font-size:25px}.gmc-grid{grid-template-columns:1fr}.gmc{min-height:142px;padding:16px}.gwg header{margin-bottom:26px}}';document.head.append(style)}document.readyState==='loading'?document.addEventListener('DOMContentLoaded',mount):mount()})();

