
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
