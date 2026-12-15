(() => {
  'use strict';
  const folio = document.querySelector('.folio');
  if (!folio) return;
  // Use the existing bylines, original story URLs, times and chapter illustrations.
  function arrangeClosing() {
    const letter = document.querySelector('main > .letter');
    const oldLinks = letter?.querySelector('#interviews');
    const navigation = letter?.querySelector('.source');
    const links = [...(oldLinks?.querySelectorAll('a') || [])];
    const bylines = [...folio.querySelectorAll('.meta')];
    if (!navigation || links.length !== 2 || bylines.length !== 2 || folio.querySelector('#encouragement')) return;

    const lang = document.documentElement.lang;
    const isChinese = lang.startsWith('zh');
    const copy = {
      'zh-Hant': ['給剴媽的話','剴媽，妳不孤單。','我們陪妳，一起記得剴剴。','護童行動聯盟','新聞來源','《太報》記者','2026 年 12 月 15 日'],
      'zh-Hans': ['给剀妈的话','剀妈，你不孤单。','我们陪你，一起记得剀剀。','护童行动联盟','新闻来源','《太报》记者','2026 年 12 月 15 日'],
      en: ['For Kai-Kai’s mother','You are not alone.','We’re here with you, remembering Kai-Kai.','Child Protection Action Alliance','News sources','TaiSounds · ','December 15, 2026','Read the English adaptation'],
      ja: ['剴剴のお母さんへ','ひとりじゃないですよ。','私たちも一緒に、剴剴のことをずっと覚えています。','子ども保護行動連盟','記事の出典','『太報』','2026年12月15日','日本語で読む']
    }[lang];
    if (!copy) return;

    const make = (tag, cls, label) => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      if (label) el.textContent = label;
      return el;
    };
    const message = make('section','solidarity');
    message.id = 'encouragement';
    const art = make('div','letter-art');
    art.setAttribute('aria-hidden','true');
    const thread = folio.querySelector('.chap .thread')?.cloneNode(true);
    const envelope = make('i','illus');
    envelope.style.setProperty('--x','66.66667%');
    envelope.style.setProperty('--y','0%');
    if (thread) art.append(thread);
    art.append(envelope);
    const title = make('h2','',copy[1]);
    title.id = 'support-title';
    message.setAttribute('aria-labelledby',title.id);
    message.append(art,title,make('p','',copy[2]),make('div','signed',copy[3]));

    const sources = make('section','credits');
    sources.id = 'interviews';
    const heading = make('h2','',copy[4]);
    heading.id = 'credit-heading';
    sources.setAttribute('aria-labelledby',heading.id);
    const line = make('div','credit-line');
    const author = bylines[0].querySelector('i')?.nextSibling?.textContent.trim() || '';
    const date = make('time','',copy[6]);
    date.dateTime = bylines[0].querySelector('time').dateTime.slice(0,10);
    line.append(make('span','',copy[5]+author+(lang==='ja'?'記者':'')),date);
    sources.append(heading,line);
    for (const link of links) {
      const label = link.querySelector('span')?.textContent || '';
      const description = link.textContent.slice(label.length).replace(/\s*↗\s*$/,'');
      const icon = make('span','outbound','↗');
      icon.setAttribute('aria-hidden','true');
      link.className='news-link';
      link.replaceChildren(make('span','edition',label),make('span','link-title',description),icon);
      sources.append(link);
    }
    oldLinks.remove();
    letter.querySelectorAll('.reference, .story-intro p, .hills').forEach(el => el.remove());
    if (isChinese) {
      letter.replaceChildren(navigation);
      const anchor = make('span');
      anchor.id='chapters';
      message.prepend(anchor);
      for (const link of folio.querySelectorAll('a[href="#chapters"]')) {
        link.href='#encouragement';
        link.textContent=copy[0]+' ↓';
      }
    } else {
      const translation = make('details');
      translation.id='translation';
      translation.append(make('summary','',copy[7]));
      for (const child of [...letter.children]) if (child !== navigation) translation.append(child);
      letter.prepend(translation);
      document.addEventListener('change', event => {
        if (!event.target.matches('.cpa-chapter-select')) return;
        const target = document.getElementById(event.target.value);
        if (target && translation.contains(target)) translation.open=true;
      },true);
    }
    for (const toc of folio.querySelectorAll('.cover details')) {
      const sourceLink = make('a','',copy[4]+' ↓');
      sourceLink.href='#interviews';
      toc.append(sourceLink);
    }
    folio.querySelectorAll('.meta a').forEach(link=>link.replaceWith(make('span','',link.textContent.replace(/\s*↗\s*$/,''))));
    folio.querySelectorAll('.endnote > a,.lower .divider,.lower .endnote').forEach(el=>el.remove());
    for (const el of folio.querySelectorAll('[data-pdf-page]')) el.removeAttribute('data-pdf-page');
    folio.append(message,sources);
  }
  arrangeClosing();

  for (const button of folio.querySelectorAll('[aria-controls]')) {
    const toc = document.getElementById(button.getAttribute('aria-controls'));
    if (!toc) continue;
    button.addEventListener('click', () => {
      toc.open = !toc.open;
      if (toc.open) {
        toc.querySelector('summary').focus({preventScroll:true});
        toc.scrollIntoView({block:'start'});
      }
    });
    toc.addEventListener('toggle', () => button.setAttribute('aria-expanded', String(toc.open)));
  }
  // Old chapter links still take readers to the corresponding original passage.
  const translated = document.querySelector('#translation');
  const topics = ['s1-4','s1-4','s1-5','s1-5','s1-6','s2-2','s1-8','s1-9','s1-11','s1-10','s2-3','s1-1'];
  const deepLink = () => {
    const id = location.hash.slice(1);
    if (translated) {
      const target = document.getElementById(id);
      if (target && translated.contains(target) && target !== translated && !translated.open) {
        translated.open = true;
        target.scrollIntoView();
      }
      return;
    }
    const legacy = id.match(/^(?:part|memory)-(\d+)$/);
    if (legacy && topics[Number(legacy[1])-1]) {
      document.getElementById(topics[Number(legacy[1])-1])?.scrollIntoView();
    }
  };
  if (translated) document.querySelectorAll('a[href="#chapters"]').forEach(a => {
    a.addEventListener('click', () => { translated.open = true; });
  });
  addEventListener('hashchange', deepLink);
  deepLink();
  const line = document.getElementById('readout');
  const read = () => {
    const doc = document.documentElement;
    line.style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / Math.max(1,doc.scrollHeight - innerHeight))) + ')';
  };
  addEventListener('scroll', read, {passive:true});
  addEventListener('resize', read);
  read();
  const g = window.gsap;
  if (!g || !window.IntersectionObserver) return;
  g.matchMedia().add('(prefers-reduced-motion: no-preference)', context => {
    context.add('show', el => {
      const target = el.matches('.chap') ? el.querySelector('.illus') : el;
      g.from(target, {y:13,opacity:.35,duration:.85,ease:'power2.out',clearProps:'transform,opacity'});
      const tag = el.querySelector('.tag, .heart');
      if (tag) g.from(tag, {rotation:9, duration:1.7, ease:'elastic.out(1,.65)',clearProps:'transform'});
      const paths = el.querySelectorAll('.thread path,.lace path');
      paths.forEach((path,index) => {
        if (index) {
          g.from(path, {opacity:0, delay:.85, duration:.55, clearProps:'opacity'});
        } else {
          const length = path.getTotalLength();
          g.fromTo(path, {strokeDasharray:length,strokeDashoffset:length},
            {strokeDashoffset:0,duration:el.matches('.dialogue') ? 2.8 : 1.45,ease:'power1.inOut',clearProps:'strokeDasharray,strokeDashoffset'});
        }
      });
    });
    const watch = new IntersectionObserver(entries => {
      for (const item of entries) if (item.isIntersecting) {
        watch.unobserve(item.target);
        context.show(item.target);
      }
    });
    document.querySelectorAll('.solidarity .letter-art, .solidarity h2, .solidarity p, .folio .name, .folio .dialogue, .folio .q, .folio .sent, .folio .chap, .folio .overlook, .letter .note, .story-piece h3, .letter .hills').forEach(el=>watch.observe(el));
    return () => watch.disconnect();
  });
})();
