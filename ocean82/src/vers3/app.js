[[inc: vol-app.js]]

// ------------------------------------------------------------------ version 3 « Le sommaire suit »
// La carte défile d'un seul tenant ; la rubrique qu'on lit s'allume dans le sommaire, qui reste accroché à l'écran.
const som = $('#som'), liensSom = $$('a', som);
let rubCourante = null;
const mesurer = () => voletCarte.style.setProperty('--hc', hautCarte() + 'px');      // hauteur prise par la barre et la ligne du volet
function allumer() {
  if (!ouvert(voletCarte)) return;
  const seuil = hautCarte() + 90;
  let r = rubriques[0];
  for (const x of rubriques) if (x.getBoundingClientRect().top <= seuil) r = x;
  if (r === rubCourante) return;
  rubCourante = r;
  for (const a of liensSom) a.classList.toggle('is-cur', a.getAttribute('href') === '#' + ancreDe(r));
  const a = liensSom.find(x => x.classList.contains('is-cur'));      // sur téléphone, le ruban garde la rubrique en cours à l'écran
  if (a && som.scrollWidth > som.clientWidth) som.scrollTo({ left: a.offsetLeft - (som.clientWidth - a.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
}
auChangement.push(mesurer, allumer);
addEventListener('resize', mesurer);
mesurer();
onFrame(allumer);
brancher(new Set([...volets, ...rubriques].map(ancreDe)), montrer);
