#!/usr/bin/env python3
"""Écrit une version « un seul fichier » de chaque page de pistes/ : polices et images intégrées, s'ouvre sans serveur.

    python3 src/pistes_solo.py sortie/

Produit ocean82-pistes.html (la présentation) et ocean82-piste-A/B/C-….html (les trois écrans d'accueil).
"""
import base64, os, re, sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
MIME = {'webp': 'image/webp', 'woff2': 'font/woff2', 'png': 'image/png', 'jpg': 'image/jpeg'}
PAGES = {'index.html': 'ocean82-pistes.html', 'a-heure-bleue.html': 'ocean82-piste-A-heure-bleue.html',
         'b-maquette.html': 'ocean82-piste-B-maquette.html', 'c-chocolat.html': 'ocean82-piste-C-chocolat.html'}


def data(rel):
    path = os.path.join(ROOT, 'assets', rel)
    return 'data:%s;base64,%s' % (MIME[rel.rsplit('.', 1)[1]], base64.b64encode(open(path, 'rb').read()).decode())


def inline(html):
    html = re.sub(r'<link rel="preload"[^>]*>\n?', '', html)
    html = re.sub(r'url\(\.\./assets/([\w./-]+)\)', lambda m: 'url(%s)' % data(m.group(1)), html)
    html = re.sub(r'\b(src|srcset)="\.\./assets/([\w./-]+)"', lambda m: '%s="%s"' % (m.group(1), data(m.group(2))), html)
    for src, dst in PAGES.items():                      # les liens entre pages suivent les nouveaux noms de fichiers
        html = html.replace('href="%s"' % src, 'href="%s"' % dst)
    left = re.findall(r'["(]\.\./assets/[\w./-]+', html)
    assert not left, 'références externes restantes : %s' % left[:4]
    return html


if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for src, dst in PAGES.items():
        html = inline(open(os.path.join(ROOT, 'pistes', src), encoding='utf-8').read())
        open(os.path.join(out, dst), 'w', encoding='utf-8').write(html)
        print('%-22s → %-36s %4d Ko' % (src, dst, len(html.encode()) / 1024))
