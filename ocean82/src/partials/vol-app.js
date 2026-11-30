[[inc: sable-app.js]]
[[inc: nav-commun.js]]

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
