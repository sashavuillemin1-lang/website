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


// ------------------------------------------------------------------ versions « volets » : la liste de lignes qui se déplient
// (agencement 2 retenu). La carte est ouverte dès l'arrivée ; chaque version y branche sa manière de la faire défiler. Ouvrir une
// autre ligne referme celle qui était ouverte.
const volets = $$('.volet'), liensNav = $$('#nav a[href^="#"]'), bloc = $('.volets'), voletCarte = $('#carte');
let reserve = 0;
const boutonDe = v => $('.volet-btn', v), corpsDe = v => $('.volet-corps', v);
const ouvert = v => v.classList.contains('is-open');
const poser = (v, o) => { v.classList.toggle('is-open', o); boutonDe(v).setAttribute('aria-expanded', String(o)); };
const net = (v, f) => { v.classList.add('is-net'); f(); void v.offsetHeight; v.classList.remove('is-net'); };      // sans animation
const peindre = () => { const v = volets.find(ouvert); if (v) marquer(liensNav, volets, v); else for (const a of liensNav) a.classList.remove('is-cur'); };
const auChangement = [];                         // prévenus quand un volet s'ouvre, se ferme ou finit de bouger : la carte y reprend ses mesures
const prevenir = () => { for (const f of auChangement) f(); };
// un volet replié est retiré de l'affichage ; la classe is-la l'y remet juste avant qu'il se déplie, is-anim le rogne pendant le mouvement
const ranger = v => { v.classList.remove('is-anim'); if (!ouvert(v)) v.classList.remove('is-la'); prevenir(); };
for (const v of volets) corpsDe(v).addEventListener('transitionend', e => { if (e.target === corpsDe(v) && e.propertyName === 'grid-template-rows') ranger(v); });

function ouvrir(v, { doux = true, defiler = true } = {}) {
  const y = v.getBoundingClientRect().top;
  for (const o of volets) if (o !== v && ouvert(o)) { net(o, () => poser(o, false)); ranger(o); }
  const d = v.getBoundingClientRect().top - y;            // le volet refermé plus haut a fait remonter la liste : on compense, la ligne ne bouge pas à l'écran
  if (d) sauter(scrollY + d);
  if (!ouvert(v)) {
    v.classList.add('is-la');
    if (doux && !reduced) {      // la page grandit pendant que le volet se déplie : sa hauteur finale est réservée d'avance, pour que le défilement vise juste
      v.classList.add('is-anim');
      bloc.style.minHeight = bloc.offsetHeight + $('.volet-in', v).scrollHeight + 'px';
      clearTimeout(reserve); reserve = setTimeout(() => { bloc.style.minHeight = ''; }, 800);
      poser(v, true);
    } else net(v, () => poser(v, true));
  }
  if (defiler) {
    const g = v.closest('.groupe');
    const tete = v === $('.volet', g) && $('.groupe-nom', g).getBoundingClientRect().bottom <= v.getBoundingClientRect().top + 4;      // premier volet d'un groupe dont le titre est juste au-dessus (téléphone) : on montre aussi le titre
    allerEn(hautDe(tete ? g : v), doux);
  }
  peindre();
  noter(v.id);
  prevenir();
}
function fermer(v) {
  if (v.getBoundingClientRect().top < bar.offsetHeight - 1 || reduced) { net(v, () => poser(v, false)); ranger(v); if (v.getBoundingClientRect().top < bar.offsetHeight - 1) sauter(hautDe(v)); }      // on lisait loin dans le volet : sa ligne revient sous la barre
  else { v.classList.add('is-anim'); poser(v, false); }
  peindre();
  prevenir();
}
for (const v of volets) boutonDe(v).addEventListener('click', () => ouvert(v) ? fermer(v) : ouvrir(v));

// au bas de chaque volet : le refermer, ou ouvrir le suivant
function pieds() {
  const en = getLang() === 'en';
  volets.forEach((v, i) => {
    let p = $('.volet-pied', v);
    if (!p) { p = document.createElement('p'); p.className = 'volet-pied'; $('.volet-pad', v).append(p); }
    const s = volets[i + 1];
    p.innerHTML = `<button type="button" class="vp-fermer">${en ? 'Close' : 'Fermer'} <span aria-hidden="true">↑</span></button>`
      + (s ? `<a class="vp-suiv" href="#${s.id}"><small>${en ? 'Next' : 'Suivant'}</small><b></b></a>` : '');
    if (s) $('.vp-suiv b', p).textContent = nomDe(s) + ' →';
    $('.vp-fermer', p).addEventListener('click', () => fermer(v));
  });
}
pieds();
document.addEventListener('langchange', pieds);

// la carte : ses rubriques (data-rub), la hauteur occupée en haut de l'écran par la barre et la ligne du volet, la façon d'aller à une
// rubrique — que chaque version redéfinit selon sa manière de faire défiler
const rubriques = $$('[data-rub]', voletCarte);
// (script actif, une rubrique porte son ancre en data-ancre et non plus en id : le navigateur ne tente plus son propre saut vers une ancre
// placée dans un bloc accroché à l'écran, qu'il viserait de travers — les liens « #r-… » passent tous par « montrer »)
for (const r of rubriques) { r.dataset.ancre = r.id; r.id = ''; }
const ancreDe = x => x.dataset.ancre || x.id;
const hautCarte = () => bar.offsetHeight + $('.volet-tete', voletCarte).offsetHeight;
let allerRubrique = (r, doux) => allerEn(r.getBoundingClientRect().top + scrollY - hautCarte() - 8, doux);
function montrer(id, opts = {}) {
  const v = volets.find(x => x.id === id);
  if (v) return ouvrir(v, opts);
  const r = rubriques.find(x => ancreDe(x) === id);
  if (!r) return;
  if (!ouvert(voletCarte)) ouvrir(voletCarte, { doux: false, defiler: false });
  allerRubrique(r, opts.doux !== false);
  noter(id);
}


// ------------------------------------------------------------------ version 1 « Le menu défile de côté »
// La carte est une bande de colonnes. Sur un écran large et assez haut, la bande reste accrochée sous la barre et c'est le
// défilement de la page qui la fait passer de droite à gauche ; ailleurs (téléphone, écran bas, animations réduites), on la fait
// glisser du doigt. Le ruban et les flèches y mènent dans les deux cas.
const rive = $('#rive'), fixe = $('#rive-fixe'), bande = $('#bande'), dedans = $('#bande-in'), cols = $$('.col', dedans);
const ruban = $('#ruban'), liensRuban = $$('a', ruban), flPrec = $('#rv-prec'), flSuiv = $('#rv-suiv');
const ALLURE = 1.3;                              // la bande avance un peu plus vite que la page ne défile
let dist = 0, haut = 0, estFixe = false, x = 0, rubCourante = null, image = false;
const largeurCol = () => Math.min(...cols.map(c => c.offsetWidth));      // largeur d'une colonne simple

// Les mesures se lisent sans rien déplacer ; la page n'est touchée que si le mode ou une mesure a changé (retirer puis remettre
// l'accrochage ferait varier la hauteur de la page, et le navigateur déplacerait le défilement pour compenser).
let etatMesure = '';
function mesurer() {
  voletCarte.style.setProperty('--hc', bar.offsetHeight + 'px');
  if (!ouvert(voletCarte) || voletCarte.classList.contains('is-anim')) return;
  dist = Math.max(0, dedans.scrollWidth - bande.clientWidth);
  const hf = Math.round(fixe.offsetHeight - bande.offsetHeight + Math.max(...cols.map(c => c.offsetHeight)));      // hauteur du bloc quand la bande a celle de sa plus haute colonne
  let h = bar.offsetHeight + 10;
  const veut = pinned && innerWidth > 860 && dist > 60 && hf <= innerHeight - h - 8;
  if (veut) h += Math.round(clamp((innerHeight - h - 8 - hf) / 2, 0, 140));      // le bloc accroché est centré dans la hauteur qui reste
  const etat = [veut, hf, Math.round(dist), h].join();
  if (etat !== etatMesure) {
    etatMesure = etat; estFixe = veut; haut = h;
    if (estFixe) { bande.style.removeProperty('--hb'); bande.scrollLeft = 0; rive.style.setProperty('--hf', hf + 'px'); rive.style.setProperty('--course', (dist / ALLURE).toFixed(1) + 'px'); rive.style.setProperty('--haut', haut + 'px'); }
    rive.classList.toggle('est-fixe', estFixe);
  }
  glisser();
}
// écran étroit (une colonne à la fois) : la bande prend la hauteur de la colonne affichée, ou un mélange des deux pendant le glissement
function hauteurLibre() {
  if (bande.clientWidth > largeurCol() * 1.6) { bande.style.removeProperty('--hb'); return; }
  let i = 0;
  while (i < cols.length - 1 && cols[i + 1].offsetLeft <= x) i++;
  const a = cols[i], b = cols[Math.min(cols.length - 1, i + 1)], t = b === a ? 0 : clamp((x - a.offsetLeft) / (b.offsetLeft - a.offsetLeft), 0, 1);
  bande.style.setProperty('--hb', (a.offsetHeight * (1 - t) + b.offsetHeight * t + 2).toFixed(1) + 'px');
}
function glisser() {
  if (!ouvert(voletCarte)) return;
  if (estFixe) { x = clamp((haut - rive.getBoundingClientRect().top) * ALLURE, 0, dist); dedans.style.setProperty('--x', x.toFixed(1)); }
  else { x = bande.scrollLeft; hauteurLibre(); }
  const bout = x >= dist - 2;
  rive.style.setProperty('--j', dist ? (x / dist).toFixed(4) : '1');
  rive.classList.toggle('au-bout', bout);
  flPrec.disabled = x <= 2; flSuiv.disabled = bout;
  let r = rubriques[0];                          // la rubrique en cours : la dernière dont la colonne a atteint le bord gauche (la toute dernière en bout de course)
  for (const c of rubriques) if (c.offsetLeft <= x + largeurCol() * .5) r = c;
  if (bout && dist) r = rubriques[rubriques.length - 1];
  if (r === rubCourante) return;
  rubCourante = r;
  for (const a of liensRuban) a.classList.toggle('is-cur', a.getAttribute('href') === '#' + ancreDe(r));
  const a = liensRuban.find(l => l.classList.contains('is-cur'));
  if (a && ruban.scrollWidth > ruban.clientWidth) ruban.scrollTo({ left: a.offsetLeft - (ruban.clientWidth - a.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
}
// amener la bande à une position : par le défilement de la page quand elle est accrochée, sinon en la faisant glisser
function allerX(cible, doux = true) {
  cible = clamp(cible, 0, dist);
  const sommet = rive.getBoundingClientRect().top + scrollY;
  if (estFixe) return allerEn(sommet - haut + cible / ALLURE + 1, doux);
  bande.scrollTo({ left: cible, behavior: doux && !reduced ? 'smooth' : 'auto' });
  const t = rive.getBoundingClientRect().top;
  if (t < bar.offsetHeight - 30 || t > innerHeight * .55) allerEn(sommet - bar.offsetHeight - 10, doux);      // la bande n'est pas en haut de l'écran : on l'y ramène
}
allerRubrique = (r, doux) => allerX(r.offsetLeft, doux);
flSuiv.addEventListener('click', () => { const c = cols.find(k => k.offsetLeft > x + 4); allerX(c ? c.offsetLeft : dist); });
flPrec.addEventListener('click', () => { const c = [...cols].reverse().find(k => k.offsetLeft < x - 4); allerX(c ? c.offsetLeft : 0); });
bande.addEventListener('scroll', () => { if (!image) { image = true; requestAnimationFrame(() => { image = false; if (!estFixe) glisser(); }); } }, { passive: true });

auChangement.push(mesurer);
addEventListener('resize', mesurer);
addEventListener('load', mesurer);
document.addEventListener('langchange', mesurer);
if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => mesurer()); ro.observe(dedans); }
mesurer();
onFrame(() => { if (estFixe) glisser(); });
brancher(new Set([...volets, ...rubriques].map(ancreDe)), montrer);
