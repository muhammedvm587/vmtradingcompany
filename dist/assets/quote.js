(() => {
  const form = document.querySelector('#quote-form');
  const steps = document.querySelector('.request-steps');
  const ready = document.querySelector('#ready');
  const preview = document.querySelector('#request-preview');
  const send = document.querySelector('#send-request');
  const { requestType, department, place, phone, items, name, business } = form.elements;

  function updatePlaceRequirement() {
    place.required = requestType.value === 'pickup';
    document.querySelector('#place-optional').hidden = place.required;
    place.setCustomValidity('');
  }
  requestType.addEventListener('change', updatePlaceRequirement);
  updatePlaceRequirement();

  function showReview(reviewing) {
    ready.hidden = !reviewing;
    form.hidden = reviewing;
    steps.querySelector('[aria-current]').removeAttribute('aria-current');
    steps.children[reviewing ? 1 : 0].setAttribute('aria-current', 'step');
  }

  function focusStep(selector) {
    document.querySelector(selector).focus({preventScroll:true});
    document.querySelector('#quote').scrollIntoView({block:'start'});
  }

  // Preserve entered details when the visitor returns to browse more departments.
  for (const link of document.querySelectorAll('.pickup-link, .price-link')) {
    link.addEventListener('click', () => {
      const product = link.closest('.product');
      requestType.value = product ? 'quote' : 'pickup';
      if (product) department.value = product.dataset.category;
      updatePlaceRequirement();
      showReview(false);
    });
  }
  document.querySelector('#edit-request').addEventListener('click', () => {
    showReview(false);
    focusStep('#quote-title');
  });

  for (const field of [phone, place, items, name]) {
    field.addEventListener('input', () => field.setCustomValidity(''));
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const number = phone.value.trim();
    const digits = number.replace(/\D/g, '');
    if (!name.value.trim()) name.setCustomValidity('Enter your name.');
    if (place.required && !place.value.trim()) place.setCustomValidity('Enter your town or locality.');
    if (!/^\+?[0-9\s().-]+$/.test(number) || digits.length < 7 || digits.length > 15) {
      phone.setCustomValidity('Enter a phone number with 7 to 15 digits.');
    }
    if (!items.value.trim()) items.setCustomValidity('Add an item or a short message.');
    if (!form.reportValidity()) return;

    const greeting = requestType.value === 'pickup'
      ? 'Hello! I’d like to order the items below for pickup at 5th Mile. Please confirm prices, availability and a pickup time.'
      : 'Hello! Could you share your wholesale prices for the items below?';
    const lines = [greeting, '', 'Name: ' + name.value.trim()];
    if (business.value.trim()) lines.push('Shop or business: ' + business.value.trim());
    lines.push('Phone: ' + number);
    if (place.value.trim()) lines.push('Place: ' + place.value.trim());
    lines.push('Department: ' + department.value, '', 'Items or message:', items.value.trim());

    // The review is the exact plain text passed to WhatsApp, including line breaks.
    preview.textContent = lines.join('\n');
    const url = new URL(send.href);
    url.searchParams.set('text', preview.textContent);
    send.href = url.href;
    showReview(true);
    focusStep('#ready-title');
  });

  // Don't allow a native form submission if JavaScript fails to initialise.
  form.hidden = false;
  steps.hidden = false;

  const mapToggle = document.querySelector('.map-toggle');
  const mapView = document.querySelector('#map-view');
  mapToggle.hidden = false;
  mapToggle.addEventListener('click', () => {
    // Only contact Google Maps when the visitor opens the map.
    const template = mapView.querySelector('template');
    if (template) template.replaceWith(template.content.cloneNode(true));
    mapView.hidden = !mapView.hidden;
    mapToggle.setAttribute('aria-expanded', String(!mapView.hidden));
    mapToggle.querySelector('span').textContent = mapView.hidden ? 'Show store map' : 'Hide store map';
  });
})();
