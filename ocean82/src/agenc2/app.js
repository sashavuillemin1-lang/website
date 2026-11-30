[[inc: sable-app.js]]
[[inc: nav-commun.js]]

// ------------------------------------------------------------------ agencement 2 « Volets »
// Tout le site tient en une liste de lignes. Chaque ligne se déplie ; en ouvrir une referme la précédente.
const volets = $$('.volet'), liensNav = $$('#nav a[href^="#"]'), bloc = $('.volets');
let reserve = 0;
const boutonDe = v => $('.volet-btn', v), corpsDe = v => $('.volet-corps', v);
const ouvert = v => v.classList.contains('is-open');
const poser = (v, o) => { v.classList.toggle('is-open', o); boutonDe(v).setAttribute('aria-expanded', String(o)); };
const net = (v, f) => { v.classList.add('is-net'); f(); void v.offsetHeight; v.classList.remove('is-net'); };      // sans animation
const peindre = () => { const v = volets.find(ouvert); if (v) marquer(liensNav, volets, v); else for (const a of liensNav) a.classList.remove('is-cur'); };
// un volet replié est retiré de l'affichage (feuille de style) — ses photos ne se chargent qu'à l'ouverture ; la classe is-la l'y remet
// juste avant qu'il se déplie, et lui est retirée une fois replié
const ranger = v => { if (!ouvert(v)) v.classList.remove('is-la'); };
for (const v of volets) corpsDe(v).addEventListener('transitionend', e => { if (e.target === corpsDe(v) && e.propertyName === 'grid-template-rows') ranger(v); });

function ouvrir(v, { doux = true } = {}) {
  const y = v.getBoundingClientRect().top;
  for (const o of volets) if (o !== v && ouvert(o)) { net(o, () => poser(o, false)); ranger(o); }
  const d = v.getBoundingClientRect().top - y;            // le volet refermé plus haut a fait remonter la liste : on compense, la ligne ne bouge pas à l'écran
  if (d) sauter(scrollY + d);
  if (!ouvert(v)) {
    v.classList.add('is-la');
    if (doux && !reduced) {      // la page grandit pendant que le volet se déplie : sa hauteur finale est réservée d'avance, pour que le défilement vise juste
      bloc.style.minHeight = bloc.offsetHeight + $('.volet-in', v).scrollHeight + 'px';
      clearTimeout(reserve); reserve = setTimeout(() => { bloc.style.minHeight = ''; }, 800);
      poser(v, true);
    } else net(v, () => poser(v, true));
  }
  const g = v.closest('.groupe');
  const tete = v === $('.volet', g) && $('.groupe-nom', g).getBoundingClientRect().bottom <= v.getBoundingClientRect().top + 4;      // premier volet d'un groupe dont le titre est juste au-dessus (téléphone) : on montre aussi le titre
  allerEn(hautDe(tete ? g : v), doux);
  peindre();
  noter(v.id);
}
function fermer(v) {
  if (v.getBoundingClientRect().top < bar.offsetHeight - 1) { net(v, () => poser(v, false)); ranger(v); sauter(hautDe(v)); }      // on lisait loin dans le volet : sa ligne revient sous la barre
  else poser(v, false);
  peindre();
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
brancher(new Set(volets.map(v => v.id)), (id, opts) => ouvrir(volets.find(v => v.id === id), opts));
