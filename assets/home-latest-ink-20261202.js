(() => {
  const section = document.querySelector('.cpa-latest-edition');
  if (!section) return;

  const button = section.querySelector('button');
  const extraCards = [...section.querySelectorAll('li[hidden]')];
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'false';
    const hans = document.documentElement.lang === 'zh-Hans';
    extraCards.forEach((card) => { card.hidden = !expanded; });
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded
      ? (hans ? button.dataset.collapseHans : button.dataset.collapse)
      : (hans ? button.dataset.expandHans : button.dataset.expand);
    if (expanded) extraCards[0]?.querySelector('a')?.focus();
  });
})();
