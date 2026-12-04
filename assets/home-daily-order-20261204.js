(() => {
  'use strict';
  const main = document.querySelector('main#main-content');
  if (!main) return;
  const legacy = '.panorama-sleigh,.winter-hero-sleigh,.winter-top-sleigh,.winter-lost-sleigh,#cpa-direct-luxe-sleigh,.cpa-global-sleigh';
  const update = () => {
    const hero = main.querySelector(':scope > .ink-scroll-hero.editorial-hero');
    if (hero && main.firstElementChild !== hero) main.prepend(hero);
    const briefs = [...main.querySelectorAll(':scope > [data-daily-brief][data-daily-date]')];
    briefs.sort((a, b) => b.dataset.dailyDate.localeCompare(a.dataset.dailyDate));
    let previous = hero;
    for (const brief of briefs) {
      if (!previous) break;
      if (previous.nextElementSibling !== brief) previous.after(brief);
      previous = brief;
    }
    const query = new URLSearchParams(location.search).get('lang');
    const hans = query === 'zh-Hans' || (query !== 'zh-Hant' && (document.documentElement.lang === 'zh-Hans' || location.hostname === 'cn.globalprotectionwall.com'));
    for (const localized of document.querySelectorAll('[data-cpa-daily-copy-hans]')) {
      const link = localized.closest('a');
      const alternate = localized.dataset.hrefHans;
      if (link && alternate) link.href = hans ? alternate : localized.dataset.hrefHant;
      for (const field of localized.querySelectorAll('[data-daily-hans][data-daily-hant]')) {
        const value = hans ? field.dataset.dailyHans : field.dataset.dailyHant;
        if (field.textContent !== value) field.textContent = value;
      }
    }
    for (const node of document.querySelectorAll(legacy)) {
      node.getAnimations?.().forEach((animation) => animation.cancel());
      window.gsap?.killTweensOf(node);
      node.remove();
    }
  };
  update();
  const observer = new MutationObserver(update);
  observer.observe(main, {childList: true});
  observer.observe(document.body, {childList: true});
  document.addEventListener('DOMContentLoaded', update, {once: true});
  addEventListener('load', update, {once: true});
})();
