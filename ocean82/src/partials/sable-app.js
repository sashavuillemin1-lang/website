[[inc: site-core.js]]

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
