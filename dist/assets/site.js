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
const formSubjects = { contact: 'New website message', waitlist: 'New waitlist request', subscription: 'New plan request' };
document.querySelectorAll('form[data-form]').forEach(form => {
  const status = form.querySelector('.form-status');
  const say = (text, error) => { status.textContent = text; status.classList.toggle('error', Boolean(error)); };
  form.addEventListener('input', event => event.target.removeAttribute('aria-invalid'));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const fields = [...form.elements].filter(el => el.name);
    fields.forEach(el => (el.validity.valid ? el.removeAttribute('aria-invalid') : el.setAttribute('aria-invalid', 'true')));
    const first = fields.find(el => !el.validity.valid);
    if (first) {
      say('Please check the highlighted fields.', true);
      first.focus();
      return;
    }
    if (!form.dataset.formKey) {
      say('This is a preview, so nothing was sent.');
      return;
    }
    const button = form.querySelector('[type=submit]');
    button.disabled = true;
    say('Sending…');
    try {
      const body = new FormData(form);
      body.set('form', form.dataset.form);
      body.set('access_key', form.dataset.formKey);
      body.set('subject', formSubjects[form.dataset.form]);
      body.set('from_name', 'Tracks 4 Treats website');
      const response = await fetch(form.dataset.formUrl, { method: 'POST', body, headers: { Accept: 'application/json' } });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false) throw new Error(result.message || response.status);
      if (form.dataset.next) { location.href = form.dataset.next; return; }
      form.reset();
      say('Thank you! We’ll be in touch soon.');
    } catch {
      say('Something went wrong and your message was not sent. Please call or email us instead.', true);
    }
    button.disabled = false;
  });
});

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
