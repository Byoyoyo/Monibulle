#!/usr/bin/env python3
"""Assemble les deux pages à partir de src/.

    gestion.html          la gestion de la plateforme et les clubs historiques
    build/artefact.html   la page publiée dans Claude (la maquette)

Les deux viennent des mêmes fichiers. Ce qui n'existe que d'un côté est entouré de repères :
/*SITE*/ ... /*FIN-SITE*/ dans le script, <!--SITE--> ... <!--FIN-SITE--> dans l'en-tête
(et ARTEFACT de la même façon). Lancer : python3 build.py
"""
import os, re, sys

os.chdir(os.path.dirname(os.path.abspath(__file__)))
ORDRE = ['head.html', 'logic.js', 'fiches.js', 'videos.js', 'view.js', 'nav2.js', 'fosse.js', 'carnet.js', 'exports.js', 'base.js', 'actions.js', 'startup.js']
src = ''.join(open(os.path.join('src', p), encoding='utf-8').read() for p in ORDRE)

def variante(site):
    s = src
    garde, retire = ('SITE', 'ARTEFACT') if site else ('ARTEFACT', 'SITE')
    for debut, fin in ((r'/\*%s\*/', r'/\*FIN-%s\*/'), (r'<!--%s-->', r'<!--FIN-%s-->')):
        s = re.sub(debut % retire + r'.*?' + fin % retire + r'\n?', '', s, flags=re.S)
        s = re.sub(debut % garde + r'\n?', '', s)
        s = re.sub(fin % garde + r'\n?', '', s)
    assert s.count('/*@SITE*/false') == 1
    return s.replace('/*@SITE*/false', 'true' if site else 'false')

site, artefact = variante(True), variante(False)

# Les consignes données à l'IA vivent dans src/logic.js. Le relais Cloudflare en garde une copie : on les recopie à chaque construction.
RE_CONSIGNES = [re.compile(r'/\*%s\*/.*?/\*FIN-%s\*/' % (n, n), re.S) for n in ('CONSIGNE-IA', 'CONSIGNE-SEANCE', 'CONSIGNE-FOSSE', 'CONSIGNE-NIVEAU', 'CONSIGNE-PMT')]
consignes = [r.search(src).group(0) for r in RE_CONSIGNES]
relais_f = os.path.join('cloudflare', 'relais-ia.js')
relais = open(relais_f, encoding='utf-8').read()
nouveau = relais
for r, c in zip(RE_CONSIGNES, consignes):
    nouveau = r.sub(lambda m, c=c: c, nouveau)
if nouveau != relais:
    open(relais_f, 'w', encoding='utf-8').write(nouveau)
os.makedirs('build', exist_ok=True)
open('gestion.html', 'w', encoding='utf-8').write(site)
open(os.path.join('build', 'artefact.html'), 'w', encoding='utf-8').write(artefact)
print('site', len(site), '| artefact', len(artefact))

# Garde-fous. La page hébergée par Claude n'a droit ni aux boîtes du navigateur, ni aux téléchargements lancés par la page,
# ni aux styles en attribut. Le site, lui, doit porter ce qui l'installe sur l'écran d'accueil.
erreurs = []
for mot in ['alert(', 'confirm(', 'prompt(', 'window.print', ' style="', 'createObjectURL', '.download=', 'manifest.webmanifest', 'viewport-fit', 'SITE*/', 'ARTEFACT*/', 'SITE-->',
            'firebase', 'IDENTIFIANT', 'ecrireBase', 'location.reload']:
    if mot in artefact:
        erreurs.append('artefact : ' + mot)
for mot in ['SITE*/', 'ARTEFACT*/', 'SITE-->', 'ARTEFACT-->', 'alert(', 'confirm(']:
    if mot in site:
        erreurs.append('site : ' + mot)
for mot in ['manifest.webmanifest', 'apple-touch-icon', 'createObjectURL', 'const SITE=true;', 'noindex',
            'vendor/firebase-13.4.0/firebase-app-compat.js', 'vendor/firebase-13.4.0/firebase-auth-compat.js', 'vendor/firebase-13.4.0/firebase-firestore-compat.js',
            'signInWithEmailAndPassword', 'projectId:"monibulle-app"']:
    if mot not in site:
        erreurs.append('site, manque : ' + mot)
for f in re.findall(r'<script src="([^"]+)"', site):
    if not os.path.exists(f):
        erreurs.append('site, fichier absent : ' + f)
# Les vidéos des élèves : chaque fichier nommé dans src/videos.js doit exister, la vidéo et sa vignette.
FICHIERS_VIDEOS = []
for f in re.findall(r'\{id:"[a-z0-9-]+",fam:"[a-z]+",f:"([a-z0-9-]+)"', src):
    for ext in ('.mp4', '.jpg'):
        FICHIERS_VIDEOS.append('videos/' + f + ext)
        if not os.path.exists('videos/' + f + ext):
            erreurs.append('vidéos, fichier absent : videos/' + f + ext)
if len(FICHIERS_VIDEOS) < 2:
    erreurs.append('vidéos : aucune vidéo trouvée dans src/videos.js')
open(os.path.join('build', 'fichiers-maquette.txt'), 'w', encoding='utf-8').write('\n'.join(FICHIERS_VIDEOS) + '\n')
if 'const IA_URL=' not in site or 'CONSIGNE_IA' not in artefact:
    erreurs.append('mise au propre : IA_URL ou CONSIGNE_IA absent')
for r, c in zip(RE_CONSIGNES, consignes):
    m = r.search(open(relais_f, encoding='utf-8').read())
    if not m or m.group(0) != c:
        erreurs.append('relais : une consigne diffère de src/logic.js')
if 'CONSIGNE_SEANCE' not in artefact or 'const MFT_COMPS=' not in site or 'CONSIGNE_FOSSE' not in artefact or 'const MFT_N2=' not in site:
    erreurs.append('assistant de séance : consigne ou MFT absents')
if 'const SITE=false;' not in artefact:
    erreurs.append('artefact, manque : const SITE=false;')
if erreurs:
    print('A CORRIGER :', *erreurs, sep='\n  ')
    sys.exit(1)
if 'A_RECEVOIR' in site:
    print('ATTENTION : la configuration Firebase du site est incomplète (A_RECEVOIR dans src/base.js). Ne pas mettre en ligne tel quel.')
