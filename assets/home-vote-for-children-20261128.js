(() => {
  'use strict';
  const titles = {
    'zh-Hant': '為下一代投票：別讓孩子的未來只能靠運氣',
    'zh-Hans': '为下一代投票：别让孩子的未来只能靠运气',
    en: 'Vote with the next generation in mind',
    ja: '次世代を思って投票する',
  };
  const grid = document.querySelector('#home-latest-25-20261118 .home-latest-25-grid, [data-weekly-latest]');
  if (!grid) return;

  const root = '/child-advocacy-site/';
  const slug = 'vote-for-children-future-20261128';
  const locale = document.documentElement.lang;
  const title = titles[locale] || titles['zh-Hant'];
  const card = document.createElement('a');
  card.className = 'home-latest-25-card';
  card.href = root + 'news/' + slug + '/' + (titles[locale] && locale !== 'zh-Hant' ? locale + '/' : '');
  const image = document.createElement('img');
  image.src = root + 'assets/images/' + slug + '.jpg';
  image.alt = '';
  image.loading = 'lazy';
  const date = document.createElement('time');
  date.dateTime = '2026-11-28';
  date.textContent = '2026.11.28';
  const heading = document.createElement('strong');
  heading.textContent = title;
  card.append(image, date, heading);

  function insert() {
    if (grid.querySelector('a[href*="' + slug + '"]')) return;
    const next = [...grid.children].find((entry) => {
      const published = entry.querySelector('time')?.dateTime;
      return !published || published < date.dateTime;
    });
    grid.insertBefore(card, next || null);
  }

  insert();
  new MutationObserver(insert).observe(grid, { childList: true });
})();
