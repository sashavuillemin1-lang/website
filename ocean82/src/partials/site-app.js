/* Ocean 82 — script commun aux trois styles : défilé des photos (extérieur → vue → vivier), barre du haut,
   menu sur téléphone, rubriques de la carte. Sans script, la page reste complète : les trois photos se suivent simplement. */
import { initLang, initReservation, reveal, getLang } from '[[root]]assets/js/site.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = t => t * t * (3 - 2 * t);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

window.o82 = true;
initLang();
initReservation($('#resa-form'));
reveal();

// ------------------------------------------------------------------ menu sur téléphone
const bar = $('#bar'), burger = $('#burger');
const closeMenu = () => { html.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); };
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', String(html.classList.toggle('menu-open'))));
for (const a of $$('#nav a')) a.addEventListener('click', closeMenu);
addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

// ------------------------------------------------------------------ le défilé
const defile = $('.defile'), scenes = $$('.scene', defile), steps = $$('.steps button', defile), n = scenes.length;
const pinned = !reduced;                       // animations réduites : les trois photos se suivent, sans épinglage
if (pinned) html.classList.add('defile-on');
const FADE = 0.22;                             // demi-largeur du fondu autour de chaque passage, en fraction d'étape
let active = -1, ticking = false;

function frame() {
  ticking = false;
  const r = defile.getBoundingClientRect();
  bar.classList.toggle('is-solid', r.bottom <= bar.offsetHeight * 1.7);
  if (!pinned) return;
  const x = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1) * n;            // 0 … n : position dans le défilé
  scenes.forEach((s, i) => {
    s.style.setProperty('--o', i ? smooth(clamp((x - (i - FADE)) / (2 * FADE), 0, 1)).toFixed(3) : '1');
    s.style.setProperty('--z', (1 + 0.06 * clamp((x - i + FADE) / (1 + FADE), 0, 1)).toFixed(4));      // zoom très lent
  });
  const idx = clamp(Math.floor(x), 0, n - 1);
  if (idx !== active) {
    active = idx;
    scenes.forEach((s, i) => s.classList.toggle('is-on', i === idx));
    steps.forEach((b, i) => b.setAttribute('aria-current', String(i === idx)));
  }
}
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
frame();
steps.forEach((b, i) => b.addEventListener('click', () => {
  const top = defile.getBoundingClientRect().top + scrollY, total = defile.offsetHeight - innerHeight;
  scrollTo({ top: top + (i + 0.45) / n * total, behavior: 'smooth' });
}));

// ------------------------------------------------------------------ la carte : rubriques
const chips = $('#chips'), secs = $$('.carte-sec');
const label = s => (getLang() === 'en' ? s.dataset.titleEn : s.dataset.title).replace(/^(Les |The )/, '');
const paint = () => { chips.innerHTML = secs.map(s => `<a href="#${s.id}">${label(s)}</a>`).join(''); };
paint();
document.addEventListener('langchange', paint);

// rubrique et section en cours : surlignées dans les pastilles et dans le menu
if ('IntersectionObserver' in window) {
  const mark = (links, id) => { for (const a of links) a.classList.toggle('is-on', a.getAttribute('href') === '#' + id); };
  const ioCarte = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) mark(chips.children, e.target.id); }, { rootMargin: '-25% 0px -65% 0px' });
  secs.forEach(s => ioCarte.observe(s));
  const navLinks = $$('#nav a[href^="#"]');
  const ioNav = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) mark(navLinks, e.target.id); }, { rootMargin: '-45% 0px -50% 0px' });
  for (const id of ['restaurant', 'carte', 'vins', 'reserver', 'galerie', 'contact']) { const el = document.getElementById(id); if (el) ioNav.observe(el); }
}
