"""Parcours mobile des 19 ateliers. Lancer python3 tests/ateliers.py."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright
from squelette import copie


# La même page et le même contexte WebGL traversent tous les ateliers. Ainsi
# une pièce, un matériau ou une animation oubliés peuvent perturber le suivant.
ORDRE = (
    "cheval", "equiper", "selle", "filet", "licol", "pied", "pansage",
    "robes", "carriere", "allures", "mors", "protections", "squelette",
    "muscles", "obstacles", "enrenements", "pistes", "bride", "aplombs",
)

# Les repères du squelette ont un test séparé sur quatre formats.
POINTAGE = """atelier => {
  const {st, AT, preparer, juste, nommer} = __t, erreurs = [];
  const parties = AT[atelier].l;
  const r = st.cv.getBoundingClientRect();
  for (const p of parties) {
    preparer(atelier, p, 0);
    st.cam.updateMatrixWorld();
    st.S.updateMatrixWorld();
    const cible = st.ecran(p);
    if (!cible) { erreurs.push(p.id + ' sans repère'); continue; }
    const x = r.left + cible.x, y = r.top + cible.y;
    const touche = st.toucher(x, y);
    if (!juste(p, touche, x, y)) erreurs.push(p.id + ' refusé au centre du repère');
    // La tête inclut la joue, le mors inclut son canon, etc.
    // Un clic reconnu sur une pièce distincte doit en revanche être refusé.
    if (nommer(atelier, touche, 7)?.id !== p.id) continue;
    for (const voisin of parties) {
      if (voisin === p || voisin.z?.some(z => p.z.includes(z)) ||
          voisin.m?.some(m => p.m.includes(m))) continue;
      if (juste(voisin, touche, x, y)) erreurs.push(p.id + ' valide aussi ' + voisin.id);
    }
  }
  return erreurs;
}"""

VERIFIER = """atelier => {
  const {st, AT} = __t, erreurs = [];
  const app = document.querySelector('#app');
  const cadre = st.cv.getBoundingClientRect();
  const verif = (ok, msg) => { if (!ok) erreurs.push(msg); };
  verif(st.cv.isConnected && cadre.width > 0 && cadre.height > 0, 'vue absente');
  verif(st.ctl.enableRotate && st.ctl.enableZoom, 'commandes bloquées');
  if (st.R3) verif(st.R3.info.render.triangles > 0, 'aucun triangle dessiné');
  else {
    const cv = st.cv, px = cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
    let visibles = 0;
    for (let i=3;i<px.length;i+=4) if (px[i]) visibles++;
    verif(visibles > 100, 'aucun pixel dessiné');
  }
  verif(st.M.corps[0].material.transparent === (atelier === 'squelette'), 'opacité');
  verif(st.M.corps[0].material.userData.u.uEcor.value === +(atelier === 'muscles'), 'muscles');
  if (atelier === 'equiper') {
    verif(__t.tape && app.querySelectorAll('button[data-e]').length === __t.EQUIPER.length,
          'équipement incomplet');
    return {erreurs, n:0};
  }

  // Certains écrans reconstruisent les boutons après chaque sélection.
  const puces = () => app.querySelectorAll('button.puce');
  const n = puces().length;
  verif(n > 0, 'aucune partie à choisir');
  for (let i=0; i<n; i++) {
    const b = puces()[i], id = b.dataset.p, nom = b.textContent.trim();
    verif(!b.closest('[inert]') && !b.disabled, nom + ' indisponible');
    b.click();
    verif(puces()[i].getAttribute('aria-pressed') === 'true', nom + ' non sélectionné');
    verif(app.querySelector('.fiche h2')?.textContent.trim() === nom, nom + ' fiche incorrecte');
    if (!id || ['aplombs','pistes'].includes(atelier)) continue;
    const p = AT[atelier].l.find(x => x.id === id);
    st.cam.updateMatrixWorld();
    st.S.updateMatrixWorld();
    const cible = st.ecran(p);
    verif(cible && cible.x>=0 && cible.y>=0 &&
          cible.x<cadre.width && cible.y<cadre.height, nom + ' hors champ');
    if (p.m) verif(p.m.some(k => st.M[k]?.some(m => m.visible && m.parent.visible)),
                   nom + ' masqué');
  }
  if (atelier === 'pied') {
    const fer = app.querySelector('.outils [aria-pressed]');
    verif(fer?.getAttribute('aria-pressed') === 'true', 'fer non activé');
    fer?.click();
    verif(['fer','clous'].every(id => st.M[id].every(m => !m.visible)), 'fer toujours visible');
  }
  if (atelier === 'allures' || atelier === 'carriere') {
    // La fiche peut avoir changé de hauteur après avoir choisi l'allure.
    const vue = st.cv.getBoundingClientRect();
    const lettres = atelier === 'carriere', groupe = lettres ? st.boards : st.past;
    st.cam.updateMatrixWorld();
    st.S.updateMatrixWorld();
    for (const [k,obj] of Object.entries(groupe)) {
      const p = obj.position.clone().project(st.cam);
      verif(Math.abs(p.x)<1 && Math.abs(p.y)<1, k + ' hors champ');
      const h = st.toucher(vue.x+(1+p.x)*vue.width/2, vue.y+(1-p.y)*vue.height/2);
      verif(h?.[lettres ? 'lettre' : 'pied'] === k, k + ' non sélectionnable');
    }
  }
  return {erreurs, n};
}"""


def verifier(page):
    page.goto('https://galop.test/essai.html#cheval')
    page.wait_for_function('window.__t?.st?.nom === "cheval" && !document.querySelector(".attente")')
    assert set(page.evaluate('Object.keys(__t.AT)')) == set(ORDRE)
    page.evaluate('__t.etat.niv=7')
    page.select_option('#filtre', '7')
    bilan = []
    reperes = {'cheval', 'selle', 'filet', 'licol', 'pied', 'pansage', 'mors', 'muscles', 'bride'}
    sans_gl = bool(os.getenv('SANS_WEBGL'))
    assert page.evaluate('!__t.st.R3') == sans_gl
    if sans_gl:
        page.evaluate("""() => {
          for (let n=1;n<=7;n++) {
            const ex=__t.examen(n), entr=__t.parcoursMixte(n);
            if (ex.length!==20 || entr.length!==10) throw Error('Longueur incorrecte');
            for (const q of ex.concat(entr)) {
              if (/^(robes|allures|carriere|pistes):/.test(q.id))
                throw Error('Question indisponible sans WebGL ' + q.id);
            }
          }
        }""")
    ordre = [a for a in ORDRE if not sans_gl or a not in {'robes','carriere','allures','pistes'}]
    for atelier in (*ordre, 'cheval'):
        page.evaluate('a => { location.hash = a; }', atelier)
        page.wait_for_function("""a => __t.st.nom === __t.AT[a].s &&
            !document.querySelector('.attente') && __t.st.cv.isConnected &&
            (a==='equiper' ? !!__t.tape : document.querySelector('#app h1')?.textContent === __t.AT[a].t)""",
            arg=atelier)
        # Laisser le temps au ResizeObserver puis au moteur de dessiner la scène.
        page.evaluate("""() => new Promise(resolve =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())))""")
        if atelier in reperes:
            bilan.extend(f"{atelier} – {e}" for e in page.evaluate(POINTAGE, atelier))
            reperes.remove(atelier)
        controle = page.evaluate(VERIFIER, atelier)
        bilan.extend(f"{atelier} – {e}" for e in controle['erreurs'])
        print(atelier, controle, flush=True)
    assert not reperes, reperes
    assert not bilan, bilan


if __name__ == '__main__':
    with TemporaryDirectory() as dossier, sync_playwright() as pw:
        racine = Path(dossier)
        copie(racine)
        navigateur = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,
                                         args=['--disable-webgl'] if os.getenv('SANS_WEBGL') else ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        page = navigateur.new_page(viewport={'width': 390, 'height': 844}, has_touch=True,
                                   is_mobile=True, reduced_motion='reduce', service_workers='block')
        page.set_default_timeout(60000)
        page.route('https://galop.test/**', lambda r: r.fulfill(path=racine / urlparse(r.request.url).path.lstrip('/')))
        erreurs = []
        page.on('pageerror', lambda e: erreurs.append(e.message))
        page.on('console', lambda m: erreurs.append(m.text) if m.type == 'error' and not (os.getenv('SANS_WEBGL') and m.text.startswith('THREE.WebGLRenderer:')) else None)
        verifier(page)
        navigateur.close()
        assert not erreurs, erreurs
        print('Ateliers, sélection des fiches et retour au cheval vérifiés.')
