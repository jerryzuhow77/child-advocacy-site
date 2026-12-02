(() => {
  'use strict';
  const mount = () => {
    const styleId = 'cpa-home-sleigh-guard-style';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `
        #cpa-direct-luxe-sleigh,.cpa-global-sleigh{display:none!important}
        #cpa-home-sleigh{position:fixed;z-index:90;pointer-events:none;left:-16vw;top:9vh;width:min(62vw,520px);will-change:transform}
        #cpa-home-sleigh img{display:block;width:100%;height:auto}
        #cpa-home-sleigh:not([data-reduced-motion="true"]){animation:cpa-home-sleigh-flight 24s cubic-bezier(.42,0,.28,1) infinite}
        @keyframes cpa-home-sleigh-flight{
          0%,8%{transform:translate3d(0,0,0) rotate(3deg)}
          39%{transform:translate3d(125vw,16vh,0) rotate(-4deg)}
          45%{transform:translate3d(-82vw,55vh,0) rotate(-5deg)}
          78%{transform:translate3d(105vw,30vh,0) rotate(4deg)}
          100%{transform:translate3d(-16vw,0,0) rotate(3deg)}
        }
        @media(max-width:700px){#cpa-home-sleigh{width:78vw;left:-29vw;top:12vh}}
        @media(prefers-reduced-motion:reduce){#cpa-home-sleigh{animation:none;opacity:.86}}
      `;
      document.head.append(style);
    }
    document.querySelectorAll('#cpa-direct-luxe-sleigh,.cpa-global-sleigh').forEach(el => el.remove());
    let sleigh = document.getElementById('cpa-home-sleigh');
    if (!sleigh) {
      sleigh = document.createElement('div');
      sleigh.id = 'cpa-home-sleigh';
      sleigh.setAttribute('aria-hidden', 'true');
      sleigh.innerHTML = '<img src="/child-advocacy-site/assets/images/luxe-free-flying-reindeer-sleigh.png" alt="">';
      document.body.append(sleigh);
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) sleigh.dataset.reducedMotion = 'true';
  };
  const start = () => {
    mount();
    const observer = new MutationObserver(mount);
    observer.observe(document.body, {childList:true, subtree:true});
    setTimeout(() => observer.disconnect(), 12000);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start, {once:true}) : start();
})();
