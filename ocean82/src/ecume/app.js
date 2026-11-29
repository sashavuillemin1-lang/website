[[inc: site-core.js]]

// ------------------------------------------------------------------ le défilé « promenade » : la rangée de photos glisse de côté
const defile = $('.promenade'), stage = $('.stage', defile), track = $('#track');
const cards = $$('.pm-card', track), chaps = $$('.pm-chap', track), steps = $$('.pm-steps button', defile), fill = $('.pm-fill', defile);
const pinned = !reduced;                       // animations réduites : la rangée se fait glisser à la main, sans épinglage
if (pinned) html.classList.add('defile-on');
let span = 0, vw = 0, centers = [], marks = [], active = -1;
function measure() {
  vw = stage.clientWidth;
  span = Math.max(0, track.scrollWidth - vw);                       // distance horizontale à parcourir…
  defile.style.height = pinned ? `calc(100svh + ${Math.round(span)}px)` : '';      // … offerte en défilement vertical
  centers = cards.map(c => c.offsetLeft + c.offsetWidth / 2);
  marks = chaps.map(c => c.offsetLeft);
}
measure();
addEventListener('resize', measure);
addEventListener('load', measure);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); onScroll(); });
onFrame(() => {
  if (!pinned) return;
  const p = progress(defile), x = p * span;
  track.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`;
  fill.style.transform = `scaleX(${p.toFixed(4)})`;
  // chaque photo glisse un peu moins vite que son cadre : un léger effet de profondeur
  cards.forEach((c, i) => c.style.setProperty('--px', (clamp((centers[i] - x - vw / 2) / vw, -1, 1) * -5).toFixed(2) + '%'));
  let idx = 0;
  marks.forEach((m, i) => { if (m - x < vw * 0.6) idx = i; });
  if (idx !== active) { active = idx; steps.forEach((b, i) => b.setAttribute('aria-current', String(i === idx))); }
  html.classList.toggle('pm-parti', p > 0.012);
});
steps.forEach((b, i) => b.addEventListener('click', () => scrollToProgress(defile, clamp((marks[i] - vw * 0.06) / Math.max(1, span), 0, 1))));

initCarte('onglets');
