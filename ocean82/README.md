# Ocean 82 — maquettes de refonte

Maquettes pour le site d'Ocean 82 (restaurant français, Grand Case, Saint-Martin), construites à partir des contenus de
<https://ocean82.fr> : mêmes textes, même carte 2027, mêmes photos — recadrées et allégées.

## Version actuelle : trois styles, trois défilés (`site/`)

Cap retenu : pas de 3D, les vraies photos du restaurant, un site simple et professionnel dans l'esprit de celui du Coco
Beach. Dans les trois styles on voit le restaurant de l'extérieur, la vue et le vivier en faisant défiler la page, puis la
carte, la cave et les vins, la réservation, la galerie et le contact. Chaque style a sa propre animation de défilement, sa
mise en page et sa sélection de photos :

| Dossier | Style | Le défilé | La carte |
| --- | --- | --- | --- |
| `site/index.html` | Présentation : les trois versions en cours, et un lien vers les étapes précédentes | | |
| `site/sable/`, `sable-2/`, `sable-3/` | 1 · **Sable** (style retenu, trois essais de photos) — blanc, sable et chocolat, capitales géométriques (le plus proche du Coco Beach) | « fondu » : cinq ou six photos plein écran qui se fondent l'une dans l'autre | quatre assiettes en photos, puis une feuille à deux colonnes |
| `site/ecume/` | 2 · **Écume** — page blanche et bleu lagon, serif doux, formes arrondies | « promenade » : neuf photos passent de droite à gauche | en onglets, une rubrique à la fois, avec sa photo |
| `site/classique/` | 3 · **Classique** — crème et chocolat, serif à l'italique, photos en arche | « rideau » : écran partagé, chaque photo se lève sur la précédente | une colonne, comme une carte imprimée ; la photo change selon la rubrique |

### En cours : les volets, trois manières de faire défiler le menu

Dernier retour : l'agencement 2 (les volets) plaît, mais la photo d'ouverture sans aucun texte ne plaît pas non plus, et
le restaurant demande plusieurs versions avec d'autres manières de faire défiler le menu. Trois versions partent donc
des volets. La carte y tient en une seule ligne, « Les plats », **ouverte dès l'arrivée** : après la photo, on fait
défiler le menu sans rien avoir à cliquer. Les autres lignes (carte des vins, digestifs, réserver, le lieu, la galerie)
se déplient d'un clic, une seule à la fois ; refermées, les six lignes tiennent sur un écran.

| Dossier | Version | Comment le menu défile | Sur la photo d'ouverture |
| --- | --- | --- | --- |
| `site/version-1/` | 1 · **Le menu défile de côté** | la carte est une bande de colonnes ; sur un écran large et assez haut elle reste accrochée et le défilement de la page fait passer les colonnes de droite à gauche ; sur téléphone on la fait glisser du doigt ; ruban de rubriques, flèches, jauge | le titre et les deux boutons en bas à gauche |
| `site/version-2/` | 2 · **Le menu s'empile** | chaque rubrique est une feuille ; la suivante monte et recouvre la précédente, comme la carte recouvre la photo ; une feuille plus haute que l'écran se lit d'abord jusqu'en bas ; la ligne du volet dit où l'on en est (« Les pâtes · 2 / 5 ») | une ligne fine en haut, les deux boutons en bas |
| `site/version-3/` | 3 · **Le sommaire suit** | la carte défile d'un seul tenant ; ses rubriques restent accrochées à côté (en ruban sur téléphone) et celle qu'on lit s'allume | le titre en bas, au centre, au-dessus de la flèche |

Dans les trois, la photo porte de nouveau quelques mots, sans le bandeau « Bienvenue chez Ocean 82 » et jamais au milieu
de l'image. La manière de faire défiler et la façon d'écrire sur la photo se choisissent séparément.

- Base commune : `src/partials/vol-page.html` (gabarit), `vol-liste.html` (la liste de volets), `vol-style.css`,
  `vol-app.js` ; chaque version fournit son ouverture et sa carte dans `src/versN/slots.html`, sa mécanique dans
  `style.css` et `app.js`.
- Un volet n'est rogné que pendant son mouvement : au repos, la carte ouverte peut garder des éléments accrochés à
  l'écran (`position: sticky`) pendant qu'on la fait défiler.
- Version 1 : si l'écran est trop bas pour que la bande tienne en hauteur (fenêtre de moins de 700 px environ), ou avec
  les animations réduites, la bande n'est pas accrochée — on la fait glisser, comme sur téléphone.
- Une adresse comme `…/version-2/#r-poissons` ouvre la carte sur une rubrique ; `…#vins` déplie une ligne.
- Dans la carte, un prix très long (la langouste : « 41 € / livre · 90 € / kg ») porte la classe `dish-long` et passe
  sous le nom du plat dans les colonnes étroites.

### Des menus, plus de longue page

Retour précédent : le style de la proposition 3 plaît et son ouverture est gardée (la table et les verres au coucher du
soleil), avec deux demandes : une photo de meilleure qualité, et des menus qui se déroulent pour atteindre la carte, la
cave, etc., au lieu de faire défiler tout le site sur une longue page. Trois agencements partent donc de la proposition 3 :
même ouverture, puis **une seule rubrique à l'écran à la fois**.

| Dossier | Agencement | Comment on change de rubrique |
| --- | --- | --- |
| `site/agencement-1/` | 1 · **Menus déroulants** | trois menus qui se déroulent dans la barre du haut (La carte, La cave, Le restaurant) et un menu déroulant dans la page, qui nomme la rubrique affichée et reste accroché sous la barre |
| `site/agencement-2/` | 2 · **Volets** | tout le site tient en une liste de dix lignes, en trois groupes ; chaque ligne se déplie, une seule à la fois, et la ligne ouverte reste en haut de l'écran |
| `site/agencement-3/` | 3 · **Pages qui coulissent** | les rubriques sont des feuilles côte à côte : flèches, onglets, glissement du doigt ou clavier ; la feuille voisine dépasse sur le côté |

**L'agencement 2 (les volets) est retenu.** À la demande du restaurant, tout le texte qui était posé sur la photo
d'ouverture est retiré (le bandeau « Bienvenue chez Ocean 82 », le titre, la phrase et les deux boutons) : la photo
s'affiche seule, avec la barre du haut et une flèche pour descendre. Son voile sombre, qui servait à lire ce texte, est
presque supprimé. Le titre de la page reste dans le code, sans s'afficher, pour les lecteurs d'écran et les moteurs de
recherche (`src/partials/nav-ouverture.html`, commun aux trois agencements). Cette ouverture sans texte n'a finalement
pas plu non plus : les versions en cours (ci-dessus) y remettent quelques mots.

Les dix rubriques sont les mêmes partout : les entrées, les pâtes, poissons & vivier, viandes & volailles, fromages &
desserts (la carte) ; la carte des vins, les digestifs (la cave) ; réserver, le restaurant, la galerie. La carte 2027 ne
contient pas de menu à prix fixe : s'il en existe (dégustation, enfant…), chacun deviendra une rubrique de plus. La carte
des vins n'est toujours pas publiée : sa rubrique porte une note de maquette.

- Contenus communs : `src/partials/nav-*.html` (un fichier par rubrique), `nav-vues.html` (les dix rubriques des
  agencements 1 et 3), `nav-ouverture.html` (la photo), `nav-style.css`, `nav-commun.js`. Chaque agencement a sa
  navigation dans `src/agencN/` (`slots.html`, `style.css`, `app.js`).
- Les liens internes (`#carte`, `#vins`, `#reserver`…) affichent la rubrique au lieu de faire défiler ; une adresse comme
  `…/agencement-1/#vins` ouvre directement la carte des vins.
- Les photos d'une rubrique ne se chargent que lorsqu'on l'ouvre. Sans JavaScript, toutes les rubriques s'affichent à la
  suite ; avec les animations réduites, rien n'est épinglé.
- `[[menu: section | froids chauds potages]]` (dans `build.py`) ne rend que les rubriques de la carte demandées.

**La photo d'ouverture.** L'original publié sur le site ne fait que 1 200 px de large. Elle est agrandie (Real-ESRGAN),
puis déclinée plus large que les autres photos (jusqu'à 3 200 px, 2 000 px pour le cadrage des téléphones), avec un
encodage plus fin et une légère accentuation (`OUVERTURE` dans `src/images.py`). Les téléphones ne recevaient que la
version 960 px ; la photo n'est plus agrandie de 1 % au repos et son voile est allégé. Avec le fichier d'origine du
photographe, elle serait encore plus nette.

### Une photo principale, puis la carte

Retour précédent : l'essai 2 (ouverture au coucher du soleil) plaît, mais il y a trop de photos au défilement. Trois
propositions partent donc de cet essai avec une seule photo principale, puis la carte tout de suite :

| Dossier | Proposition | En faisant défiler |
| --- | --- | --- |
| `site/proposition-1/` | 1 · **Tout de suite la carte** | la photo (qui ne prend pas tout l'écran : le haut de la carte se voit dès l'arrivée), puis la carte |
| `site/proposition-2/` | 2 · **Une photo de plus** | la photo plein écran, le vivier en fondu, puis la carte |
| `site/proposition-3/` | 3 · **La carte par-dessus** | la photo plein écran reste en place et la carte glisse dessus ; plus bas, une photo de la cave en bandeau avant les vins |

**La proposition 3 est retenue.** Le bloc « Nous sommes de retour » (le texte sur le cyclone Irma et la signature) a été
retiré des trois propositions, à la demande du restaurant.

Dans les trois, l'ordre des sections devient : carte, vins, réservation, restaurant, galerie (le menu du haut suit). La
rangée d'assiettes et le grand bandeau ont disparu ; la galerie garde huit photos. Le gabarit est
`src/partials/prop-page.html`, les styles `prop-style.css` ; chaque proposition fournit son ouverture dans
`src/<proposition>/slots.html`. `site/index.html` présente maintenant les trois versions en cours, avec une courte vidéo de
chacune, et renvoie vers ces propositions et les étapes précédentes.

Sur la photo du coucher de soleil, le bord du garde-corps vitré dessinait un fin trait sombre en travers du ciel, à
l'endroit du titre : il est effacé à la préparation des images (`RETOUCH` dans `src/images.py`). L'original n'est pas modifié.

### Style 1 retenu : trois essais de photos

Le style 1 est retenu. Il est décliné en trois essais qui ne diffèrent que par le choix et l'ordre des photos (même
gabarit, mêmes textes). Aucun ne commence par le restaurant vu du ciel : il vient en dernier.

| Dossier | Essai | Le défilé, dans l'ordre |
| --- | --- | --- |
| `site/sable/` | 1 · **La cave d'abord** | les bouteilles de la cave, le magret, les langoustes, la terrasse à l'heure bleue, le restaurant et le village |
| `site/sable-2/` | 2 · **Le coucher du soleil d'abord** | les verres au coucher du soleil, les huîtres, l'allée de la cave, les langoustes, le restaurant de face |
| `site/sable-3/` | 3 · **Le lagon d'abord** | les macarons face au lagon, les cuisses de grenouille, les langoustes, la cave vitrée, la sphère au chocolat, le restaurant et le morne |

Le gabarit commun est
`src/partials/sable-page.html` ; chaque essai ne fournit que son défilé et ses photos dans `src/<essai>/slots.html`
(blocs `<!--slot: nom-->`, repris dans le gabarit par la macro `[[slot: nom]]`). Pour changer une photo ou l'ordre des
scènes, c'est le seul fichier à modifier.

Les photos du défilé ne sont demandées au réseau qu'une scène à l'avance : le premier écran pèse 0,3 à 0,5 Mo.

Ce qui est commun vit dans `src/partials/` : `site-head.html` et `site-foot.html` (en-tête, pied de page), `site-core.css`
et `site-core.js` (barre du haut, boutons, lignes de la carte, réservation, langues), et les blocs de texte partagés
(`site-vins-txt.html`, `site-resa-info.html`, `reservation.html`). Chaque défilé a sa feuille de style
(`defile-fondu.css`, `defile-promenade.css`, `defile-rideau.css`) ; son script, la mise en page des sections et le choix
des photos sont dans `src/<style>/` (`page.html`, `style.css`, `app.js`).

Sans animation (réglage « réduire les animations ») ou sans JavaScript, rien n'est épinglé : les scènes se suivent
simplement, la rangée du style 2 se fait glisser à la main, et la carte en onglets redevient une liste complète.

À compléter : la carte des vins. Elle n'est pas publiée sur le site actuel ; un encadré en tient la place dans la section
« La cave & les vins », au-dessus de la sélection des digestifs.

## Premières propositions (non retenues)

| Dossier | Proposition |
| --- | --- |
| `index.html` | Page de présentation : les trois maquettes, comparatif avant/après, poids mesurés |
| `immersion/` | 1 · **Immersion** — sombre, cinématographique : on entre dans le restaurant en faisant défiler la page |
| `maison/` | 2 · **La Maison** — claire, éditoriale, aux couleurs de la marque |
| `lagon/` | 3 · **Lagon** — colorée, moderne : du lagon au coucher du soleil |

## Pistes « luxe épuré » avec décor 3D (`pistes/`, non retenues)

Deuxième essai, lui aussi écarté au profit des vraies photos : luxe épuré, restaurant modélisé en 3D stylisé, la carte et
le vivier au premier plan, dans l'esprit du site du Rainbow Café.

| Fichier | Piste |
| --- | --- |
| `pistes/index.html` | Présentation des trois pistes (écran d'accueil + écran suivant + téléphone) |
| `pistes/a-heure-bleue.html` | A · **Heure bleue** — nocturne, plein écran, Bodoni Moda |
| `pistes/b-maquette.html` | B · **Maquette** — ivoire, maquette d'architecte annotée, Cormorant Garamond |
| `pistes/c-chocolat.html` | C · **Chocolat** — couleurs du logo, la carte dès l'accueil, capitales Jost |

Ce sont des écrans d'accueil, pas des sites complets. Les images 3D (`assets/3d/`) sortent d'un modèle Blender décrit par
un script, sans interface : `src/3d/scene.py` (voir l'en-tête du fichier pour les ambiances et les vues disponibles).

Pour les partager sans serveur, `python3 src/pistes_solo.py sortie/` écrit chaque page en un seul fichier (polices et images
intégrées).

```bash
pip install bpy            # Blender en module Python (≈ 430 Mo)
python src/3d/scene.py bleue face sortie.png 2000 1250 64
```

## Voir les maquettes

Ce sont des pages statiques, sans serveur d'application ni dépendance :

```bash
cd ocean82 && python3 -m http.server 8000
```

puis ouvrir <http://localhost:8000/site/> (version actuelle ; la racine montre les premières propositions). (Un simple double-clic sur les fichiers ne suffit pas : les modules JavaScript et la
visite 360° demandent un serveur web.)

### Sans serveur : une maquette = un fichier

```bash
python3 src/build.py --solo sortie/
```

écrit les trois versions (`ocean82-version-1-le-menu-defile-de-cote.html`, …), les trois agencements, les trois propositions, les trois essais et
les deux autres styles : images, polices et scripts sont intégrés dans chaque fichier (1 à 3 Mo). Ils s'ouvrent d'un double-clic et se partagent en pièce jointe.
Pour les premières propositions : `python3 src/build.py --solo sortie/ immersion maison lagon`.

## Modifier

Les pages sont assemblées à partir de `src/` par un petit script Python sans dépendance :

```bash
python3 src/build.py            # reconstruit toutes les pages
python3 src/build.py sable      # … ou une seule
```

- `src/content.py` — la carte (français / anglais), les digestifs, les coordonnées : une seule source pour les trois maquettes.
- `src/<page>/page.html`, `style.css`, `app.js` — gabarit, styles (intégrés dans la page à la construction) et script de chaque maquette.
- `src/partials/` — ce que les pages partagent : icônes, en-tête, pied de page, réservation, socle de styles et de scripts.
- `assets/js/pano.js` — la visionneuse 360° (WebGL, aucune bibliothèque) ; `assets/js/site.js` — bascule FR/EN, réservation.
- `assets/img/`, `assets/pano/` — photos déclinées en AVIF/WebP ; `assets/img/manifest.json` indique pour chaque image
  la photo d'origine sur ocean82.fr et le cadrage appliqué.
- `assets/video/` — courtes vidéos des trois versions en cours, montrées sur la page de présentation `site/index.html`
  (et celles des trois propositions de l'étape précédente).

## Photos

Toutes les images proviennent du site actuel (27 photos sont utilisées par les trois styles). `src/images.py` les recadre autour d'un point d'intérêt, redresse des vues
« à plat » à partir des quatre panoramas 360°, et exporte chaque déclinaison en plusieurs largeurs. Les panoramas publiés sur
le site ne font que 1 920 px de large : ils ont été agrandis (Real-ESRGAN) avant redimensionnement, comme les quelques photos
trop petites pour être montrées en grand (langoustes du vivier, macarons, magret, coucher de soleil…). Avec les fichiers d'origine
du photographe, il suffit de relancer le script pour obtenir une visite plus fine.

## Limites d'une maquette

- Le formulaire de réservation n'envoie rien à un serveur : il prépare un message WhatsApp ou un courriel.
- Les pictogrammes d'allergènes de la carte papier ne sont pas reproduits.
- Les pages portent `noindex` pour ne pas concurrencer le site en ligne.
