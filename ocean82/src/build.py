#!/usr/bin/env python3
"""Assemble les pages statiques des maquettes Ocean 82 à partir de src/<page>/ (aucune dépendance).

    python3 build.py            # construit site/ (les trois styles et leur présentation) et les premières propositions
    python3 build.py sable      # … ou une seule page
    python3 build.py --prune    # … et supprime de assets/img les déclinaisons qu'aucune page n'utilise
    python3 build.py --solo DIR [pages…]   # version « un seul fichier » (images, polices, scripts intégrés) : s'ouvre
                                           #   d'un double-clic, sans serveur. Par défaut : agencements, propositions,
                                           #   essais et styles actuels.

Macros disponibles dans page.html, style.css et app.js :
    [[pic: clé | sizes | alt fr | alt en | options]]   <picture> AVIF + WebP, dimensions et chargement différé
                                                        options : eager · class=… · w=… (largeur maxi)
    [[url: clé | largeur | ext]]                        URL d'une déclinaison (webp par défaut, la plus grande si largeur omise)
    [[hero: clé large | clé haute | alt fr | alt en | eager]]   image plein écran : cadrage large, ou haut sur écran vertical
    [[inc: fichier]]                                    inclusion depuis src/partials/
    [[slot: nom]]                                       emplacement propre à la page (src/<page>/slots.html)
    [[css]]  [[menu]]  [[digestifs]]  [[info.xxx]]      styles en ligne, carte, digestifs, coordonnées
    [[menu: section | froids chauds]]                   seulement quelques rubriques de la carte
    [[clé]]                                             valeur lue dans src/<page>/vars.json (chiffres mesurés, textes)
    [[#web]]…[[/web]]  [[#solo]]…[[/solo]]              bloc réservé à la version en ligne / à la version « un seul fichier »
"""
import base64, html, json, os, re, sys

from content import DIGESTIFS, INFO, MENU, SIDES, TAX

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..'))
MANIFEST = json.load(open(os.path.join(ROOT, 'assets', 'img', 'manifest.json')))
PAGES = {'hub': ('index.html', ''), 'immersion': ('immersion/index.html', '../'),
         'maison': ('maison/index.html', '../'), 'lagon': ('lagon/index.html', '../'),
         # version actuelle : vraies photos, défilé extérieur → vue → vivier, carte, vins, réservation
         'styles': ('site/index.html', '../'), 'sable': ('site/sable/index.html', '../../'),
         # style 1 retenu : trois essais, chacun avec sa sélection de photos (même gabarit, emplacements dans slots.html)
         'sable2': ('site/sable-2/index.html', '../../'), 'sable3': ('site/sable-3/index.html', '../../'),
         # à partir de l'essai 2 : une photo principale, puis la carte tout de suite — trois propositions
         'prop1': ('site/proposition-1/index.html', '../../'), 'prop2': ('site/proposition-2/index.html', '../../'),
         'prop3': ('site/proposition-3/index.html', '../../'),
         # proposition 3 retenue : la suite du site sans longue page à faire défiler — trois agencements à menus déroulants
         'agenc1': ('site/agencement-1/index.html', '../../'), 'agenc2': ('site/agencement-2/index.html', '../../'),
         'agenc3': ('site/agencement-3/index.html', '../../'),
         # agencement 2 (volets) retenu : trois versions qui font défiler la carte autrement, avec quelques mots sur la photo
         'vers1': ('site/version-1/index.html', '../../'), 'vers2': ('site/version-2/index.html', '../../'),
         'vers3': ('site/version-3/index.html', '../../'),
         'ecume': ('site/ecume/index.html', '../../'), 'classique': ('site/classique/index.html', '../../')}
SOLO_NAMES = {'vers1': 'ocean82-version-1-le-menu-defile-de-cote', 'vers2': 'ocean82-version-2-le-menu-s-empile',
              'vers3': 'ocean82-version-3-le-sommaire-suit',
              'agenc1': 'ocean82-agencement-1-menus-deroulants', 'agenc2': 'ocean82-agencement-2-volets',
              'agenc3': 'ocean82-agencement-3-pages-qui-coulissent',
              'prop1': 'ocean82-proposition-1-tout-de-suite-la-carte', 'prop2': 'ocean82-proposition-2-une-photo-de-plus',
              'prop3': 'ocean82-proposition-3-la-carte-par-dessus',
              'sable': 'ocean82-essai-1-la-cave', 'sable2': 'ocean82-essai-2-le-coucher-de-soleil', 'sable3': 'ocean82-essai-3-le-lagon',
              'ecume': 'ocean82-style-2-ecume', 'classique': 'ocean82-style-3-classique'}
used = set()
SOLO = False          # version « un seul fichier » : les images deviennent des data: URI
MIME = {'webp': 'image/webp', 'avif': 'image/avif', 'png': 'image/png', 'woff2': 'font/woff2'}
esc = lambda s: html.escape(s, quote=True)


def data_uri(path):
    return 'data:%s;base64,%s' % (MIME[path.rsplit('.', 1)[1]], base64.b64encode(open(path, 'rb').read()).decode())


def img_file(key, w, ext='webp'):
    return os.path.join(ROOT, 'assets', 'img', '%s-%d.%s' % (key, w, ext))


def solo_width(key, sizes, eager=False, cap=10 ** 6):
    """Une seule largeur par image, choisie d'après l'attribut sizes (la page est surtout vue dans un panneau étroit)."""
    px = [float(v) for v in re.findall(r'([\d.]+)px(?=\s*(?:,|$))', sizes)]
    vw = [float(v) for v in re.findall(r'([\d.]+)v[wh]', sizes)]
    target = max([2 * v for v in px] + [1280 if (v >= 90 and not px) else v / 100 * 480 * 2 for v in vw] + [360])
    target = min(target, 1280 if eager else 1100, cap)
    have = [w for w, _ in sizes_of(key) if w <= cap and os.path.exists(img_file(key, w))] or [sizes_of(key)[0][0]]
    return next((w for w in have if w >= 0.85 * target), have[-1])


def sizes_of(key):
    if key in MANIFEST:
        return MANIFEST[key]['variants']['']['sizes']
    slug, _, var = key.rpartition('-')
    return MANIFEST[slug]['variants'][var]['sizes']


def img_url(key, w, ext, prefix):
    used.add('%s-%d.%s' % (key, w, ext))
    return '%sassets/img/%s-%d.%s' % (prefix, key, w, ext)


def pic(prefix, key, sizes='100vw', alt_fr='', alt_en='', options=''):
    opts = options.split()
    cap = next((int(o[2:]) for o in opts if o.startswith('w=')), 10 ** 6)
    sz = [s for s in sizes_of(key) if s[0] <= cap] or sizes_of(key)[:1]
    W, H = sz[-1]
    cls = next((o[6:] for o in opts if o.startswith('class=')), '')
    if SOLO:
        w = solo_width(key, sizes, 'eager' in opts, cap); h = dict(sizes_of(key))[w] if w in dict(sizes_of(key)) else H
        return '<picture%s><img src="%s" width="%d" height="%d" alt="%s"%s decoding="async"></picture>' % (
            ' class="%s"' % cls if cls else '', data_uri(img_file(key, w)), w, h, esc(alt_fr),
            ' data-en-alt="%s"' % esc(alt_en) if alt_en else '')
    srcset = lambda ext: ', '.join('%s %dw' % (img_url(key, w, ext, prefix), w) for w, _ in sz)
    load = 'loading="eager" fetchpriority="high"' if 'eager' in opts else 'loading="lazy"'
    return ('<picture%s><source type="image/avif" srcset="%s" sizes="%s">'
            '<img src="%s" srcset="%s" sizes="%s" width="%d" height="%d" alt="%s"%s %s decoding="async"></picture>') % (
        ' class="%s"' % cls if cls else '', srcset('avif'), esc(sizes), img_url(key, W, 'webp', prefix), srcset('webp'),
        esc(sizes), W, H, esc(alt_fr), ' data-en-alt="%s"' % esc(alt_en) if alt_en else '', load)


def hero(prefix, wide, tall, alt_fr='', alt_en='', options=''):
    """Image plein écran : un cadrage large pour les écrans horizontaux, un cadrage haut pour les téléphones."""
    ws, ts = sizes_of(wide), sizes_of(tall)
    ts = [x for x in ts if x[0] <= 2000] or ts[:1]         # écrans en hauteur : un téléphone à 3 px par point demande ~2 000 px
    W, H = ws[-1]
    en = ' data-en-alt="%s"' % esc(alt_en) if alt_en else ''
    if SOLO:
        best = lambda key, sz, cap: max([x for x, _ in sz if x <= cap and os.path.exists(img_file(key, x))] or [sz[0][0]])
        ct, cw = (1600, 2400) if 'eager' in options.split() else (800, 1280)      # la photo d'ouverture est intégrée en plus haute définition
        return ('<picture><source media="(max-aspect-ratio: 4/5)" srcset="%s"><img src="%s" width="%d" height="%d" alt="%s"%s decoding="async"></picture>'
                % (data_uri(img_file(tall, best(tall, ts, ct))), data_uri(img_file(wide, best(wide, ws, cw))), W, H, esc(alt_fr), en))
    ss = lambda key, sz, ext: ', '.join('%s %dw' % (img_url(key, w, ext, prefix), w) for w, _ in sz)
    load = 'loading="eager" fetchpriority="high"' if 'eager' in options.split() else 'loading="lazy"'
    cover = '(min-aspect-ratio: %d/%d) 100vw, %dvh' % (W, H, round(100 * W / H))        # l'image couvre l'écran
    tall_w = 'max(100vw, %dvh)' % round(100 * ts[-1][0] / ts[-1][1])
    return ('<picture><source media="(max-aspect-ratio: 4/5)" type="image/avif" srcset="%s" sizes="%s">'
            '<source media="(max-aspect-ratio: 4/5)" srcset="%s" sizes="%s"><source type="image/avif" srcset="%s" sizes="%s">'
            '<img src="%s" srcset="%s" sizes="%s" width="%d" height="%d" alt="%s"%s %s decoding="async"></picture>') % (
        ss(tall, ts, 'avif'), tall_w, ss(tall, ts, 'webp'), tall_w, ss(wide, ws, 'avif'), cover,
        img_url(wide, W, 'webp', prefix), ss(wide, ws, 'webp'), cover, W, H, esc(alt_fr), en, load)


def price(p):
    return p if ('/' in p or '€' in p) else p + ' €'


def render_menu(wrap='section', only=None):
    """Carte complète (ou seulement les rubriques « only »), balisage sémantique commun ; chaque maquette l'habille avec son propre CSS."""
    out = []
    for sec in MENU:
        if only and sec['id'] not in only:
            continue
        rows = []
        for it in sec['items']:
            fr, en, pr = it[0], it[1], it[2]
            opts = ''
            if len(it) > 3:
                opts = '<ul class="dish-opts">%s</ul>' % ''.join(
                    '<li><span class="dish-name">%s <i lang="en">%s</i></span><span class="dots" aria-hidden="true"></span>'
                    '<span class="dish-price">%s</span></li>' % (esc(a), esc(b), price(c)) for a, b, c in it[3])
            rows.append('<li class="dish%s"><div class="dish-row"><span class="dish-name">%s</span>'
                        '<span class="dots" aria-hidden="true"></span><span class="dish-price">%s</span></div>'
                        '<p class="dish-en" lang="en">%s</p>%s</li>' % (' dish-long' if len(price(pr)) > 12 else '', esc(fr), price(pr), esc(en), opts))        # dish-long : prix très long (la langouste)
        sides = '<p class="carte-sides">%s <span lang="en">%s</span></p>' % (esc(SIDES[0]), esc(SIDES[1])) if sec.get('sides') else ''
        head = '<span class="carte-fr">%s</span> <span class="carte-en" lang="en">%s</span>' % (esc(sec['fr']), esc(sec['en']))
        body = '<ul class="carte-list">%s</ul>%s' % (''.join(rows), sides)
        if wrap == 'details':
            out.append('<details class="carte-sec" id="carte-%s"%s><summary>%s</summary>%s</details>' % (
                sec['id'], ' open' if sec['id'] == 'poissons' else '', head, body))
        else:
            out.append('<section class="carte-sec" id="carte-%s" data-title="%s" data-title-en="%s"><h3>%s</h3>%s</section>' % (
                sec['id'], esc(sec['fr']), esc(sec['en']), head, body))
    return '\n'.join(out)


def render_digestifs():
    out = []
    for fr, en, items in DIGESTIFS:
        rows = ''.join('<li><span class="dish-name">%s</span><span class="dots" aria-hidden="true"></span>'
                       '<span class="dish-price">%s</span></li>' % (esc(n), price(p)) for n, p in items)
        out.append('<div class="dig"><h4 data-en="%s">%s</h4><ul>%s</ul></div>' % (esc(en), esc(fr), rows))
    return '\n'.join(out)


def minify_css(s):
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    s = re.sub(r'\s+', ' ', s)
    s = re.sub(r'\s*([{};,>])\s*', r'\1', s)
    return s.replace(';}', '}').strip()


_slots = {}
def page_slots(page):
    """Les emplacements d'une page : src/<page>/slots.html, découpé sur les lignes « <!--slot: nom--> »."""
    if page not in _slots:
        parts = re.split(r'^<!--slot: ([\w-]+)-->[ \t]*\n', open(os.path.join(HERE, page, 'slots.html'), encoding='utf-8').read(), flags=re.M)
        _slots[page] = {parts[i]: parts[i + 1].rstrip('\n') for i in range(1, len(parts), 2)}
    return _slots[page]


def expand(text, page, prefix):
    src = os.path.join(HERE, page)
    vpath = os.path.join(src, 'vars.json')        # textes et chiffres propres à une page : [[clé]]
    page_vars = json.load(open(vpath, encoding='utf-8')) if os.path.exists(vpath) else {}
    keep, drop = ('solo', 'web') if SOLO else ('web', 'solo')
    text = re.sub(r'\[\[#%s\]\].*?\[\[/%s\]\]\n?' % (drop, drop), '', text, flags=re.S)
    text = re.sub(r'\[\[[#/]%s\]\]\n?' % keep, '', text)

    def macro(m):
        body = m.group(1).strip()
        name, _, rest = body.partition(':')
        name = name.strip(); args = [a.strip() for a in rest.split('|')] if rest else []
        if name == 'pic':
            return pic(prefix, *args)
        if name == 'hero':
            return hero(prefix, *args)
        if name == 'url':
            key = args[0]; sz = sizes_of(key)
            w = int(args[1]) if len(args) > 1 and args[1] else sz[-1][0]
            if SOLO:        # la plus grande déclinaison disponible, sans dépasser la largeur demandée (1 280 px au plus)
                have = [x for x, _ in sz if x <= min(w, 1280) and os.path.exists(img_file(key, x))]
                return data_uri(img_file(key, have[-1] if have else w))
            return img_url(key, w, args[2] if len(args) > 2 else 'webp', prefix)
        if name == 'inc':
            return expand(open(os.path.join(HERE, 'partials', args[0]), encoding='utf-8').read(), page, prefix)
        if name == 'css':
            return '<style>%s</style>' % minify_css(expand(open(os.path.join(src, 'style.css'), encoding='utf-8').read(), page, prefix))
        if name == 'menu':         # [[menu]] · [[menu: details]] · [[menu: section | froids chauds potages]] (quelques rubriques seulement)
            return render_menu(args[0] if args and args[0] else 'section', args[1].split() if len(args) > 1 else None)
        if name == 'digestifs':
            return render_digestifs()
        if name.startswith('info.'):
            return esc(INFO[name[5:]])
        if name == 'tax':
            return '%s <span lang="en">%s</span>' % (esc(TAX[0]), esc(TAX[1]))
        if name == 'root':
            return prefix
        if name == 'slot':         # emplacement propre à la page : bloc « <!--slot: nom--> » de src/<page>/slots.html
            return expand(page_slots(page)[args[0]], page, prefix)
        if name in page_vars:      # la valeur peut elle-même contenir des macros et des blocs [[#web]] / [[#solo]]
            return expand(page_vars[name], page, prefix)
        raise SystemExit('macro inconnue dans %s : [[%s]]' % (page, body))

    return re.sub(r'\[\[(.+?)\]\]', macro, text, flags=re.S)


def build(page):
    out, prefix = PAGES[page]
    src = os.path.join(HERE, page)
    if not os.path.exists(os.path.join(src, 'page.html')):
        return False
    dest = os.path.join(ROOT, out)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    page_html = expand(open(os.path.join(src, 'page.html'), encoding='utf-8').read(), page, prefix)
    open(dest, 'w', encoding='utf-8').write(page_html)
    total = len(page_html.encode())
    for f in sorted(os.listdir(src)):
        if f.endswith('.js'):
            js = expand(open(os.path.join(src, f), encoding='utf-8').read(), page, prefix)
            open(os.path.join(os.path.dirname(dest), f), 'w', encoding='utf-8').write(js)
            total += len(js.encode())
    print('%-10s → %-22s %6.1f Ko (HTML + CSS en ligne + JS)' % (page, out, total / 1024))
    return True


def bundle(page, prefix):
    """Les modules (utilitaires, visionneuse 360° si la page s'en sert, script de la page) réunis en un seul script classique."""
    read = lambda *p: open(os.path.join(*p), encoding='utf-8').read()
    strip = lambda js: re.sub(r'^export\s+', '', js, flags=re.M)
    app = expand(read(HERE, page, 'app.js'), page, prefix)
    pano = 'pano.js' in app
    app = re.sub(r"^import\s*\{([^}]*)\}\s*from\s*'[^']*?(pano|site)\.js';?[ \t]*$", r'const {\1} = __\2;', app, flags=re.M)
    app = re.sub(r"import\(\s*(?:R\s*\+\s*)?'[^']*pano\.js'\s*\)", 'Promise.resolve(__pano)', app)
    assert not re.search(r'^\s*import\s|\bimport\(', app, flags=re.M), 'import non converti dans %s/app.js' % page
    mods = "const __site=(function(){\n%s\nreturn {getLang, setLang, initLang, reveal, initReservation};})();\n" % strip(read(ROOT, 'assets', 'js', 'site.js'))
    if pano:
        mods = "const __pano=(function(){\n%s\nreturn {Pano, ease, blendViews};})();\n" % strip(read(ROOT, 'assets', 'js', 'pano.js')) + mods
    return "(function(){'use strict';\n%s(async function(){\n%s\n})();\n})();" % (mods, app), pano


def build_solo(page, outdir, hires=False):
    """Une maquette en un seul fichier HTML : tout est intégré, la page s'ouvre sans serveur (double-clic, pièce jointe)."""
    _, prefix = PAGES[page]
    out = expand(open(os.path.join(HERE, page, 'page.html'), encoding='utf-8').read(), page, prefix)
    asset = lambda *p: data_uri(os.path.join(ROOT, 'assets', *p))
    out = re.sub(r'<link rel="(?:preload|modulepreload)"[^>]*>\n?', '', out)
    out = re.sub(r'(url\(|src=")(?:\.\./)*assets/(img|fonts)/([\w.-]+)', lambda m: m.group(1) + asset(m.group(2), m.group(3)), out)
    out = re.sub(r'href="(?:\.\./)+index\.html"', 'href="#"', out)
    js, pano = bundle(page, prefix)
    script = '<script>%s</script>' % js
    if pano:        # panoramas de la visite : aperçus + version nette (4096 px pour la proposition 1, 2048 px sinon)
        size = 4096 if hires else 2048
        inline = {}
        for scene in ('ciel', 'entree', 'salle', 'terrasse'):
            inline['%s-512.webp' % scene] = asset('pano', '%s-512.webp' % scene)
            inline['%s-%d.avif' % (scene, size)] = asset('pano', '%s-%d.avif' % (scene, size))
        alias = ("for(const s of ['ciel','entree','salle','terrasse'])for(const k of ['-2048.avif','-2048.webp','-4096.avif','-4096.webp'])"
                 "a[s+k]=a[s+k]||a[s+'-%d.avif'];" % size)
        script = '<script>window.O82_INLINE=(function(){const a=%s;%sreturn a})();</script>\n' % (json.dumps(inline, separators=(',', ':')), alias) + script
    tag = '<script type="module" src="app.js"></script>'
    assert out.count(tag) == 1, page
    out = out.replace(tag, script)
    left = sorted(set(re.findall(r'["\'(](?:\.\./)*assets/(?!pano/)[\w./-]+', out)))      # (les panoramas passent par O82_INLINE)
    assert not left, 'références externes restantes dans %s : %s' % (page, left[:5])
    os.makedirs(outdir, exist_ok=True)
    dest = os.path.join(outdir, (SOLO_NAMES.get(page) or 'ocean82-%d-%s' % (list(PAGES).index(page), page)) + '.html')
    open(dest, 'w', encoding='utf-8').write(out)
    print('%-10s → %-44s %5.1f Mo (fichier unique)' % (page, dest, len(out.encode()) / 1e6))


if __name__ == '__main__':
    if '--solo' in sys.argv:
        SOLO = True
        i = sys.argv.index('--solo'); outdir = sys.argv[i + 1]
        for p in (sys.argv[i + 2:] or list(SOLO_NAMES)):          # par défaut : les trois styles de la version actuelle
            build_solo(p, outdir, hires=(p == 'immersion'))
        sys.exit(0)
    only = [a for a in sys.argv[1:] if not a.startswith('--')]
    built = [p for p in PAGES if (not only or p in only) and build(p)]
    if '--prune' in sys.argv:
        if set(built) != set(PAGES):
            raise SystemExit('--prune exige que toutes les pages soient construites')
        d = os.path.join(ROOT, 'assets', 'img'); n = 0
        for f in os.listdir(d):
            if f.endswith(('.avif', '.webp')) and f not in used and not f.startswith(('hub-', 'logo-', 'apercu-')):
                os.remove(os.path.join(d, f)); n += 1
        print('%d déclinaisons inutilisées supprimées, %d conservées' % (n, len(used)))
