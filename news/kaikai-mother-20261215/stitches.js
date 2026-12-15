(() => {
  'use strict';
  const folio = document.querySelector('.folio');
  if (!folio) return;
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
    document.querySelectorAll('.folio .name, .folio .dialogue, .folio .q, .folio .sent, .folio .chap, .folio .overlook, .letter .note, .story-piece h3, .letter .hills').forEach(el=>watch.observe(el));
    return () => watch.disconnect();
  });
})();
