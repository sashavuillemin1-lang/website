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
| `site/index.html` | Présentation : les trois propositions en cours, et un lien vers les étapes précédentes | | |
| `site/sable/`, `sable-2/`, `sable-3/` | 1 · **Sable** (style retenu, trois essais de photos) — blanc, sable et chocolat, capitales géométriques (le plus proche du Coco Beach) | « fondu » : cinq ou six photos plein écran qui se fondent l'une dans l'autre | quatre assiettes en photos, puis une feuille à deux colonnes |
| `site/ecume/` | 2 · **Écume** — page blanche et bleu lagon, serif doux, formes arrondies | « promenade » : neuf photos passent de droite à gauche | en onglets, une rubrique à la fois, avec sa photo |
| `site/classique/` | 3 · **Classique** — crème et chocolat, serif à l'italique, photos en arche | « rideau » : écran partagé, chaque photo se lève sur la précédente | une colonne, comme une carte imprimée ; la photo change selon la rubrique |

### En cours : une photo principale, puis la carte

Dernier retour : l'essai 2 (ouverture au coucher du soleil) plaît, mais il y a trop de photos au défilement. Trois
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
`src/<proposition>/slots.html`. `site/index.html` présente ces trois propositions, avec une courte vidéo de chacune, et
renvoie vers les étapes précédentes.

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

écrit les trois propositions (`ocean82-proposition-1-tout-de-suite-la-carte.html`, …), les trois essais et les deux autres
styles : images, polices et scripts sont intégrés dans chaque fichier (1 à 3 Mo). Ils s'ouvrent d'un double-clic et se partagent en pièce jointe.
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
- `assets/video/` — courtes vidéos des trois propositions en cours, montrées sur la page de présentation `site/index.html`.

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
