[[inc: site-core.js]]

// ------------------------------------------------------------------ le défilé « rideau » : écran partagé, chaque photo se lève sur la précédente
const defile = $('.rideau'), stage = $('.stage', defile), scenes = $$('.rd-scene', defile), steps = $$('.rd-steps button', defile), jauge = $('.rd-jauge', defile), n = scenes.length;
const pinned = !reduced;                       // animations réduites : les scènes se suivent, texte et photo côte à côte
if (pinned) html.classList.add('defile-on');
const LEVER = 0.55;                            // part d'une étape pendant laquelle le rideau se lève
let active = -1;
onFrame(() => {
  if (!pinned) return;
  const p = progress(defile), x = p * n;       // 0 … n : position dans le défilé
  scenes.forEach((s, i) => {
    const photo = s.querySelector('.rd-photo');
    const up = i ? smooth(clamp((x - (i - LEVER)) / LEVER, 0, 1)) : 1;          // 0 : rideau baissé, 1 : photo entièrement levée
    photo.style.setProperty('--clip', ((1 - up) * 100).toFixed(2) + '%');
    // la photo qui arrive monte légèrement dans son cadre, celle qui est en place dérive doucement
    const drift = clamp(x - i, -1, 1.2);
    photo.style.setProperty('--ty', ((1 - up) * 4 - drift * 2.4).toFixed(2) + '%');
  });
  const idx = clamp(Math.floor(x + LEVER * 0.5), 0, n - 1);                      // le texte change à mi-course du rideau
  if (idx !== active) {
    active = idx;
    scenes.forEach((s, i) => s.classList.toggle('is-on', i === idx));
    steps.forEach((b, i) => b.setAttribute('aria-current', String(i === idx)));
  }
  jauge.style.setProperty('--p', p.toFixed(4));
});
steps.forEach((b, i) => b.addEventListener('click', () => scrollToProgress(defile, clamp((i + 0.3) / n, 0, 1))));

initCarte('ancres');
