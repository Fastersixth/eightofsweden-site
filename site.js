// Runs in <head>, so that the picture can glide between a product card and its page.
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const cardFor = url => document.querySelector(`[data-k] a[href="${new URL(url).pathname}"] img`);
const name = async (img, done) => { if (img) { img.style.viewTransitionName = 'pic'; await done.catch(() => {}); img.style.viewTransitionName = ''; } };
addEventListener('pageswap', e => { if (e.viewTransition && e.activation) name(cardFor(e.activation.entry.url), e.viewTransition.finished); });
addEventListener('pagereveal', e => {
  const from = self.navigation?.activation?.from;
  if (e.viewTransition && from?.url) name(cardFor(from.url), e.viewTransition.finished);
});
document.documentElement.classList.add('js');

addEventListener('DOMContentLoaded', () => {
  // Filter on the home page
  const filters = [...document.querySelectorAll('[data-f]')], items = [...document.querySelectorAll('#products [data-k]')];
  const find = document.querySelector('#find'), count = document.querySelector('#count');
  const sift = () => {
    const kind = filters.find(x => x.getAttribute('aria-pressed') === 'true')?.dataset.f;
    const words = (find?.value || '').toLowerCase().split(/[ ]+/).filter(Boolean);
    let n = 0;
    items.forEach(i => { const t = i.textContent.toLowerCase() + ' ' + i.dataset.s; i.hidden = !!kind && i.dataset.k !== kind || !words.every(w => t.includes(w)); n += !i.hidden; });
    if (count) count.textContent = n ? n + (n === 1 ? ' product' : ' products') : 'Nothing here with that word. Try another one, such as cat, neon or mug.';
  };
  find?.addEventListener('input', sift);
  if (find?.value) sift();
  filters.forEach(b => b.onclick = () => {
    const show = () => {
      filters.forEach(x => x.setAttribute('aria-pressed', x === b));
      sift();
    };
    if (!document.startViewTransition || calm.matches || items.length > 60) return show();
    items.forEach((i, n) => i.style.viewTransitionName = 'c' + n);
    document.startViewTransition(show).finished.finally(() => items.forEach(i => i.style.viewTransitionName = ''));
  });

  // Menu. Only plain transitions, so that it opens and closes the same way in every browser.
  // It stays visible until the closing animation is over, and only then is it hidden.
  const menu = document.getElementById('menu'), shade = document.querySelector('.shade'), opener = document.querySelector('.bar .ic');
  if (menu) {
    const rest = [...document.body.children].filter(x => x !== menu && x !== shade);
    let timer;
    const set = on => {
      menu.classList.toggle('on', on); shade.classList.toggle('on', on);
      document.documentElement.classList.toggle('lock', on);
      opener.setAttribute('aria-expanded', on); rest.forEach(x => x.inert = on);
    };
    const open = () => {
      clearTimeout(timer);
      menu.style.setProperty('--r', Math.ceil(Math.hypot(innerWidth, innerHeight)) + 'px');
      menu.hidden = false; menu.scrollTop = 0;
      menu.getBoundingClientRect(); // lets the browser draw the small circle first
      set(true); menu.querySelector('.ic').focus({ preventScroll: true });
    };
    const close = () => {
      if (!menu.classList.contains('on')) return;
      set(false); opener.focus({ preventScroll: true });
      timer = setTimeout(() => menu.hidden = true, calm.matches ? 0 : 780);
    };
    opener.addEventListener('click', open);
    menu.querySelector('.ic').addEventListener('click', close);
    shade.addEventListener('click', close);
    menu.addEventListener('click', e => { if (e.target.closest('a')) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    addEventListener('pageshow', e => { if (e.persisted) { set(false); menu.hidden = true; } });
  }

  // Picture gallery on product pages
  const gal = document.querySelector('.gal'), thumbs = [...document.querySelectorAll('.th button')];
  if (gal) {
    const mark = n => thumbs.forEach((t, i) => t.setAttribute('aria-current', i === n));
    const go = n => gal.scrollTo({ left: n * gal.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' });
    thumbs.forEach((t, i) => t.onclick = () => go(i));
    gal.addEventListener('scroll', () => mark(Math.round(gal.scrollLeft / gal.clientWidth)), { passive: true });
    const bar = document.querySelector('.buy');
    const seen = new IntersectionObserver(([x]) => bar.classList.toggle('on', !x.isIntersecting), { rootMargin: '0px 0px 100000px 0px' });
    seen.observe(document.querySelector('.info .btn'));
  }
});
