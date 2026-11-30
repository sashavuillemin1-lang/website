[[inc: sable-app.js]]
[[inc: nav-commun.js]]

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
