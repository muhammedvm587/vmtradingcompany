(() => {
  const hero = document.querySelector('#home');
  const firstLine = hero.querySelector('#hero-line-one');
  const secondLine = hero.querySelector('#hero-line-two');
  const description = hero.querySelector('#hero-description');
  const toggle = hero.querySelector('#motion-toggle');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stories = [
    [firstLine.textContent, secondLine.textContent, description.textContent],
    ['Stock your shop', 'before the rush.', 'Running low on snacks or soft drinks? Tell us how many cases you need and we’ll check stock and prices.'],
    ['Tea break?', 'Bring the biscuits.', 'Pick up tea, coffee and biscuits for your kitchen or stock the tea counter at your shop. Ask us about pack sizes.'],
    ['Cooking for 50?', 'Start with the rice.', 'Tell us what’s on the menu. We’ll quote bulk prices for the rice, spices and cooking oil on your list.'],
    ['Send us your list.', 'Collect at 5th Mile.', 'Share your order on WhatsApp. We’ll confirm prices, availability and a time to collect it in Mananthavady.'],
    ['Fresh out of oil?', 'Choose a pack size.', 'Need a bottle for home or a case for your restaurant? Ask us which cooking oils are on the shelf today.'],
    ['Guests coming?', 'Chill the drinks.', 'Choose juices and soft drinks for the whole gathering. Message us for prices by the bottle or by the case.'],
    ['One shopping list', 'for every room.', 'Add soap, laundry detergent and cleaning supplies to your grocery order and collect everything in one visit.'],
    ['A Wayanad grocer', 'since 1976.', 'We’ve worked directly with mills and brands for 50 years. Visit 5th Mile for groceries in bulk or by the pack.'],
    ['School tomorrow?', 'Pack a little snack.', 'Pick up biscuits, snacks and juice for the week’s lunch boxes. Ask us which small packs are available today.'],
    ['Stock the pantry', 'for the month.', 'How much rice, flour and dal does your family use? Send us your usual quantities for a monthly grocery quote.'],
    ['Your next curry', 'starts here.', 'Check your spice tins before you shop. Send us the spices you need and we’ll share pack sizes and prices.']
  ];

  const scene = hero.querySelector('.basket-scene');
  const controls = hero.querySelector('.story-controls');
  const number = controls.querySelector('.story-number');
  const track = controls.querySelector('.story-track');
  const announce = controls.querySelector('[role="status"]');
  const sun = scene.querySelector('.market-sun');
  const layer = scene.querySelector('.basket-layer');
  const colors = ['#ffcf5c', '#ffc392', '#cadd94', '#ffd26c'];
  const pad = n => String(n).padStart(2, '0');
  let current = 0;
  let paused = false;
  let visible = true;
  let timer;
  let entrances = [];

  // Let the longest description set the height, even when text is enlarged.
  for (const [, , detail] of stories) {
    const size = document.createElement('span');
    size.className = 'sizer';
    size.setAttribute('aria-hidden', 'true');
    size.textContent = detail;
    description.parentElement.append(size);
  }

  function arrive(initial, direction) {
    entrances.forEach(a => a.cancel());
    entrances = [];
    if (preference.matches) return;
    function animate(el, frames, duration, delay = 0) {
      entrances.push(el.animate(frames, {
        duration, delay, easing: 'cubic-bezier(.2,.8,.22,1)', fill: 'backwards'
      }));
    }

    [firstLine, secondLine].forEach((line, i) => {
      animate(line, [
        {opacity:0, clipPath:'inset(0 -8% 98%)', transform:'translateY(55%) rotate(3deg)'},
        {opacity:1, clipPath:'inset(-20% -8% -24%)', transform:'none'}
      ], 720, i * 95);
    });
    animate(description, [{opacity:0, translate:'0 14px'}, {opacity:1, translate:'0 0'}], 520, 180);
    animate(layer, [
      {transform:initial ? 'translateY(-35%) rotate(-14deg) scale(.58)' : 'none', opacity:initial ? 0 : 1},
      {transform:'translateY(-5%) rotate(' + direction*4 + 'deg) scale(1.04)', opacity:1, offset:.42},
      {transform:'translateY(1.5%) rotate(-1deg) scale(.99)', offset:.74},
      {transform:'none'}
    ], initial ? 1250 : 910);
    animate(scene.querySelector('.harvest'), [
      {transform:'scale(.56) rotate(-13deg)', opacity:0},
      {transform:'scale(1.04) rotate(2deg)', opacity:1, offset:.7},
      {transform:'none', opacity:1}
    ], 990, 80);
    animate(sun, [{scale:initial ? '.15' : '.88'}, {scale:'1'}], 850);
    if (initial) {
      animate(scene.querySelector('.anniversary-seal'), [
        {scale:0, rotate:'-100deg'}, {scale:1.14, rotate:'14deg', offset:.7}, {scale:1, rotate:'0deg'}
      ], 740, 320);
    }
  }

  function sync() {
    clearTimeout(timer);
    const stopped = paused || preference.matches || !visible || document.hidden;
    hero.classList.toggle('motion-paused', stopped);
    toggle.hidden = preference.matches;
    const label = paused ? 'Play homepage animation' : 'Pause homepage animation';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    if (stopped) {
      entrances.forEach(a => a.cancel());
    } else {
      timer = setTimeout(() => display(1), 8500);
    }
  }

  function display(direction, manual = false) {
    current = (current + direction + stories.length) % stories.length;
    const [first, second, detail] = stories[current];
    firstLine.textContent = first;
    secondLine.textContent = second;
    description.textContent = detail;
    number.textContent = pad(current + 1);
    track.style.setProperty('--position', (current + 1) / stories.length);
    sun.style.backgroundColor = colors[current % colors.length];
    if (manual) announce.textContent = first + ' ' + second + ' ' + detail;
    sync();
    arrive(direction === 0, direction || 1);
  }

  controls.hidden = false;
  controls.querySelector('.story-total').textContent = pad(stories.length);
  controls.querySelector('#previous-story').addEventListener('click', () => display(-1, true));
  controls.querySelector('#next-story').addEventListener('click', () => display(1, true));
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

  // Keep the text and controls still while the illustrated layers follow the pointer.
  scene.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || paused || preference.matches) return;
    const rect = scene.getBoundingClientRect();
    scene.style.setProperty('--x', (event.clientX - rect.left) / rect.width - .5);
    scene.style.setProperty('--y', (event.clientY - rect.top) / rect.height - .5);
  });
  scene.addEventListener('pointerleave', () => {
    scene.style.removeProperty('--x');
    scene.style.removeProperty('--y');
  });
  display(0);
})();
