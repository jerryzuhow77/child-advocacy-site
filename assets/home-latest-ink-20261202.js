(() => {
  const section = document.querySelector('.cpa-latest-edition');
  const list = section?.querySelector('.cpa-latest-cards');
  const button = section?.querySelector('button');
  if (!list || !button) return;

  const titles = {
    'zh-Hant': '他離開時，只有兩瓶奶陪伴',
    'zh-Hans': '他离开时，只有两瓶奶陪伴',
    en: 'When he left, two bottles of milk were all he had',
    ja: '彼が去る時、そばにあったのは二本のミルクだけ'
  };
  const requested = new URLSearchParams(location.search).get('lang');
  const lang = requested === 'zh-Hans' || requested === 'zh-Hant'
    ? requested : document.documentElement.lang;
  const title = titles[lang] || titles['zh-Hant'];
  const root = '/child-advocacy-site/';
  const slug = 'two-milk-bottles-hearing-20261208';
  const article = root + 'news/' + slug + '/';
  const card = document.createElement('li');
  const link = document.createElement('a');
  const suffix = ['zh-Hans', 'en', 'ja'].includes(lang) ? lang + '/' : '';
  link.href = lang === 'zh-Hans' ? 'https://cn.globalprotectionwall.com' + article + suffix : article + suffix;
  const cover = document.createElement('span');
  cover.className = 'cpa-latest-cover';
  cover.setAttribute('aria-hidden', 'true');
  Object.assign(cover.style, { display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', background: '#eee4d0' });
  for (const version of ['a', 'b']) {
    const poster = document.createElement('img');
    poster.src = root + 'assets/images/' + slug + '-' + version + '.jpg';
    poster.alt = '';
    poster.loading = 'lazy';
    poster.style.width = '100%';
    cover.append(poster);
  }
  const copy = document.createElement('span');
  copy.className = 'cpa-latest-copy';
  const date = document.createElement('time');
  date.dateTime = '2026-12-02';
  date.textContent = '2026.12.02';
  const heading = document.createElement('strong');
  heading.textContent = title;
  copy.append(date, heading);
  link.append(cover, copy);
  card.append(link);
  list.prepend(card);
  [...list.children].slice(25).forEach((item) => item.remove());
  const extraCards = [...list.children].slice(5);
  extraCards.forEach((item) => { item.hidden = true; });

  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'false';
    const hans = document.documentElement.lang === 'zh-Hans';
    extraCards.forEach((item) => { item.hidden = !expanded; });
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded
      ? (hans ? button.dataset.collapseHans : button.dataset.collapse)
      : (hans ? button.dataset.expandHans : button.dataset.expand);
    if (expanded) extraCards[0]?.querySelector('a')?.focus();
  });
})();
