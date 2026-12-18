(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const v = document.querySelector('video[data-memorial]');
  if (!v) return;
  const b = v.parentElement.querySelector('button');
  const status = document.createElement('span');
  status.setAttribute('role','status');
  status.style.cssText='display:block;position:absolute;left:3%;bottom:23%;max-width:94%;background:#143c34ed;color:white;border-radius:5px;font:600 15px/1.6 system-ui;z-index:4;pointer-events:none';
  v.parentElement.append(status);
  const lang = document.documentElement.lang;
  const labels = {
    'zh-Hant':['影片載入中','影片暫時無法載入，請按播放重試。','切回串流播放'],
    'zh-Hans':['影片加载中','影片暂时无法加载，请按播放重试。','切回串流播放'],
    en:['Loading film','Unable to load the film. Press play to retry.','Use streaming player'],
    ja:['読み込み中','動画を読み込めません。再生ボタンで再試行できます。','ストリーミングに戻る']
  };
  const words = () => labels[document.documentElement.lang] || labels[lang] || labels['zh-Hant'];
  // The two Chinese homepages share this player. Keep both playback modes on the same edition.
  const simplified = lang === 'zh-Hans';
  const mediaBase = simplified ? new URL('zh-Hans/media/',base) : base;
  const playlist = new URL('film.m3u8',mediaBase).href;
  const backup = new URLSearchParams(location.search).get('play') === 'full';
  const alt = document.querySelector('a[data-film-alternate]');
  if (backup && alt) {
    alt.href = './#film';
    alt.textContent = words()[2];
  }
  const progress = (s='') => { status.textContent=s; status.style.padding=s?'5px 10px':'0'; };
  let hls, objectURL, busy=false, whole=false;
  function fail() {
    if (hls) { hls.destroy(); hls=null; }
    busy=false; whole=false;
    v.removeAttribute('src'); v.load();
    v.controls=false; b.hidden=false;
    progress(words()[1]);
  }
  function start() {
    v.controls=true;
    v.play().catch(err=>{
      if(err.name==='NotAllowedError') progress();
    });
  }
  async function loadFull() {
    if (whole) return;
    whole=true;
    if(hls) { hls.destroy(); hls=null; }
    progress(words()[0]);
    try {
      const names=['init.mp4',...Array.from({length:simplified ? 27 : 25},(_,i)=>'film'+String(i).padStart(2,'0')+'.m4s')];
      const parts=[];
      for(let i=0;i<names.length;i+=4) {
        const group=await Promise.all(names.slice(i,i+4).map(async name=>{
          const response=await fetch(new URL(name,mediaBase));
          if(!response.ok)throw Error('media');
          return response.arrayBuffer();
        }));
        parts.push(...group);
        progress(words()[0]+' '+Math.round(parts.length*100/names.length)+'%');
      }
      if (objectURL) URL.revokeObjectURL(objectURL);
      objectURL=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));
      v.src=objectURL;
      v.onerror=fail;
      progress();
      start();
    } catch {fail();}
  }
  function playHls() {
    if (!window.Hls?.isSupported()) return loadFull();
    hls=new Hls({enableWorker:false,maxBufferLength:27,backBufferLength:30});
    hls.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)loadFull()});
    hls.on(Hls.Events.MEDIA_ATTACHED,()=>hls.loadSource(playlist));
    hls.on(Hls.Events.MANIFEST_PARSED,start);
    hls.attachMedia(v);
  }
  function play() {
    if (busy) return;
    busy=true; b.hidden=true;
    progress(words()[0]);
    if (backup) return loadFull();
    if (v.canPlayType('application/vnd.apple.mpegurl')) {
      v.onerror=()=>{v.onerror=null;loadFull()};
      v.src=playlist;
      start();
    } else if(window.Hls) playHls();
    else {
      const script=document.createElement('script');
      script.src=new URL('hls.light.min.js',base);
      script.onload=playHls;script.onerror=loadFull;
      document.head.append(script);
    }
  }
  v.addEventListener('playing',()=>progress());
  v.addEventListener('canplay',()=>progress());
  v.controls=false; b.hidden=false;
  b.addEventListener('click',play);
})();
