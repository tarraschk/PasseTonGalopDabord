#!/usr/bin/env python3
"""Assemble src/ en index.html, style.css et jeu.js.   Usage : python3 assembler.py"""
import re, sys, pathlib, hashlib, json, unicodedata
ICI = pathlib.Path(__file__).parent
SRC = ICI / 'src'
SCRIPTS = ['data.js', 'quiz.js', 'haut.js', 'data2.js', 'obstacles.js', 'robe.js', 'secours.js', 'paysage.js', 'scene.js', 'pansage.js', 'app.js', 'lecons.js', 'progres.js', 'ecole.js']
lire = lambda f: (SRC / f).read_text(encoding='utf8')

def banque():
    def normalise(s):
        return ''.join(x for x in unicodedata.normalize("NFD", s.casefold()) if x.isalnum())
    lignes, enonces = [], set()
    for niveau, attendu in enumerate([175, 176, 181, 164, 151, 150, 158], 1):
        fichier = f'g{niveau}.txt'
        source = lire(fichier).splitlines()
        if len(source) != attendu:
            raise ValueError(f"{fichier} contient {len(source)} lignes au lieu de {attendu}")
        for numero, ligne in enumerate(source, 1):
            champs = [s.strip() for s in ligne.split('|')]
            if len(champs) != 7 or not all(champs) or not re.fullmatch('[1-8]', champs[0]):
                raise ValueError(f"{fichier} ligne {numero} invalide")
            lecon, theme, question, bonne, faux1, faux2, explication = champs
            if len(set(map(normalise, (bonne, faux1, faux2)))) != 3 or normalise(question) in enonces:
                raise ValueError(f"{fichier} ligne {numero} en double")
            enonces.add(normalise(question))
            lignes.append([niveau, int(lecon), theme, question, bonne, [faux1, faux2], explication])
    return json.dumps(lignes, ensure_ascii=False, separators=(',', ':'))


page = lire('tete.html') + lire('corps.html') + '<style>' + lire('ecole.css') + '</style>' + '''<script type="importmap">{"imports":{"three":"./lib/three.module.min.js","three/addons/controls/OrbitControls.js":"./lib/OrbitControls.js"}}</script>
<script type="module" src="jeu.js"></script>
</body>
</html>
'''
# les styles sont écrits à côté du balisage qu'ils habillent, puis réunis dans un seul fichier
styles = [s.strip('\n') for s in re.findall(r'<style>(.*?)</style>', page, re.S)]
page = re.sub(r'<style>.*?</style>\n?', '', page, flags=re.S).replace('</head>', '<link rel="stylesheet" href="style.css">\n</head>', 1)
code = ''.join(lire(f).rstrip('\n') + '\n\n' for f in SCRIPTS)
code = code.replace('/*__BANQUE__*/', banque())
(ICI / 'style.css').write_text('\n'.join(styles) + '\n', encoding='utf8')
(ICI / 'jeu.js').write_text(code, encoding='utf8')
(ICI / 'index.html').write_text(page, encoding='utf8')

# hors connexion : la version du cache suit le contenu de tous les fichiers servis
if (SRC / 'sw.js').exists():
    fichiers = ['index.html', 'style.css', 'jeu.js', 'manifest.webmanifest'] + sorted(str(p.relative_to(ICI)) for d in ('lib', 'polices', 'modeles', 'img', 'icones') for p in (ICI / d).iterdir() if p.is_file() and 'LICEN' not in p.name.upper())
    h = hashlib.sha256(lire('sw.js').encode('utf8'))
    for f in fichiers: h.update(f.encode()); h.update((ICI / f).read_bytes())
    (ICI / 'sw.js').write_text(lire('sw.js').replace('__VERSION__', h.hexdigest()[:12]).replace('__FICHIERS__', repr(['./'] + fichiers)), encoding='utf8')

# page d'essai, non versionnée
if '--essai' in sys.argv:
    expose = 'window.__t={get st(){return st},get run(){return run},AT,juste,nommer,preparer,parts,montrer,noter,serie,examen,parcoursMixte,trois,lancer,ALLURES,FIGURES,EQUIPER,LETTRES,ROBES,QCM,quizExpress,theorie,choixMultiples,QC,OBSTACLES,PISTES,APLOMBS,origine,etat,solution,enonce,sauver,valide,COURS,questionsLecon,questionRevision,idsGalop,dateLocale,joursDeSuite,suivi,revisions,demarrer,passer,soins,get tape(){return surTape}};\n'
    (ICI / 'essai.js').write_text(code + expose, encoding='utf8')
    (ICI / 'essai.html').write_text(page.replace('src="jeu.js"', 'src="essai.js"'), encoding='utf8')
print(len(page) // 1024, 'Ko de page,', len(code) // 1024, 'Ko de code')
