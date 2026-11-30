[[inc: vol-app.js]]

// ------------------------------------------------------------------ version 2 « Le menu s'empile »
// Chaque rubrique est une feuille accrochée à l'écran : la suivante monte et la recouvre. Une feuille plus haute que l'écran
// s'accroche par le bas, pour se lire en entier avant d'être recouverte.
const pile = $('#pile'), feuilles = $$('.feuille', pile), noteCarte = $('#carte-note');
const MARGE = 14;                                // espace laissé sous la feuille accrochée
let rubCourante = null;
function mesurer() {
  const h = hautCarte();
  voletCarte.style.setProperty('--hc', h + 'px');
  const actif = pinned && ouvert(voletCarte);
  pile.classList.toggle('est-pile', actif);
  if (!actif) return;
  pile.style.setProperty('--zone', Math.max(200, innerHeight - h - 10 - MARGE) + 'px');
  for (const f of feuilles) f.style.setProperty('--t', Math.round(Math.min(h + 10, innerHeight - f.offsetHeight - MARGE)) + 'px');
  empiler();
}
function empiler() {
  if (!ouvert(voletCarte)) return;
  const h = hautCarte() + 10, zone = innerHeight - h;
  let r = feuilles[0];
  feuilles.forEach((f, i) => {
    const s = feuilles[i + 1], top = f.getBoundingClientRect().top;
    if (top <= h + zone * .5) r = f;
    f.style.setProperty('--r', s && pile.classList.contains('est-pile') ? clamp((innerHeight - s.getBoundingClientRect().top) / zone, 0, 1).toFixed(3) : '0');
  });
  if (r !== rubCourante) { rubCourante = r; ecrire(); }
}
// la ligne du volet nomme la rubrique qu'on lit : « Les pâtes · 2 / 5 »
function ecrire() {
  if (!rubCourante) return;
  noteCarte.textContent = `${nomDe(rubCourante)} · ${feuilles.indexOf(rubCourante) + 1} / ${feuilles.length}`;
}
// aller à une rubrique : là où sa feuille arrive tout juste en haut (les feuilles accrochées ne sont plus à leur place d'origine)
allerRubrique = (r, doux) => {
  if (!pile.classList.contains('est-pile')) return allerEn(r.getBoundingClientRect().top + scrollY - hautCarte() - 8, doux);
  let y = pile.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(pile).paddingTop);
  for (const f of feuilles) { y += parseFloat(getComputedStyle(f).marginTop); if (f === r) break; y += f.offsetHeight; }
  allerEn(y - hautCarte() - 10, doux);
};
auChangement.push(mesurer);
addEventListener('resize', mesurer);
addEventListener('load', mesurer);
document.addEventListener('langchange', () => { mesurer(); ecrire(); });
if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => mesurer()); ro.observe(pile); }
mesurer();
onFrame(empiler);
brancher(new Set([...volets, ...rubriques].map(ancreDe)), montrer);
