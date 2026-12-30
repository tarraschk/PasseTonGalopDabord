"""Contrôles des leçons et de la reprise des erreurs, avec et sans WebGL."""
from os import getenv
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from squelette import copie


CONTROLES = """webgl => {
  const {COURS, questionsLecon, questionRevision, idsGalop, origine, solution, enonce, st, QC} = __t;
  function verifier(ok, message) { if (!ok) throw new Error(message); }
  verifier(Boolean(st.R3) === webgl, 'Mode WebGL inattendu');
  const indisponible = id => !webgl && /^(robes|pistes|allures|carriere):/.test(id);
  const niveaux = new Map(), types = new Set();
  let lecons = 0, seances = 0;
  function examiner(q, n) {
    verifier(q && q.id && !indisponible(q.id), 'Question indisponible ' + q?.id);
    verifier(niveaux.get(q.id) <= n, 'Notion hors niveau ' + q.id);
    verifier(origine(q)?.[0] === niveaux.get(q.id), 'Niveau incohérent ' + q.id);
    verifier(enonce(q) && solution(q), 'Énoncé ou solution absent ' + q.id);
    if (q.o) {
      const t = QC[q.q], choix = Array.isArray(t[3]) ? [...t[3], ...t[4]] : [t[3], ...t[4]];
      verifier(q.o.length === choix.length && q.o.every(i => choix[i]), 'Choix incomplet ' + q.id);
      verifier(new Set(q.o).size === q.o.length, 'Choix en double ' + q.id);
    }
    if (q.c) {
      verifier(q.c.length >= 2 && new Set(q.c).size === q.c.length, 'Choix visuel incomplet ' + q.id);
      verifier(q.c.includes(q.p || q.m || q.r || q.f || q.al), 'Bonne réponse absente ' + q.id);
    }
    types.add(q.k);
  }
  for (let n = 1; n <= 7; n++) {
    const programme = idsGalop(n);
    const couverture = new Set(COURS[n].flatMap(c => c.ids));
    for (const id of programme) {
      verifier(!niveaux.has(id), 'ID de notion en double ' + id);
      niveaux.set(id, n);
      verifier(couverture.has(id), 'Notion absente des leçons ' + id);
      for (const actif of [true, false]) {
        const q = questionRevision(id, n, actif);
        if (indisponible(id)) verifier(q === null, 'Rendu incompatible ' + id);
        else {
          verifier(q?.id === id, 'Révision impossible ' + id);
          examiner(q, n);
        }
      }
    }
    verifier(COURS[n].length === 8, 'Leçon manquante au Galop ' + n);
    COURS[n].forEach((c, i) => {
      lecons++;
      verifier(c.titre && c.icone && c.conseil, 'Métadonnées manquantes');
      verifier(c.ids.every(id => niveaux.has(id)), 'ID inconnu dans ' + c.titre);
      for (let essai = 0; essai < 20; essai++) {
        const qs = questionsLecon(n, i);
        verifier(qs.length === 5 && new Set(qs.map(q=>q.id)).size === 5, 'Série incomplète ' + c.titre);
        qs.forEach((q, rang) => {
          examiner(q, n);
          verifier(c.ids.includes(q.id) || c.secours.includes(q.id), 'Question hors thème ' + q.id);
          verifier(q.k !== 'oral' || rang === 4, 'Oral avant la fin ' + c.titre);
        });
        seances++;
      }
    });
  }
  verifier(questionRevision('ancienne-cle') === null, 'ID périmé');
  verifier(questionsLecon(7, 8).length === 0, 'Index hors limites');
  return {lecons, seances, notions:niveaux.size, types:types.size};
}"""


def verifier(pw, racine, webgl):
    options = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] if webgl else ['--disable-webgl']
    navigateur = pw.chromium.launch(executable_path=getenv("CHROMIUM") or None, args=options)
    page = navigateur.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True,
                               reduced_motion='reduce', service_workers='block')
    page.route('https://galop.test/**', lambda r: r.fulfill(path=racine / urlparse(r.request.url).path.lstrip('/')))
    erreurs = []
    page.on('pageerror', lambda e: erreurs.append(e.message))
    page.goto('https://galop.test/essai.html')
    page.wait_for_function('window.__t?.st')
    resultats = page.evaluate(CONTROLES, webgl)
    navigateur.close()
    assert not erreurs, erreurs
    print('WebGL' if webgl else 'Rendu logiciel', resultats)


if __name__ == '__main__':
    with TemporaryDirectory() as dossier, sync_playwright() as pw:
        racine = Path(dossier)
        copie(racine)
        for webgl in (True, False):
            verifier(pw, racine, webgl)
