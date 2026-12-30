(() => {
 const root=document.getElementById('caixuan-film');
 if (!root) return;
 for(const card of root.querySelectorAll('.dip-film')){
  const video=card.querySelector('video'), links=card.querySelectorAll('a[download]'),buttons=card.querySelectorAll('[data-ver]');
  const lang=document.documentElement.lang;
  const [label,direct,retry]=({'zh-Hans':['播放影片','直接打开 MP4','重试播放'],en:['Play video','Open MP4','Retry'],ja:['再生','MP4を開く','再試行']})[lang]||['播放影片','直接開啟 MP4','重新播放'];
  const bar=document.createElement('div'),btn=document.createElement('button'),link=document.createElement('a');
  bar.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:8px;background:#132a27';
  btn.type='button';btn.textContent='▶ '+label;link.textContent=direct;
  for(const el of [btn,link])el.style.cssText='display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;color:#153934;background:#fff1cb;border:0;border-radius:22px;font:600 16px system-ui;cursor:pointer';
  bar.append(btn,link);video.after(bar);
  video.setAttribute('webkit-playsinline','true');video.setAttribute('x5-playsinline','true');
  let timer;
  const stuck=()=>{btn.hidden=false;btn.style.display='inline-flex';btn.textContent='↻ '+retry};
  function start(){
    if(video.error||btn.textContent.includes(retry))video.load();
    clearTimeout(timer);timer=setTimeout(stuck,9000);
    try{video.play()?.catch(stuck)}catch(e){stuck()}
  }
  btn.onclick=start;
  video.addEventListener('playing',()=>{clearTimeout(timer);btn.style.display='none'});
  video.addEventListener('pause',()=>{clearTimeout(timer);btn.style.display='inline-flex';btn.textContent='▶ '+label});
  video.addEventListener('error',stuck);
  video.addEventListener('waiting',()=>{clearTimeout(timer);timer=setTimeout(stuck,9000)});
  function sync(){link.href=video.src;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(video.src===links[i].href)))}
  if(lang==='zh-Hans'&&video.src!==links[1].href)video.src=links[1].href;
  sync();new MutationObserver(sync).observe(video,{attributes:true,attributeFilter:['src']});
  buttons.forEach((b,i)=>b.onclick=()=>{
   if(video.src!==links[i].href){const t=video.currentTime;video.src=links[i].href;video.load();if(t>0)video.addEventListener("loadedmetadata",()=>{if(video.src===links[i].href)video.currentTime=Math.min(t,video.duration)},{once:true})}
   start();
  });
 }
 document.addEventListener('play',e=>{
  if(e.target.tagName!=='VIDEO')return;
  document.querySelectorAll('video').forEach(v=>{if(v!==e.target&&(root.contains(v)||root.contains(e.target)))v.pause()});
 },true);
})();
