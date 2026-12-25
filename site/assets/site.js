const script = document.currentScript;

// Phone menu
const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('.menu');
if (menuButton) {
  const setMenu = open => {
    menuButton.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
  };
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuButton.focus(); }
  });
}

// Homepage video
const video = document.querySelector('.hero-media video');
if (video) {
  const toggle = document.querySelector('.video-toggle');
  const label = () => { toggle.textContent = video.paused ? 'Play video' : 'Pause video'; };
  toggle.addEventListener('click', () => (video.paused ? video.play().catch(() => {}) : video.pause()));
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { video.removeAttribute('autoplay'); video.pause(); }
  label();
}

// Reviews: the arrows move one card at a time and go around at the ends
document.querySelectorAll('[data-flip]').forEach(flip => {
  const track = flip.querySelector('.flip-track');
  const cards = [...track.children];
  const controls = flip.querySelector('.flip-controls');
  const count = flip.querySelector('[data-count]');
  const left = i => cards[i].offsetLeft - cards[0].offsetLeft;
  const max = () => track.scrollWidth - track.clientWidth;
  const last = () => cards.findIndex((card, i) => left(i) >= max() - 4);
  let now = 0;
  const show = () => {
    const seen = Math.max(1, Math.round(track.clientWidth / cards[0].offsetWidth));
    count.textContent = `${now + 1}${seen > 1 ? ` and ${now + 2}` : ''} of ${cards.length}`;
  };
  const nearest = () => {
    const at = track.scrollLeft;
    now = cards.reduce((best, card, i) => (Math.abs(left(i) - at) < Math.abs(left(best) - at) ? i : best), 0);
    show();
  };
  let timer;
  track.addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(nearest, 90); }, { passive: true });
  addEventListener('resize', nearest);
  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const end = last() < 0 ? cards.length - 1 : last();
    now = (now + Number(button.dataset.step) + end + 1) % (end + 1);
    track.scrollTo({ left: left(now), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    show();
  });
  controls.hidden = false;
  show();
});

// Hide the phone booking bar while a form or the final booking section is on screen
const bar = document.querySelector('.mobile-book');
if (bar) {
  const seen = new Set();
  const watcher = new IntersectionObserver(entries => {
    entries.forEach(e => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
    bar.hidden = seen.size > 0;
  });
  document.querySelectorAll('form, .book-band').forEach(el => watcher.observe(el));
}

// Forms. They send through Web3Forms, using the keys in business.json. A form without a key sends nothing.
const formSubjects = { contact: 'New website message', request: 'New run request', subscription: 'New plan request' };
document.querySelectorAll('form[data-form]').forEach(form => {
  const status = form.querySelector('.form-status');
  const say = (text, error) => { status.textContent = text; status.classList.toggle('error', Boolean(error)); };
  // Each field gets its own message in words, next to it.
  form.querySelectorAll('label').forEach(label => {
    if (label.closest('fieldset')) return;
    const box = document.createElement('div');
    box.className = 'field';
    label.replaceWith(box);
    box.append(label);
  });
  const boxOf = el => el.closest('fieldset') || el.closest('.field') || form;
  const describe = (el, id, on) => {
    const ids = (el.getAttribute('aria-describedby') || '').split(' ').filter(x => x && x !== id);
    if (on) ids.push(id);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby');
  };
  const clear = box => {
    const note = box.querySelector('.field-error');
    box.querySelectorAll('[aria-invalid]').forEach(el => { el.removeAttribute('aria-invalid'); if (note) describe(el, note.id, false); });
    if (note) note.remove();
  };
  const reason = (el, box) => {
    if (el.dataset.error || box.dataset.error) return el.dataset.error || box.dataset.error;
    if (el.type === 'radio') return 'Please choose one.';
    if (el.type === 'checkbox') return 'Please check this box to continue.';
    if (el.type === 'email' && el.value) return 'Please enter an email like name@example.com.';
    return el.value ? 'Please check this answer.' : 'Please fill this in.';
  };
  form.querySelectorAll('[data-from-today]').forEach(el => { el.min = new Date().toLocaleDateString('en-CA'); });
  form.addEventListener('input', event => clear(boxOf(event.target)));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    form.querySelectorAll('[data-pick-one]').forEach(group => {
      group.querySelector('input').setCustomValidity(group.querySelector(':checked') ? '' : 'needed');
    });
    const fields = [...form.elements].filter(el => el.name);
    fields.forEach(el => clear(boxOf(el)));
    const wrong = fields.filter(el => !el.validity.valid);
    wrong.forEach(el => {
      const box = boxOf(el);
      el.setAttribute('aria-invalid', 'true');
      if (!box.querySelector('.field-error')) {
        const note = document.createElement('p');
        note.className = 'field-error';
        note.id = `error-${fields.indexOf(el)}`;
        note.textContent = reason(el, box);
        box.append(note);
      }
      describe(el, box.querySelector('.field-error').id, true);
    });
    if (wrong.length) {
      say('Please check the highlighted fields.', true);
      wrong[0].focus();
      return;
    }
    // People never see this box, so only a bot fills it in.
    if (form.elements.botcheck?.checked) return say('Sorry, we couldn’t send that. Please email us instead.', true);
    if (!form.dataset.formKey) {
      say('This is a preview, so nothing was sent.');
      return;
    }
    const button = form.querySelector('[type=submit]');
    button.disabled = true;
    say('Sending…');
    try {
      const body = new FormData(form);
      // Days and times allow several answers; send each list as one line.
      for (const name of new Set(body.keys())) if (body.getAll(name).length > 1) body.set(name, body.getAll(name).join(', '));
      body.set('form', form.dataset.form);
      body.set('access_key', form.dataset.formKey);
      body.set('subject', formSubjects[form.dataset.form]);
      body.set('from_name', 'Tracks 4 Treats website');
      const response = await fetch(form.dataset.formUrl, { method: 'POST', body, headers: { Accept: 'application/json' } });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false) throw new Error(result.message || response.status);
      if (form.dataset.next) { location.href = form.dataset.next; return; }
      form.reset();
      say('Thank you! We’ll be in touch.');
    } catch {
      say('Something went wrong and your message was not sent. Please call or email us instead.', true);
    }
    button.disabled = false;
  });
});

// Price cards link here with the number of dogs already chosen
const dogs = Number(new URLSearchParams(location.search).get('dogs'));
const dogChoices = document.querySelectorAll('[data-form=request] [name="How many dogs"]');
if (dogs > 0 && dogChoices.length) dogChoices[Math.min(dogs, dogChoices.length) - 1].checked = true;

// Pupmonials added since the last build show up straight away, and removed ones disappear.
const gallery = document.querySelector('[data-gallery]');
if (gallery) {
  const source = gallery.dataset.src;
  const root = source.replace('assets/pupmonials.json', '');
  const card = item => {
    const li = document.createElement('li');
    li.className = 'pup';
    li.dataset.pup = item.id;
    const img = Object.assign(new Image(item.width, item.height), { loading: 'lazy', alt: item.alt, src: root + item.photo.slice(1) });
    const quote = document.createElement('blockquote');
    if (item.quote) quote.append(Object.assign(document.createElement('p'), { textContent: `“${item.quote}”` }));
    const footer = document.createElement('footer');
    footer.append(Object.assign(document.createElement('b'), { textContent: item.dog }), item.owner ? `, with ${item.owner}` : '');
    quote.append(footer);
    li.append(img, quote);
    return li;
  };
  fetch(source, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(items => {
    const shown = [...gallery.querySelectorAll('[data-pup]')];
    if (shown.map(li => li.dataset.pup).join() === items.map(item => item.id).join()) return;
    shown.forEach(li => li.remove());
    gallery.prepend(...items.map(card));
  }).catch(() => {}); // the built-in cards stay
}

// Visitor statistics run on the real domain only, never on previews.
if (location.origin === script.dataset.host) {
  const load = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };
  const { ga, pixel } = script.dataset;
  if (ga) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', ga);
    load(`https://www.googletagmanager.com/gtag/js?id=${ga}`);
  }
  if (pixel) {
    const fbq = window.fbq = window._fbq = function () { fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments); };
    Object.assign(fbq, { push: fbq, loaded: true, version: '2.0', queue: [] });
    load('https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', pixel);
    fbq('track', 'PageView');
  }
}
