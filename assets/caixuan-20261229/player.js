(() => {
  'use strict';
  const root = document.getElementById('caixuan-film');
  if (!root) return;
  const video = root.querySelector('video');
  const play = root.querySelector('button');
  const previous = document.querySelector('#kaikai-film video');
  if (document.documentElement.lang === 'zh-Hans' && video.dataset.hansSrc && video.getAttribute('src') !== video.dataset.hansSrc) video.src = video.dataset.hansSrc;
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