[[inc: vol-app.js]]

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
