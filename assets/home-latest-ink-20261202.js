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
  // The first-render list already contains this article. Keep the featured
  // section below, but never insert a duplicate into the latest list.
  if (!list.querySelector('a[href*="' + slug + '"]')) {
    const hearingNotes = list.querySelector('[data-jiajia-appeal-notes]');
    if (hearingNotes) {
      hearingNotes.after(card);
    } else {
      list.prepend(card);
    }
  }
  const cardDate = card => card.dataset.dailyDate || card.querySelector('time')?.dateTime || '';
  const isPinnedNotes = card => card.querySelector('a[href*="chen-shangjie-appeal-issues-20261115"]') !== null;
  const orderLatest = (a, b) => Number(isPinnedNotes(b)) - Number(isPinnedNotes(a)) ||
    cardDate(b).localeCompare(cardDate(a));
  const ordered = [...list.children].sort(orderLatest);
  if (ordered.some((item, index) => list.children[index] !== item)) list.append(...ordered);
  [...list.children].slice(25).forEach((item) => item.remove());
  const extraCards = [...list.children].slice(5);
  extraCards.forEach((item) => { item.hidden = false; });
  button.setAttribute('aria-expanded', 'true');
  button.textContent = (lang === 'zh-Hans' && button.dataset.collapseHans) || button.dataset.collapse;

  const featuredCopy = {
    'zh-Hant': ['首頁置頂專題・二審旁聽', '庭期與旁聽資訊'],
    'zh-Hans': ['首页置顶专题・二审旁听', '庭期与旁听信息'],
    en: ['Featured · Appeal hearing', 'Hearing and public attendance details'],
    ja: ['注目記事・控訴審の傍聴', '期日と傍聴のご案内']
  };
  const [label, action] = featuredCopy[lang] || featuredCopy['zh-Hant'];
  const featured = document.createElement('section');
  featured.className = 'cpa-hearing-feature';
  featured.setAttribute('aria-label', label);
  const featuredLink = document.createElement('a');
  featuredLink.href = link.href;
  const posters = cover.cloneNode(true);
  posters.className = 'cpa-hearing-posters';
  posters.removeAttribute('style');
  const caption = document.createElement('span');
  const eyebrow = document.createElement('small');
  eyebrow.textContent = label;
  const headline = document.createElement('h2');
  headline.textContent = title;
  const read = document.createElement('span');
  read.textContent = action;
  caption.append(eyebrow, headline, read);
  featuredLink.append(posters, caption);
  featured.append(featuredLink);

  const style = document.createElement('style');
  style.textContent = `
    .cpa-hearing-feature{width:min(1440px,calc(100% - 32px));margin:20px auto;background:#38201c;color:#fff4d6}
    .cpa-hearing-feature>a{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);aspect-ratio:3.74/1;align-items:stretch;color:inherit;text-decoration:none}
    .cpa-hearing-posters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;min-height:0}
    .cpa-hearing-posters img{display:block;width:100%;height:100%;min-height:0;object-fit:cover}
    .cpa-hearing-feature>a>span:last-child{display:grid;box-sizing:border-box;min-height:0;align-content:center;padding:clamp(18px,2.5vw,35px)}
    .cpa-hearing-feature small{color:#f5cf73;font-weight:800}
    .cpa-hearing-feature h2{margin:.25em 0 .55em;color:#ffe34f;font:900 clamp(28px,4vw,58px)/1.16 Georgia,"Noto Serif TC",serif}
    .cpa-hearing-feature>a>span:last-child>span{display:inline-block;padding:8px 13px;border:1px solid #f5cf73}
    @media(max-width:760px){.cpa-hearing-feature>a{grid-template-columns:1fr;aspect-ratio:auto}.cpa-hearing-posters img{height:auto;aspect-ratio:1/1}.cpa-hearing-feature>a>span:last-child{padding:24px 20px}}
  `;
  document.head.append(style);

  const placeFeatured = () => {
    const target = document.querySelector('[data-who-was-deceived-home]') || section;
    if (target.previousElementSibling !== featured) target.before(featured);
  };
  placeFeatured();
  const main = document.querySelector('main') || document.body;
  const watchFeatured = new MutationObserver(placeFeatured);
  watchFeatured.observe(main, { childList: true, subtree: true });
  window.addEventListener('load', () => {
    placeFeatured();
    watchFeatured.disconnect();
  }, { once: true });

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
