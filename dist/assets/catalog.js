(() => {
  const section = document.getElementById('departments');
  const search = section.querySelector('#product-search');
  const clear = section.querySelector('.clear-search');
  const empty = section.querySelector('.no-matches');
  const status = section.querySelector('#filter-status');
  const filters = [...section.querySelectorAll('.filter')];
  const cards = [...section.querySelectorAll('.product')];
  const index = cards.map(card =>
    (card.querySelector('h3').textContent + ' ' + card.dataset.keywords).toLowerCase()
  );
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let category = 'All';
  let visible = cards;

  function update() {
    const terms = search.value.toLowerCase().split(/[\s,&]+/).filter(Boolean);
    clear.hidden = !search.value;
    const results = cards.filter((card, i) =>
      (category === 'All' || card.dataset.category === category) &&
      terms.every(term => index[i].includes(term))
    );

    // Avoid replaying the entrance on each keystroke if matches haven't changed.
    if (results.length === visible.length && results.every((card, i) => visible[i] === card)) return;
    visible = results;
    cards.forEach(card => { card.hidden = !results.includes(card); });
    empty.hidden = results.length > 0;
    status.textContent = results.length
      ? results.length + (results.length === 1 ? ' product group shown.' : ' product groups shown.')
      : 'No matching products. Try another item or browse all departments.';

    if (reducedMotion.matches) return;
    results.forEach((card, i) => {
      card.animate([
        { opacity: 0.25, translate: '0 16px', scale: 0.97 },
        { opacity: 1, translate: '0 0', scale: 1 }
      ], { duration: 410, delay: i * 45, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    });
  }

  function selectFilter(button) {
    category = button.dataset.filter;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    update();
  }

  filters.forEach(button => button.addEventListener('click', () => selectFilter(button)));
  search.addEventListener('input', update);
  clear.addEventListener('click', () => {
    search.value = '';
    update();
    search.focus();
  });
  empty.querySelector('button').addEventListener('click', () => {
    search.value = '';
    selectFilter(filters[0]);
    search.focus();
  });
  section.querySelector('.catalog-tools').hidden = false;
  update();
})();
