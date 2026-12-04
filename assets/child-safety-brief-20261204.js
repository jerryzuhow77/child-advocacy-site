(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap) return;
  gsap.from('.lead figure', {y: 12, opacity: .72, duration: .48, clearProps: 'transform,opacity'});
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      gsap.from(entry.target, {y: 9, opacity: .82, duration: .32, clearProps: 'transform,opacity'});
      observer.unobserve(entry.target);
    }
  }, {threshold: .15});
  document.querySelectorAll('.paper').forEach((panel) => observer.observe(panel));
})();
