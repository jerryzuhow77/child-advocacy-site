(() => {
  const g = window.gsap;
  if (!g || !window.IntersectionObserver) return;
  g.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const thread = document.querySelector('.thread path');
    const length = thread.getTotalLength();
    const draw = g.fromTo(thread, {strokeDasharray:length, strokeDashoffset:length},
      {strokeDashoffset:0, paused:true, ease:'none'});
    const update = () => {
      const bounds = thread.parentElement.getBoundingClientRect();
      draw.progress(g.utils.clamp(0, 1, (innerHeight - bounds.top) / bounds.height));
    };
    update();
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    g.from('.opening img', {opacity:0, duration:1.1});
    g.from('.opening h1 span', {y:10, opacity:0, duration:.85});
    const notes = g.utils.toArray('.letter .note');
    const reveals = new Map(notes.map(note => {
      const tl = g.timeline({paused:true});
      tl.from(note, {y:22, opacity:0, duration:.8, ease:'power2.out'});
      if (note.matches('.promise')) {
        tl.from(note.querySelector('strong'), {opacity:0, y:9, duration:1.55}, .3)
          .fromTo('.heart', {rotation:-10}, {rotation:8, duration:1.1, repeat:2, yoyo:true, ease:'sine.inOut'}, .1);
      }
      return [note, tl];
    }));
    const watch = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        reveals.get(entry.target).play();
        watch.unobserve(entry.target);
      }
    });
    notes.forEach(note => watch.observe(note));
    const chapters = new IntersectionObserver(entries => {
      for (const item of entries) if (item.isIntersecting) {
        chapters.unobserve(item.target);
        g.fromTo(item.target, {y:14,opacity:.4}, {y:0,opacity:1,duration:.65,clearProps:"transform,opacity"});
      }
    });
    document.querySelectorAll(".story-piece h3, .hills, .chapter span").forEach(el=>chapters.observe(el));
    return () => {
      watch.disconnect();
      chapters.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  });
})();
