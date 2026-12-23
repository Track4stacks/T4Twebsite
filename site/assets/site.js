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

// Forms. They send to business.json's formEndpoint; until that is set, nothing is sent.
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
    if (!form.dataset.formUrl) {
      say('This is a preview, so nothing was sent.');
      return;
    }
    const button = form.querySelector('[type=submit]');
    button.disabled = true;
    say('Sending…');
    try {
      const body = new FormData(form);
      body.set('form', form.dataset.form);
      const response = await fetch(form.dataset.formUrl, { method: 'POST', body, headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(response.status);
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
