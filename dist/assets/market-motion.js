(() => {
  const hero = document.querySelector('#home');
  const heading = hero.querySelector('h1');
  const firstLine = hero.querySelector('#hero-line-one');
  const secondLine = hero.querySelector('#hero-line-two');
  const description = hero.querySelector('#hero-description');
  const toggle = hero.querySelector('#motion-toggle');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stories = [
    [firstLine.textContent, secondLine.textContent, description.textContent],
    ['Restock your shop', 'before the rush.', 'Running low on snacks or soft drinks? Tell us how many cases you need and we’ll check stock and prices.'],
    ['Tea break?', 'Bring the biscuits.', 'Pick up tea, coffee and biscuits for your kitchen or stock the tea counter at your shop. Ask us about pack sizes.'],
    ['Cooking for 50?', 'Start with the rice.', 'Tell us what’s on the menu. We’ll quote bulk prices for the rice, spices and cooking oil on your list.'],
    ['Send us your list.', 'Pick up at 5th Mile.', 'Share your order on WhatsApp. We’ll confirm prices, availability and a time to collect it in Mananthavady.'],
    ['Fresh out of oil?', 'Pick your pack size.', 'Need a bottle for home or a case for your restaurant? Ask us which cooking oils are on the shelf today.'],
    ['Guests coming?', 'Chill the drinks.', 'Choose juices and soft drinks for the whole gathering. Message us for prices by the bottle or by the case.'],
    ['One shopping list', 'for the whole home.', 'Add soap, laundry detergent and cleaning supplies to your grocery order and collect everything in one visit.'],
    ['A Wayanad grocer', 'since 1976.', 'We’ve worked directly with mills and brands for 50 years. Visit us at 5th Mile for everyday groceries in bulk or by the pack.'],
    ['School tomorrow?', 'Pack a little snack.', 'Pick up biscuits, snacks and juice for the week’s lunch boxes. Ask us which small packs are available today.'],
    ['Stock the pantry', 'for the month.', 'How much rice, flour and dal does your family use? Send us your usual quantities for a monthly grocery quote.'],
    ['Your next curry', 'starts here.', 'Check your spice tins before you shop. Send us the spices you need and we’ll share pack sizes and prices.']
  ];

  // Use one shuffled rotation for page loads and the typing loop in this tab.
  const rotationKey = 'vm.hero.rotation.v1';
  const indices = stories.map((_, index) => index);
  let remaining = [];
  let previous = -1;
  let opening = -1;
  try {
    const saved = JSON.parse(sessionStorage.getItem(rotationKey));
    if (Array.isArray(saved?.remaining)) {
      remaining = indices.filter(index => saved.remaining.includes(index));
      previous = saved.previous;
      opening = saved.opening;
    }
  } catch { /* The rotation also works in memory when storage is disabled. */ }

  function nextStory(onLoad = false) {
    if (!remaining.length) remaining = indices.slice();
    let choices = remaining.filter(index => index !== previous && (!onLoad || index !== opening));
    if (!choices.length) choices = indices.filter(index => index !== previous && index !== opening);
    const choice = choices[Math.floor(Math.random() * choices.length)];
    remaining = remaining.filter(index => index !== choice);
    previous = choice;
    if (onLoad) opening = choice;
    try {
      sessionStorage.setItem(rotationKey, JSON.stringify({ remaining, previous, opening }));
    } catch { /* Keep showing the messages even in storage-restricted browsers. */ }
    return choice;
  }

  // Size the stage from the fully wrapped messages so the buttons stay in place.
  function reserveSpace(parent, text, classes) {
    const copy = document.createElement('span');
    copy.className = 'sizer ' + classes;
    copy.setAttribute('aria-hidden', 'true');
    copy.textContent = text;
    parent.append(copy);
  }
  for (const [first, second, detail] of stories) {
    reserveSpace(heading, first, 'headline-line line-one');
    reserveSpace(heading, second, 'headline-line accent-line line-two');
    reserveSpace(description.parentElement, detail, '');
  }

  let story = nextStory(true);
  let characters = 0;
  let erasing = false;
  let timer;
  let paused = false;
  let visible = true;

  function paint(caret) {
    const [first, second, detail] = stories[story];
    const onFirst = characters <= first.length;
    firstLine.textContent = first.slice(0, characters);
    secondLine.textContent = second.slice(0, Math.max(0, characters - first.length));
    firstLine.classList.toggle('typing-caret', caret && onFirst);
    secondLine.classList.toggle('typing-caret', caret && !onFirst);
    if (description.textContent !== detail) {
      description.textContent = detail;
      description.classList.add('new-description');
      heading.setAttribute('aria-label', first + ' ' + second);
    }
  }

  function length() {
    return stories[story][0].length + stories[story][1].length;
  }

  function tick() {
    characters += erasing ? -1 : 1;
    let delay = erasing ? 16 : 43;
    if (characters === length()) {
      paint(false);
      erasing = true;
      delay = 5400;
    } else if (characters === 0) {
      story = nextStory();
      erasing = false;
      paint(true);
      delay = 50;
    } else {
      paint(true);
      if (!erasing && characters === stories[story][0].length) delay = 160;
    }
    timer = window.setTimeout(tick, delay);
  }

  function sync() {
    window.clearTimeout(timer);
    const reduced = preference.matches;
    toggle.hidden = reduced;
    hero.classList.toggle('motion-paused', paused || reduced);
    hero.classList.toggle('motion-offscreen', !visible || document.hidden);
    hero.classList.toggle('type-active', !paused && !reduced);
    const label = paused ? 'Play homepage animation' : 'Pause homepage animation';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    if (paused || reduced) {
      characters = length();
      erasing = true;
      paint(false);
    } else if (visible && !document.hidden) {
      paint(characters !== length());
      timer = window.setTimeout(tick, characters === length() ? 5400 : 53);
    }
  }

  description.addEventListener('animationend', () => description.classList.remove('new-description'));
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  preference.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting) return;
      visible = entry.isIntersecting;
      sync();
    }).observe(hero);
  }
  sync();
})();
