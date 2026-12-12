#!/usr/bin/env python3
"""Põe a versão de cada CSS e JS nos links das páginas (?v=<hash>), para o browser
descarregar logo a versão nova depois de cada alteração. Correr antes de cada commit
que mude ficheiros em assets/.  Uso: python3 tools/versao.py"""
import glob, hashlib, os, re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)
FICHEIROS = ['styles.css', 'main.js', 'clientes.js', 'globo-pontos.js', 'gsap.min.js', 'motion.js']
versao = {f: hashlib.sha1(open('assets/' + f, 'rb').read()).hexdigest()[:8] for f in FICHEIROS}
for p in glob.glob('*.html') + glob.glob('en/*.html') + glob.glob('decora/*.html'):
    s = open(p).read(); o = s
    for f, v in versao.items():
        s = re.sub(r'(assets/' + re.escape(f) + r')(\?v=[0-9a-f]+)?"', r'\1?v=' + v + '"', s)
    if s != o:
        open(p, 'w').write(s); print('actualizado', p)
