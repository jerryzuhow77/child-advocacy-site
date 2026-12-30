(() => {
  'use strict';
  const root = document.getElementById('caixuan-film');
  if (!root) return;
  const video = root.querySelector('video');
  const play = root.querySelector('button');
  const previous = document.querySelector('#kaikai-film video');
  if (document.documentElement.lang === 'zh-Hans' && video.dataset.hansSrc && video.getAttribute('src') !== video.dataset.hansSrc) video.src = video.dataset.hansSrc;
  const media = video.closest('.cx-media');
  if (media && !root.querySelector('.cx-downloads')) {
    const panel = document.createElement('div');
    panel.style.cssText = 'grid-area:player;align-self:center;min-width:0';
    media.before(panel);
    panel.append(media);
    const bar = document.createElement('div');
    bar.className = 'cx-downloads';
    bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:12px auto 18px;max-width:360px';
    const lang = document.documentElement.lang;
    const labels = lang.startsWith('en') ? ['Traditional Chinese','Simplified Chinese'] :
      lang.startsWith('ja') ? ['繁体字版を保存','簡体字版を保存'] :
      lang === 'zh-Hans' ? ['下载繁体版','下载简体版'] : ['下載繁體版','下載簡體版'];
    ['hant','hans'].forEach((version,i) => {
      const a = document.createElement('a');
      a.href = '/child-advocacy-site/assets/caixuan-20261229/' + version + '.mp4';
      a.download = 'Caixuan-00m43s-zh-' + (i ? 'Hans' : 'Hant') + '.mp4';
      a.style.cssText = 'flex:1 1 118px;display:flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:8px 5px;border-radius:12px 5px;color:white;text-decoration:none;text-align:center;font:700 14px/1.35 system-ui;background:' + (i ? '#89432e' : '#234a42');
      a.innerHTML = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>';
      const label = document.createElement('span');
      label.textContent = labels[i];
      if (lang.startsWith('zh')) label.dataset.hans = i ? '下载简体版' : '下载繁体版';
      a.append(label);
      a.title = (lang.startsWith('en') ? 'Download ' : '') + labels[i] + ' · MP4';
      a.setAttribute('aria-label',a.title);
      bar.append(a);
    });
    panel.append(bar);
  }
  function reveal() {
    play.hidden = true;
    video.controls = true;
  }
  play.addEventListener('click', () => {
    reveal();
    video.focus({preventScroll:true});
    video.play().catch(() => { video.controls = true; });
  });
  video.addEventListener('play', () => { reveal(); if (previous) previous.pause(); });
  if (previous) previous.addEventListener('play', () => video.pause());
  if (video.paused && !video.error) {
    video.controls = false;
    play.hidden = false;
  }
  video.addEventListener('error', reveal);
})();