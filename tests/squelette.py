"""Tests de l'atelier dans Chromium. Lancer python3 tests/squelette.py."""
import os
from pathlib import Path
from subprocess import run
from sys import executable
from tempfile import TemporaryDirectory
from shutil import copytree, copy2
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# Essai n'est pas distribué aux joueurs. Tout est assemblé dans un dossier jetable.
def copie(destination):
    for dossier in ['src', 'modeles', 'lib', 'polices', 'img', 'icones']:
        copytree(ROOT / dossier, destination / dossier)
    for fichier in ['assembler.py', 'manifest.webmanifest']:
        copy2(ROOT / fichier, destination)
    run([executable, 'assembler.py', '--essai'], cwd=destination, check=True)


def verifier(page):
    js = page.evaluate
    attendre = page.wait_for_function
    def clic(selecteur):
        page.locator(selecteur).first.evaluate('b => b.click()')

    def atelier(nom):
        js('nom => { location.hash = nom; }', nom)
        attendre("nom => __t.st.nom === nom && !document.querySelector('.attente')", arg=nom)

    page.goto('https://galop.test/essai.html#squelette')
    attendre("window.__t?.st?.nom === 'squelette' && document.querySelectorAll('.cadres-os button').length === 6")
    assert js('!!__t.st.R3') == (not os.getenv('SANS_WEBGL'))
    assert js('__t.st.M.corps[0].material.transparent && !__t.st.M.corps[0].material.depthWrite')
    clic('.silhouette')
    assert not js('__t.st.gr.cheval.visible')
    clic('.silhouette')
    assert js('__t.st.gr.cheval.visible')

    for w, h in [(320, 568), (844, 390), (1366, 768), (390, 844)]:
        page.set_viewport_size({'width': w, 'height': h})
        attendre('Math.round(__t.st.cv.getBoundingClientRect().width) === __t.st.taille[0]')
        erreurs = js("""() => {
          const {st, AT, preparer, juste} = __t, r = st.cv.getBoundingClientRect(), erreurs = [];
          for (const p of AT.squelette.l) {
            preparer('squelette', p, 0);
            st.cam.updateMatrixWorld();
            const e = st.ecran(p), x = e.x + r.left, y = e.y + r.top;
            const h = st.toucher(x, y, true);
            if (e.x < 0 || e.x >= r.width || e.y < 0 || e.y >= r.height ||
                h?.piece !== p.id || !juste(p, h, x, y) ||
                juste(p, {piece:p.id === 'bassin' ? 'femur' : 'bassin'}, x, y)) erreurs.push(p.id);
          }
          return erreurs;
        }""")
        assert not erreurs, (w, h, erreurs)
        print(w, h, "– 26 repères vérifiés")
    if js('!!__t.st.R3'):
        atelier('muscles')
        assert js('!__t.st.M.corps[0].material.transparent && __t.st.M.corps[0].material.userData.u.uEcor.value === 1')
        atelier('cheval')
        assert js('__t.st.M.corps[0].material.userData.u.uEcor.value === 0 && __t.st.M.criniere[0].visible')
        atelier('squelette')
    else:
        attendre("""() => {
          const cv = __t.st.cv, ctx = cv.getContext('2d');
          const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
          let opaques = 0, silhouette = 0;
          for (let i=3; i<data.length; i+=4) {
            if (data[i]===255) opaques++;
            else if (data[i]>0) silhouette++;
          }
          return opaques>500 && silhouette>500;
        }""")
        print('Rendu du squelette sans WebGL vérifié.')
        atelier('squelette')
    def question(mode, identifiant):
        js("""([m, p]) => __t.lancer([{a:'squelette', k:m, p, c:['radius','ulna','scapula','humerus']}],
                m, 'squelette', 'squelette:'+m)""", [mode, identifiant])
    question('nommer', 'radius')
    attendre("document.querySelector('.choix button:enabled')")
    clic('[data-o=radius]')
    assert js('__t.run.res') == [1]
    question('trouver', 'sacrum')
    attendre("!!__t.tape && !document.querySelector('.attente')")
    x, y = js("""() => {
      const t = __t.st, r = t.cv.getBoundingClientRect();
      t.cam.updateMatrixWorld();
      const p = t.ecran(__t.AT.squelette.l.find(p=>p.id==='sacrum'));
      return [r.left+p.x, r.top+p.y];
    }""")
    page.touchscreen.tap(x, y)
    assert js('__t.run.res') == [1]
    atelier('squelette')
    clic('button:has-text("Placer")')
    for manche in range(2):
        attendre("""document.querySelectorAll('.planche-os button.plaque').length > 0 &&
          __t.st.pins().every(x=>x.x!==undefined)""")
        os_choisis = js('__t.st.pins().map(x=>x.part.id)')
        assert len(set(os_choisis)) == 5, os_choisis
        if manche == 1:
            os_choisis[:2] = os_choisis[1::-1]
        for i, identifiant in enumerate(os_choisis):
            plaque = '[data-p=' + identifiant + ']'
            if manche == 0 and i == 0:
                page.locator(plaque).tap()
                page.locator('.rond').nth(i).tap()
                assert js("document.querySelector('[data-numero]').dataset.numero === '1'")
                clic('.rond')
                assert js("!document.querySelector('[data-numero]')")
            clic(plaque)
            page.locator('.rond').nth(i).evaluate('b => b.click()')
        clic('.planche-os .btn')
        assert js('__t.run.res.length') == 5*(manche+1)
        clic('.suite button')
    attendre("document.querySelector('.fin')")
    assert js('__t.run.res') == [1]*5 + [0, 0, 1, 1, 1]
    print('Modes, changement d’atelier, sélection tactile et score 8/10 vérifiés.')


if __name__ == '__main__':
    with TemporaryDirectory() as dossier, sync_playwright() as pw:
        racine = Path(dossier)
        copie(racine)
        navigateur = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,
                                         args=['--disable-webgl'] if os.getenv('SANS_WEBGL') else
                                         ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        page = navigateur.new_page(viewport={'width': 390, 'height': 844}, has_touch=True,
                                   is_mobile=True, reduced_motion='reduce', service_workers='block')
        page.set_default_timeout(60000)
        page.route('https://galop.test/**', lambda r: r.fulfill(path=racine / urlparse(r.request.url).path.lstrip('/')))
        erreurs = []
        page.on('pageerror', lambda e: erreurs.append(e.message))
        verifier(page)
        navigateur.close()
        assert not erreurs, erreurs
