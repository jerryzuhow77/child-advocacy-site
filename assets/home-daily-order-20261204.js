(() => {
  'use strict';
  const main = document.querySelector('main#main-content');
  if (!main) return;
  const latest = main.querySelector('#cpa-latest-cards');
  const edition = new URLSearchParams(location.search).get('lang');
  const language = ['en','ja'].includes(document.documentElement.lang) ? document.documentElement.lang :
    (edition === 'zh-Hans' || (edition !== 'zh-Hant' && (document.documentElement.lang === 'zh-Hans' || location.hostname === 'cn.globalprotectionwall.com')) ? 'zh-Hans' : 'zh-Hant');
  const titles = {
    'zh-Hant':'世間無奈，何以承受',
    'zh-Hans':'世间无奈，何以承受',
    en:'How can we bear what we cannot change?',
    ja:'どうにもならないこの世で、どう耐えればいいのか'
  };
  if (!document.getElementById('ny-memory') && latest && !latest.querySelector('[data-mother-letter]')) {
    const entry = document.createElement('li');
    entry.dataset.motherLetter = '';
    entry.dataset.dailyDate = '2026-12-15';
    entry.innerHTML = '<a><span class="cpa-latest-cover" aria-hidden="true"><img width="1536" height="1024" loading="lazy" decoding="async" alt=""></span><span class="cpa-latest-copy"><time datetime="2026-12-15">2026.12.15</time><strong></strong></span></a>';
    entry.querySelector('a').href = language === 'zh-Hans'
      ? 'https://cn.globalprotectionwall.com/child-advocacy-site/news/kaikai-mother-20261215/zh-Hans/'
      : '/child-advocacy-site/news/kaikai-mother-20261215/' + (language === 'zh-Hant' ? '' : language + '/');
    entry.querySelector('img').src = '/child-advocacy-site/assets/images/kaikai-mother-20261215.webp?v=a955e8b';
    entry.querySelector('strong').textContent = titles[language];
    latest.prepend(entry);
    while (latest.children.length > 25) latest.lastElementChild.remove();
  }
  const legacy = '.panorama-sleigh,.winter-hero-sleigh,.winter-top-sleigh,.winter-lost-sleigh,#cpa-direct-luxe-sleigh,.cpa-global-sleigh';
  const byDate = (a, b) => b.dataset.dailyDate.localeCompare(a.dataset.dailyDate);
  const cardDate = card => card.dataset.dailyDate || card.querySelector('time')?.dateTime || '';
  const isPinnedNotes = card => card.querySelector('a[href*="chen-shangjie-appeal-issues-20261115"]') !== null;
  const priority = card => Number(isPinnedNotes(card));
  const orderLatest = (a, b) => priority(b) - priority(a) ||
    cardDate(b).localeCompare(cardDate(a));
  const update = () => {
    const hero = main.querySelector(':scope > #ny-hero, :scope > .ink-scroll-hero.editorial-hero');
    if (hero && main.firstElementChild !== hero) main.prepend(hero);
    const briefs = [...main.querySelectorAll(':scope > [data-daily-brief][data-daily-date]')];
    briefs.sort(byDate);
    // Keep the Christmas letter between the mother's story and the film, including after a re-sort.
    const mother = briefs.findIndex(section => section.id === 'mother-feature');
    const memorial = main.querySelector(':scope > #kaikai-film');
    if (mother >= 0 && memorial) briefs.splice(mother + 1, 0, memorial);
    const rainbow = main.querySelector(':scope > #rainbow-kai');
    if (mother >= 0 && memorial && rainbow) briefs.splice(mother + 2, 0, rainbow);
    // Insert the short film before the rainbow section on every sort.
    const shortFilm = main.querySelector(':scope > #caixuan-film');
    if (mother >= 0 && memorial && shortFilm) briefs.splice(mother + 2, 0, shortFilm);
    const letter = main.querySelector(':scope > #eve-letter');
    if (mother >= 0 && letter) briefs.splice(mother + 1, 0, letter);
    let previous = document.getElementById('ny-memory') || hero;
    for (const brief of briefs) {
      if (!previous) break;
      if (previous.nextElementSibling !== brief) previous.after(brief);
      previous = brief;
    }
    if (latest) {
      const cards = [...latest.children].sort(orderLatest);
      let next = latest.firstElementChild;
      for (const card of cards) {
        if (card !== next) latest.insertBefore(card, next);
        next = card.nextElementSibling;
      }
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
  if (latest) observer.observe(latest, {childList: true});
  document.addEventListener('DOMContentLoaded', update, {once: true});
  addEventListener('load', update, {once: true});
})();
