[[inc: sable-app.js]]
[[inc: nav-commun.js]]

// ------------------------------------------------------------------ agencement 3 « Pages qui coulissent »
// Les rubriques sont des feuilles rangées côte à côte : on les fait glisser du doigt, avec les flèches, les onglets ou le clavier.
const piste = $('#piste'), pages = $$('.vue', piste), dernier = pages.length - 1;
const onglets = $$('#onglets a'), liensNav = $$('#nav a[href^="#"]'), flPrec = $('#fl-prec'), flSuiv = $('#fl-suiv');
let cur = Math.max(0, pages.findIndex(v => v.classList.contains('is-cur'))), pose = cur;
const gaucheDe = i => pages[i].offsetLeft - (piste.clientWidth - pages[i].offsetWidth) / 2;      // défilement qui centre la feuille i

// la piste prend la hauteur de la feuille affichée — ou, pendant le glissement, un mélange des deux feuilles visibles
function ajuster() {
  const pas = dernier ? pages[1].offsetLeft - pages[0].offsetLeft : 1;
  const x = clamp(piste.scrollLeft / pas, 0, dernier), a = Math.floor(x), b = Math.min(dernier, a + 1), t = x - a;
  piste.style.setProperty('--h', (pages[a].offsetHeight * (1 - t) + pages[b].offsetHeight * t + parseFloat(getComputedStyle(piste).paddingBottom)).toFixed(1) + 'px');
  return Math.round(x);
}

function peindre() {
  const v = pages[cur], en = getLang() === 'en';
  pages.forEach((p, i) => { p.classList.toggle('is-cur', i === cur); p.inert = i !== cur; });
  marquer(onglets, pages, v); marquer(liensNav, pages, v);
  flPrec.disabled = cur === 0; flSuiv.disabled = cur === dernier;
  const o = onglets.find(a => a.classList.contains('is-cur')), rail = o && o.parentElement;      // sur téléphone, l'onglet en cours reste visible dans le rail
  if (rail && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: o.offsetLeft - (rail.clientWidth - o.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
  piste.setAttribute('aria-label', `Page ${cur + 1} ${en ? 'of' : 'sur'} ${pages.length}${en ? ': ' : ' : '}${nomDe(v)}`);
}

// dans chaque feuille : son numéro, les rubriques voisines du même groupe, la précédente et la suivante
function habiller() {
  pages.forEach((v, i) => {
    let f = $('.folio', v);
    if (!f) { f = document.createElement('p'); f.className = 'folio'; f.setAttribute('aria-hidden', 'true'); v.prepend(f); }
    f.innerHTML = `<b>${i + 1}</b> / ${pages.length}`;
    const groupe = pages.filter(p => p.dataset.groupe === v.dataset.groupe && (v.dataset.groupe !== 'maison'));
    if (groupe.length > 1) {
      let c = $('.chips', v);
      if (!c) { c = document.createElement('nav'); c.className = 'chips'; $('.vue-tete', v).after(c); }
      c.setAttribute('aria-label', getLang() === 'en' ? 'In this part' : 'Dans cette partie');
      c.innerHTML = groupe.map(p => `<a href="#${p.id}"${p === v ? ' class="is-on" aria-current="true"' : ''}></a>`).join('');
      groupe.forEach((p, j) => { c.children[j].textContent = nomDe(p); });
    }
    suivre(pages, v);
  });
}

function glisser(i, doux = true) {
  if (!doux || reduced || Math.abs(i - cur) > 1) {            // plus d'une feuille d'écart : on y va d'un coup, la feuille apparaît en fondu
    piste.classList.remove('is-saut'); void piste.offsetWidth; piste.classList.add('is-saut');
    piste.scrollTo({ left: gaucheDe(i), behavior: 'auto' });
    cur = pose = i; ajuster(); peindre();
  } else piste.scrollTo({ left: gaucheDe(i), behavior: 'smooth' });
}
function montrer(id, { doux = true } = {}) {
  const i = pages.findIndex(v => v.id === id);
  if (i < 0) return;
  glisser(i, doux);
  noter(id);
  allerEn(hautDe(suite), doux);
}

// le glissement (doigt, pavé tactile, flèches) : hauteur ajustée à chaque image, puis état mis à jour une fois la feuille posée
let image = false, repos = 0;
piste.addEventListener('scroll', () => {
  if (!image) { image = true; requestAnimationFrame(() => { image = false; const i = ajuster(); if (i !== cur) { cur = i; peindre(); } }); }
  clearTimeout(repos);
  repos = setTimeout(() => {
    if (cur === pose) return;
    pose = cur; noter(pages[cur].id);
    if (suite.getBoundingClientRect().top < bar.offsetHeight - 60) allerEn(hautDe(suite));      // on lisait plus bas : la nouvelle feuille se lit depuis le haut
  }, 160);
}, { passive: true });

flPrec.addEventListener('click', () => { if (cur > 0) montrer(pages[cur - 1].id); });
flSuiv.addEventListener('click', () => { if (cur < dernier) montrer(pages[cur + 1].id); });
// un clic sur la feuille voisine, qui dépasse sur le côté, l'amène au centre
piste.addEventListener('click', e => {
  if (e.target.closest('.vue.is-cur')) return;
  const r = pages[cur].getBoundingClientRect();
  if (e.clientX < r.left && cur > 0) montrer(pages[cur - 1].id);
  else if (e.clientX > r.right && cur < dernier) montrer(pages[cur + 1].id);
});
addEventListener('keydown', e => {
  if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, select, textarea')) return;
  if (suite.getBoundingClientRect().top > innerHeight * .6) return;      // la photo d'ouverture occupe encore l'écran
  const j = cur + (e.key === 'ArrowRight' ? 1 : -1);
  if (pages[j]) { e.preventDefault(); montrer(pages[j].id); }
});

// la taille change (fenêtre, langue, formulaire de réservation) : même feuille au centre, hauteur recalculée
const recaler = () => { piste.scrollTo({ left: gaucheDe(cur), behavior: 'auto' }); ajuster(); };
if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => ajuster()); pages.forEach(p => ro.observe(p)); }
addEventListener('resize', recaler);
document.addEventListener('langchange', () => { habiller(); peindre(); });

habiller();
peindre();
recaler();
brancher(new Set(pages.map(v => v.id)), montrer);
