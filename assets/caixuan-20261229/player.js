(() => {
 const root=document.getElementById('caixuan-film');
 if (!root) return;
 for(const card of root.querySelectorAll('.dip-film')){
  const video=card.querySelector('video'), links=card.querySelectorAll('a[download]'),buttons=card.querySelectorAll('[data-ver]');
  function sync(){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(video.src===links[i].href)))}
  if(document.documentElement.lang==='zh-Hans')video.src=links[1].href;
  sync();new MutationObserver(sync).observe(video,{attributes:true,attributeFilter:['src']});
  buttons.forEach((b,i)=>b.onclick=()=>{
   if(video.src!==links[i].href){const t=video.currentTime;video.src=links[i].href;video.currentTime=t}
   video.play().catch(()=>{video.controls=true});
  });
 }
 document.addEventListener('play',e=>{
  if(e.target.tagName!=='VIDEO')return;
  document.querySelectorAll('video').forEach(v=>{if(v!==e.target&&(root.contains(v)||root.contains(e.target)))v.pause()});
 },true);
})();
