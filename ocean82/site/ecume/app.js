/* Ocean 82 — socle commun aux trois styles : langue, réservation, menu sur téléphone, barre du haut, rubriques de la
   carte. Chaque style ajoute ensuite son propre défilé. Sans script, la page reste complète. */
import { initLang, initReservation, reveal, getLang } from '../../assets/js/site.js';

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

// ------------------------------------------------------------------ barre du haut
// Sur une photo plein écran elle est transparente, puis devient pleine une fois le défilé passé ; ailleurs elle est pleine d'emblée.
const barAlways = bar.classList.contains('is-solid');
const barAfter = el => { if (!barAlways) bar.classList.toggle('is-solid', el.getBoundingClientRect().bottom <= bar.offsetHeight * 1.7); };
const barBefore = el => { if (!barAlways) bar.classList.toggle('is-solid', el.getBoundingClientRect().top <= bar.offsetHeight * 1.2); };      // pleine dès que ce bloc arrive sous elle

// ------------------------------------------------------------------ défilement : une seule mise à jour par image affichée
const frames = [];
let ticking = false;
const tick = () => { ticking = false; for (const f of frames) f(); };
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
const onFrame = f => { frames.push(f); f(); };
// progression 0 → 1 d'une section « épinglée » : 0 quand son haut touche le haut de l'écran, 1 quand son bas touche le bas
const progress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1); };
const scrollToProgress = (el, p) => scrollTo({ top: el.getBoundingClientRect().top + scrollY + p * (el.offsetHeight - innerHeight), behavior: 'smooth' });

// ------------------------------------------------------------------ la carte : rubriques en ancres ou en onglets, photo associée
function initCarte(mode = 'ancres') {
  const chips = $('#chips'), secs = $$('.carte-sec'), photos = $$('[data-carte-photo]');
  if (!chips || !secs.length) return;
  const label = s => (getLang() === 'en' ? s.dataset.titleEn : s.dataset.title).replace(/^(Les |The )/, '');
  let current = secs[0].id;
  const show = id => {
    current = id;
    const key = id.replace('carte-', '');
    for (const c of chips.children) {
      const on = c.dataset.id === id; c.classList.toggle('is-on', on);
      if (mode === 'onglets') { c.setAttribute('aria-selected', String(on)); c.tabIndex = on ? 0 : -1; }
    }
    for (const p of photos) p.classList.toggle('is-on', p.dataset.cartePhoto.split(' ').includes(key));
    if (mode === 'onglets') for (const s of secs) s.classList.toggle('is-active', s.id === id);
  };
  const paint = () => {
    chips.innerHTML = secs.map(s => mode === 'onglets'
      ? `<button type="button" role="tab" data-id="${s.id}" aria-controls="${s.id}">${label(s)}</button>`
      : `<a href="#${s.id}" data-id="${s.id}">${label(s)}</a>`).join('');
    show(current);
  };
  if (mode === 'onglets') {
    html.classList.add('carte-onglets');
    chips.setAttribute('role', 'tablist');
    chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.id); });
    chips.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      const list = [...chips.children], i = (list.findIndex(c => c.dataset.id === current) + d + list.length) % list.length;
      show(list[i].dataset.id); chips.children[i].focus(); e.preventDefault();
    });
    // un lien vers une rubrique (ex. « Du vivier ») ouvre son onglet
    for (const a of $$('a[href^="#carte-"]')) a.addEventListener('click', () => show(a.getAttribute('href').slice(1)));
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) show(e.target.id); }, { rootMargin: '-25% 0px -65% 0px' });
    secs.forEach(s => io.observe(s));
  }
  paint();
  document.addEventListener('langchange', paint);
}

// ------------------------------------------------------------------ section en cours, surlignée dans le menu
if ('IntersectionObserver' in window) {
  const navLinks = $$('#nav a[href^="#"]');
  const ioNav = new IntersectionObserver(es => {
    for (const e of es) {
      const link = navLinks.find(a => a.getAttribute('href') === '#' + e.target.id);
      if (e.isIntersecting) for (const a of navLinks) a.classList.toggle('is-on', a === link);
      else if (link) link.classList.remove('is-on');      // on a quitté la section (retour sur la photo d'ouverture, par exemple) : plus rien de souligné
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  for (const id of ['restaurant', 'carte', 'vins', 'reserver', 'galerie', 'contact']) { const el = document.getElementById(id); if (el) ioNav.observe(el); }
}


// ------------------------------------------------------------------ le défilé « promenade » : la rangée de photos glisse de côté
const defile = $('.promenade'), stage = $('.stage', defile), track = $('#track');
const cards = $$('.pm-card', track), chaps = $$('.pm-chap', track), steps = $$('.pm-steps button', defile), fill = $('.pm-fill', defile);
const pinned = !reduced;                       // animations réduites : la rangée se fait glisser à la main, sans épinglage
if (pinned) html.classList.add('defile-on');
let span = 0, vw = 0, centers = [], marks = [], active = -1;
function measure() {
  vw = stage.clientWidth;
  span = Math.max(0, track.scrollWidth - vw);                       // distance horizontale à parcourir…
  defile.style.height = pinned ? `calc(100svh + ${Math.round(span)}px)` : '';      // … offerte en défilement vertical
  centers = cards.map(c => c.offsetLeft + c.offsetWidth / 2);
  marks = chaps.map(c => c.offsetLeft);
}
measure();
addEventListener('resize', measure);
addEventListener('load', measure);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); onScroll(); });
onFrame(() => {
  if (!pinned) return;
  const p = progress(defile), x = p * span;
  track.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`;
  fill.style.transform = `scaleX(${p.toFixed(4)})`;
  // chaque photo glisse un peu moins vite que son cadre : un léger effet de profondeur
  cards.forEach((c, i) => c.style.setProperty('--px', (clamp((centers[i] - x - vw / 2) / vw, -1, 1) * -5).toFixed(2) + '%'));
  let idx = 0;
  marks.forEach((m, i) => { if (m - x < vw * 0.6) idx = i; });
  if (idx !== active) { active = idx; steps.forEach((b, i) => b.setAttribute('aria-current', String(i === idx))); }
  html.classList.toggle('pm-parti', p > 0.012);
});
steps.forEach((b, i) => b.addEventListener('click', () => scrollToProgress(defile, clamp((marks[i] - vw * 0.06) / Math.max(1, span), 0, 1))));

initCarte('onglets');
