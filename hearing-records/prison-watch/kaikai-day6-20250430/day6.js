const topbar=document.querySelector('.top');
const menu=document.querySelector('#menu');
menu?.addEventListener('click',()=>{const open=topbar.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
document.querySelectorAll('.top a').forEach(a=>a.addEventListener('click',()=>topbar.classList.remove('open')));
const day6RecordSection=document.querySelector('#reconstructed-record');
if(day6RecordSection&&!day6RecordSection.querySelector('.day6-pdf-source-figure')){
  const figure=document.createElement('figure');
  figure.className='day6-pdf-source-figure';
  figure.innerHTML='<img src="/child-advocacy-site/assets/source/prison-watch-day6-pdf-image-p1-20250430.png" alt="DAY6原始PDF第1頁所附圖片" width="740" height="680" loading="lazy" decoding="async"><figcaption>原始 PDF 圖片｜第1頁｜資料來源：監所關注小組</figcaption>';
  day6RecordSection.querySelector(':scope > header')?.after(figure);
}
const recordChapters=[
  {n:'01',time:'09:07',title:'續行審理｜鑑定程序與資料基礎',intro:'檢察官欲提示周保母拍攝之甲證85照片並描述衣服等，審判長制止，改由鑑定人說明。丘彥南醫師以鑑定人身分具結。',points:[
    '丘醫師於2022年退休，為台灣兒童青少年精神醫學會顧問、前理事長，曾成立司法精神鑑定委員會，主責兒少司法精神鑑定逾百例。',
    '鑑定程序包含113年12月13日傷勢鑑定討論、全偵查卷宗、影音及相關資料。',
    '精神鑑定結果：A童受凌虐均符合，並高度懷疑有性虐待。鑑定同時說明疏忽、性虐待與兒少身體虐待的工作定義。'
  ]},
  {n:'02',time:'解說先行',title:'精神虐待、嚴重疏忽與回溯性診斷',points:[
    '精神虐待樣態包括：隔離、威脅、長時間罰站、限制行動、體罰、不讓A童與他人溝通互動；綑綁身體軀幹及四肢並置於磨石子地板；A童閉眼或神情無神。',
    '嚴重疏忽包括危險環境、冷漠對待、不擁抱、不安撫、不提供適足玩具與互動遊戲、洗冷水及不能睡等；資料來源包括Mira證詞、手機內容及被告社群媒體對話。',
    'A童於1歲6個月至1歲10個月期間出現恐懼、空洞及悲傷表情；資料亦包含陰莖照片、哭聲相關證述、Mira證詞及其與友人傳訊紀錄。',
    '對於「自殘、罵髒話、撞頭」說法，鑑定認為可信度仍待證；若確實存在，在排除神經發展障礙與腦神經病變後，反而支持嚴重多重虐待及疏忽。',
    '回溯性診斷暫給「非特定的憂鬱症」，至少達「適應障礙併發憂鬱症」；反應性依附障礙及創傷後壓力症因資料不足，以「很可能符合」呈現。'
  ]},
  {n:'03',time:'影音資料',title:'創傷判斷的影像基礎與鑑定總結',points:[
    '5秒罰站影片；6秒影片中A童未穿衣服、另一名兒童穿長袖；IMG-463影片中兩童玩搖搖馬，A童持續淡漠、落寞、缺乏笑容並數次疑懼看向拍攝者。',
    '另有由鋼琴上往下拍攝的5秒影片、A童戴黑色口罩獨坐牆面與衣櫃間角落的41秒影片，以及兩童坐在床上愉悅互動、身體發育均勻且未見疤痕的9秒影片。',
    '鑑定總結：大量多方人證、物證支持A童在被告全時照顧期間遭受長期、嚴重、多重虐待；生前精神診斷至少達適應障礙併發憂鬱症，並診斷非特定憂鬱症。'
  ]},
  {n:'04',time:'09:50',title:'檢察官主詰問',qa:[
    ['是否親自撰寫並看過錄影等資料？','是。報告由本人撰寫並獲中心認可；幼兒愈小愈難表達，臨床須依發展階段並透過親近照顧者及間接資料評估。'],
    ['A童先前是否可能已有精神症狀、自閉症或腦神經病變？','資料不支持。不是自閉症，也不是智能障礙。'],
    ['A童說髒話是否可能是模仿或仿音？','此發展階段大約只能講兩個字；不一定要一直處於該環境才會學到，但須綜合資料判斷。'],
    ['是否參考Mira證詞與餵食、威脅等內容？','包括但不限於Mira證詞。身體傷勢鑑定、工具與待遇均會綜合判斷；庭上提示證詞前仍須遵守詰問規則。'],
    ['沒有適當餵食會如何影響發展？','依年齡與長牙階段，應吃固體食物練習咀嚼；筆錄記載A童食物被打成泥。'],
    ['吹風機吹臉是否屬正常育兒方式？','不是正常育兒方式。'],
    ['對鑑定報告是否確定？兩名被告責任能否區分？','對鑑定非常確定；無法百分之百區分任何一人如何虐待，但有「共同知情」，部分可略微區分、部分無法分開。'],
    ['鑑定結果為何？','至少達適應障礙，但不只如此；另有憂鬱症，並高度懷疑反應性依附障礙及創傷後症候群。']
  ]},
  {n:'05',time:'10:27',title:'劉彩萱辯護人反詰問與覆詰問',qa:[
    ['1至2歲幼兒是否正在發展依附關係？更換照顧者有何影響？','依附不限於2歲前；關係改變都可能有影響。1歲半至2歲幼兒可能有分離焦慮，轉換與銜接須良好，但孩子適應差異很大。'],
    ['什麼是好的交接？','充分交接個性、健康紀錄等，不一定要孩子在場；媒合者很重要，且以孩子為中心是不變法則。'],
    ['周保母照顧期間與A童的關係如何？','由資料推論，該期間發展良好並有依附關係；僅帶去看一小時是否足夠，目前資訊不足。'],
    ['好的照顧者能否降低分離焦慮？劉彩萱的照顧有降低嗎？','好的照顧者可以降低；本案照顧沒有降低。'],
    ['分離焦慮會不會造成病變或撞頭？','不會造成病變；一般上學、幼兒園或托育哭泣可能是分離焦慮，但不會造成所述撞頭情形。']
  ]},
  {n:'06',time:'11:13',title:'國民法官詢問',qa:[
    ['自傷是否就等於遭受虐待？','不能直接畫上等號。幼兒入睡階段可能輕微撞頭，通常不嚴重並會慢慢改善；嚴重自閉症、智能障礙等情形則不同。若自傷嚴重，應優先考慮不當對待。'],
    ['如何從A童憂傷面容判斷成因？','單一照片很難判斷，必須比對多個時間點與多種資料；這不是單一事件，一定是持續性的事情。'],
    ['適應障礙症是什麼？','照顧者、學校等壓力事件可能造成焦慮、不安、憂傷、焦躁或偏差行為；症狀與事件相關，壓力移除後可能於六個月內緩解，未改善則須另作判斷。'],
    ['反應性依附障礙是什麼？','常見表現包括對成人照顧者一貫壓抑、情感退縮；苦惱時極少尋求安慰，或不回應安慰，並持續出現社交及情緒困擾。'],
    ['幼兒創傷後壓力症的判斷重點？','包括直接經歷或目擊死亡、重傷或性暴力，以及侵入性回憶、夢境、解離反應、逃避刺激、顯著警醒與反應改變等；須依六歲以下兒童準則整體評估。']
  ]},
  {n:'07',time:'陪席、受命及審判長',title:'職業法官詢問與上午程序結束',qa:[
    ['搖搖馬影片記載「無明顯迴避動作」是什麼意思？','如覺察危險通常會有反應，但A童很安靜；安靜、緩慢可能來自體能不足或憂鬱症，成人類似表現可稱動作緩慢與社會退縮。'],
    ['如果孩子仍在世，會如何評估與處置？','可運用遊戲評估、建立關係、觀察與熟悉照顧者互動及日常錄影等。搓手、摳手是否表示心理障礙，仍須參考全部資料。'],
    ['回溯性診斷是否常見？','臨床上常見。除問卷外，也會詢問照顧家長、熟悉孩子的人，並運用幼兒園輔導紀錄等資料研判。'],
    ['施暴行為對兒童有何影響？','會不斷造成明顯影響。'],
    ['上午程序何時結束？','12:10退庭；國民法官退席，法院處理保留證據裁定及後續訊問、辯論時間安排。']
  ]},
  {n:'08',time:'13:32',title:'下午續行｜書證與犯罪事實證據調查',points:[
    '檢察官調查甲證38鑑定報告。',
    '法院函詢問答包括：傷勢及缺牙（牙齒與口腔）、傷勢成因、醫學用語與判斷標準釋疑，以及死亡與存活個案傷勢的不同。',
    '結論與說明記載A童遭受多重、嚴重不當對待；精神鑑定報告整理排斥貶損、隔離、威脅恐嚇、忽視及拒絕給予等精神虐待。',
    '112年9月至12月可能出現的情緒、行為症狀，資料來源包括房客所述三樓長時間哭聲、11月28日情形，以及Mira等證述。',
    '原PDF在「就犯罪事實之證據調查」標題後結束；本頁不以其他來源擅自補寫當日下午未收錄的內容。'
  ]}
];

const recordRoot=document.querySelector('#day6Record');
if(recordRoot){
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const hi=s=>esc(s)
    .replace(/(長期、嚴重、多重虐待|至少達(?:到)?「?適應障礙併發憂鬱症」?|非特定的?憂鬱症|共同知情|對鑑定非常確定)/g,'<mark class="record-mark is-certain">$1</mark>')
    .replace(/(高度懷疑|很可能符合)/g,'<mark class="record-mark is-probable">$1</mark>')
    .replace(/(資料不足|資訊不足|無法判斷|無法百分之百區分|無法百分之百分開)/g,'<mark class="record-mark is-limit">$1</mark>');
  recordRoot.innerHTML=recordChapters.map((chapter,index)=>{
    const body=chapter.points?`<ul>${chapter.points.map(p=>`<li>${hi(p)}</li>`).join('')}</ul>`:`<div class="qa-list">${chapter.qa.map(([q,a])=>`<article><div class="q"><small>提問</small><p>${hi(q)}</p></div><div class="a"><small>丘彥南醫師回答</small><p>${hi(a)}</p></div></article>`).join('')}</div>`;
    return `<details class="record-chapter" ${index<3?'open':''}><summary><b>${chapter.n}</b><span><small>${esc(chapter.time)}</small><strong>${esc(chapter.title)}</strong></span><i aria-hidden="true">＋</i></summary><div class="record-body">${chapter.intro?`<p class="record-intro">${esc(chapter.intro)}</p>`:''}${body}<p class="record-source">資料來源｜監所關注小組 DAY6 PDF</p></div></details>`;
  }).join('');
  document.querySelectorAll('[data-record-action]').forEach(button=>button.addEventListener('click',()=>{
    const open=button.dataset.recordAction==='open';
    recordRoot.querySelectorAll('details').forEach(item=>item.open=open);
  }));
  recordRoot.addEventListener('toggle',event=>{if(event.target.matches('details'))event.target.querySelector('summary i').textContent=event.target.open?'−':'＋';},true);
}
