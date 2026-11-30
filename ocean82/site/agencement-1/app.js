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


// ------------------------------------------------------------------ le défilé « fondu » : photos plein écran, fondu et zoom lent
const defile = $('.defile'), scenes = $$('.scene', defile), steps = $$('.steps button', defile), n = scenes.length;
const suite = $('.suite');                     // la suite de la page, quand elle forme un seul bloc (propositions « une photo, puis la carte »)
// progression 0 → 1 de l'ouverture : sur sa durée d'épinglage, ou, si rien n'est épinglé, le temps qu'elle sorte de l'écran
const prog = () => { const r = defile.getBoundingClientRect(), span = r.height - innerHeight; return clamp(-r.top / (span > 2 ? span : r.height), 0, 1); };
const pinned = !reduced;                       // animations réduites : les photos se suivent, sans épinglage
if (pinned) html.classList.add('defile-on');
else scenes.forEach(s => s.classList.add('is-near'));      // scènes empilées : le chargement différé du navigateur suffit
const FADE = 0.22;                             // demi-largeur du fondu autour de chaque passage, en fraction d'étape
let active = -1;
onFrame(() => {
  suite ? barBefore(suite) : barAfter(defile);
  if (!pinned) return;
  const p = prog(), x = p * n;                 // x : 0 … n, position dans le défilé
  defile.style.setProperty('--p', p.toFixed(4));
  scenes.forEach((s, i) => {
    s.style.setProperty('--o', i ? smooth(clamp((x - (i - FADE)) / (2 * FADE), 0, 1)).toFixed(3) : '1');
    s.style.setProperty('--z', (1 + 0.06 * clamp((x - i + FADE) / (1 + FADE), 0, 1)).toFixed(4));      // zoom très lent
  });
  const idx = clamp(Math.floor(x), 0, n - 1);
  if (idx !== active) {
    active = idx;
    scenes.forEach((s, i) => s.classList.toggle('is-on', i === idx));
    scenes.forEach((s, i) => { if (i <= idx + 1) s.classList.add('is-near'); });      // la photo suivante se charge une scène à l'avance
    steps.forEach((b, i) => b.setAttribute('aria-current', String(i === idx)));
  }
});
steps.forEach((b, i) => b.addEventListener('click', () => { scenes[i].classList.add('is-near'); scrollToProgress(defile, (i + 0.45) / n); }));

// une photo « en fenêtre » entre deux sections : elle bouge un peu moins vite que la page
const fenetres = $$('.fenetre');
if (fenetres.length && pinned) onFrame(() => {
  for (const f of fenetres) {
    const r = f.getBoundingClientRect();
    if (r.bottom < -80 || r.top > innerHeight + 80) continue;
    f.style.setProperty('--fy', ((clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1) - 0.5) * 22).toFixed(2) + '%');
  }
});

initCarte('ancres');


// ------------------------------------------------------------------ agencements « sans longue page » : outils communs
// Sous la photo d'ouverture, le site ne montre qu'une rubrique à la fois. Chaque agencement fournit sa façon de passer de l'une
// à l'autre (fonction « montrer ») ; les liens internes de la page (#carte, #vins, #reserver…) y sont branchés ici.
const nomDe = el => (getLang() === 'en' && el.dataset.nomEn) || el.dataset.nom;
const hautDe = el => el.getBoundingClientRect().top + scrollY - bar.offsetHeight + 1;       // défilement qui amène ce bloc juste sous la barre
const sauter = top => { const s = html.style.scrollBehavior; html.style.scrollBehavior = 'auto'; scrollTo(0, Math.max(0, top)); html.style.scrollBehavior = s; };
const allerEn = (top, doux = true) => { if (doux && !reduced) scrollTo({ top: Math.max(0, top), behavior: 'smooth' }); else sauter(top); };
const noter = id => { try { history.replaceState(null, '', '#' + id); } catch (e) { /* aperçu sans adresse : rien à noter */ } };

function brancher(ids, montrer) {
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (id === 'suite') {                                                             // la flèche sous la photo : on descend, sans changer de rubrique
      e.preventDefault(); allerEn(hautDe(suite));
      if (a.classList.contains('skip')) { suite.tabIndex = -1; suite.focus({ preventScroll: true }); }      // « aller au contenu » : le clavier repart de là
      return;
    }
    if (!ids.has(id)) return;                                                         // #accueil, #contact : défilement habituel
    e.preventDefault();
    montrer(id);
  });
  const venu = () => { const id = decodeURIComponent(location.hash.slice(1)); if (ids.has(id)) montrer(id, { doux: false }); };
  addEventListener('hashchange', venu);
  venu();                                                                             // une adresse qui nomme une rubrique l'ouvre à l'arrivée…
  if (document.readyState !== 'complete') {                                           // … et la replace une fois la page chargée (le navigateur fait alors son propre saut vers l'ancre)
    let touche = false;
    for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(t, () => { touche = true; }, { once: true, passive: true });
    addEventListener('load', () => requestAnimationFrame(() => { if (!touche) venu(); }), { once: true });
  }
}

// parmi des liens rangés dans l'ordre des rubriques (menu du haut, onglets) : celui de la rubrique affichée, ou du début de son groupe
function marquer(liens, liste, v) {
  const i = liste.indexOf(v);
  let choisi = null;
  for (const a of liens) {
    const j = liste.findIndex(x => '#' + x.id === a.getAttribute('href'));
    if (j >= 0 && j <= i && liste[j].dataset.groupe === v.dataset.groupe) choisi = a;
  }
  for (const a of liens) a.classList.toggle('is-cur', a === choisi);
}

// en bas d'une rubrique : la précédente et la suivante
function suivre(liste, v) {
  let p = $('.suivre', v);
  if (!p) { p = document.createElement('nav'); p.className = 'suivre'; $('.vue-corps', v).append(p); }
  const i = liste.indexOf(v), en = getLang() === 'en', avant = liste[i - 1], apres = liste[i + 1];
  p.setAttribute('aria-label', en ? 'Other sections' : 'Autres rubriques');
  p.innerHTML = (avant ? `<a class="sv-prec" href="#${avant.id}"><small>${en ? 'Previous' : 'Précédent'}</small><b></b></a>` : '')
    + (apres ? `<a class="sv-suiv" href="#${apres.id}"><small>${en ? 'Next' : 'Suivant'}</small><b></b></a>` : '');
  if (avant) $('.sv-prec b', p).textContent = '← ' + nomDe(avant);
  if (apres) $('.sv-suiv b', p).textContent = nomDe(apres) + ' →';
}


// ------------------------------------------------------------------ agencement 1 « Menus déroulants »
// Une seule rubrique à l'écran. On en change par les menus du haut ou par le menu déroulant de la page.
const vues = $$('.vue'), menus = $$('.menu');
const choix = $('#choix'), choixBtn = $('#choix-btn'), choixNom = $('#choix-nom'), choixSur = $('#choix-sur');
let courante = vues.find(v => v.classList.contains('is-cur')) || vues[0];
for (const v of vues) v.tabIndex = -1;

function peindre() {
  choixNom.textContent = nomDe(courante);
  choixSur.innerHTML = $('.vue-tete .eyebrow', courante).innerHTML;
  for (const a of $$('.sous a, .choix-liste a')) a.classList.toggle('is-cur', a.getAttribute('href') === '#' + courante.id);
  for (const m of menus) m.classList.toggle('is-cur', m.dataset.groupe === courante.dataset.groupe);
  suivre(vues, courante);
}

// les menus : un seul ouvert à la fois ; ils se referment au choix, au clic ailleurs et à la touche Échap
const poserChoix = o => { choix.classList.toggle('is-open', o); choixBtn.setAttribute('aria-expanded', String(o)); };
const poserMenu = (m, o) => { m.classList.toggle('is-open', o); $('.menu-btn', m).setAttribute('aria-expanded', String(o)); };
const fermerTout = () => { poserChoix(false); for (const m of menus) poserMenu(m, false); };
choixBtn.addEventListener('click', () => { const o = !choix.classList.contains('is-open'); fermerTout(); poserChoix(o); });
for (const m of menus) {
  $('.menu-btn', m).addEventListener('click', () => { const o = !m.classList.contains('is-open'); fermerTout(); m.classList.remove('is-shut'); poserMenu(m, o); });
  m.addEventListener('mouseleave', () => m.classList.remove('is-shut'));
  for (const a of $$('.sous a', m)) a.addEventListener('click', () => { m.classList.add('is-shut'); a.blur(); });
}
document.addEventListener('click', e => { if (!e.target.closest('.menu, .choix')) fermerTout(); });
addEventListener('keydown', e => { if (e.key === 'Escape') fermerTout(); });

function montrer(id, { doux = true } = {}) {
  const v = vues.find(x => x.id === id);
  if (!v) return;
  fermerTout();
  if (v !== courante) { courante.classList.remove('is-cur'); courante = v; v.classList.add('is-cur'); peindre(); }
  noter(id);
  allerEn(hautDe(suite), doux);
  v.focus({ preventScroll: true });
}

onFrame(() => choix.classList.toggle('is-stuck', choix.getBoundingClientRect().top <= bar.offsetHeight + .5));      // accroché sous la barre : un fond plein
document.addEventListener('langchange', peindre);
peindre();
brancher(new Set(vues.map(v => v.id)), montrer);
