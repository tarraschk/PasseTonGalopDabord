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
      let precedente = [];
      for (let essai = 0; essai < 20; essai++) {
        const qs = questionsLecon(n, i);
        verifier(qs.length === 5 && new Set(qs.map(q=>q.id)).size === 5, 'Série incomplète ' + c.titre);
        verifier(!qs.some(q=>precedente.includes(q.id)), 'Répétition en leçon ' + c.titre);
        precedente=qs.map(q=>q.id);
        qs.forEach(q => {
          examiner(q, n);
          verifier(c.ids.includes(q.id) || c.secours.includes(q.id), 'Question hors thème ' + q.id);
          verifier(q.k !== 'oral', 'Ancienne activité ' + c.titre);
        });
        seances++;
      }
    });
  }
  verifier(questionRevision('ancienne-cle') === null, 'ID périmé');
  verifier(questionsLecon(7, 8).length === 0, 'Index hors limites');
  const {QCM, theorie, examen, parcoursMixte, quizExpress, choixMultiples, noter} = __t;
  const normaliser = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  verifier(QCM.length === 1439 && Object.keys(QC).length === QCM.length, 'Taille de la banque');
  verifier(new Set(QCM.map(q=>normaliser(q[2]))).size === QCM.length, 'Énoncés en double');
  for (const q of QCM) {
    const bonnes = [q[3]].flat(), options = [...bonnes, ...q[4]].map(normaliser);
    verifier(options.every(Boolean) && new Set(options).size === options.length, 'Options en double ' + q[2]);
    verifier(q[5]?.trim().length, 'Explication absente ' + q.id);
    if (bonnes.length > 1) verifier(bonnes.length === q[4].length, 'QCM déséquilibré ' + q.id);
  }
  const tailles = [200,200,200,208,210,211,210];
  const distinctes = (a,b) => !a.some(q => b.some(p => p.id === q.id));
  for (let n=1;n<=7;n++) {
    verifier(QCM.filter(x=>x[0]===n).length === tailles[n-1], 'QCM du niveau ' + n);
    for (const [f,k] of [[examen,20],[parcoursMixte,10],[quizExpress,5], ...(n>3 ? [[choixMultiples,5]]:[])]) {
      let avant = [];
      for (let i=0;i<20;i++) {
        const qs = f(n);
        verifier(qs.length===k && new Set(qs.map(q=>q.id)).size===k, 'Taille ou doublon ' + f.name);
        verifier(distinctes(qs,avant), 'Répétition ' + f.name + ' ' + n);
        verifier(qs.filter(q=>q.o).length>=3, 'Théorie insuffisante ' + f.name);
        if (f===choixMultiples) verifier(qs.every(q=>q.k==='multi'), 'Exercice de choix multiples');
        if (f===examen) verifier(qs.every(q=>origine(q)[0]===n), 'Examen hors niveau ' + n);
        avant=qs;
      }
    }
    const vus = new Set();
    for(let i=0; i<20; i++) {
      for(const q of theorie(n,10)) {
        verifier(!vus.has(q.id), 'Question répétée avant 200 réponses ' + q.id);
        vus.add(q.id);
        noter(q.id,true);
      }
    }
  }
  verifier(niveaux.size - QCM.length === 268, 'Nombre de repères');

  return {lecons, seances, notions:niveaux.size, types:types.size};
}"""


SIMPLES = """() => {
  const {QC, lancer, questionRevision} = __t;
  const ids = Object.keys(QC).filter(id=>!Array.isArray(QC[id][3]));
  history.replaceState(null, '', '#parcours');
  let essais = 0;
  for (const id of ids) {
    const q = questionRevision(id);
    for(const i of q.o) {
      lancer([q],'Contrôle','examens','theorie'+QC[id][0]);
      const boutons=[...document.querySelectorAll('.choix button')];
      const consigne=document.querySelector('.enonce small').textContent;
      if (consigne!=='Choisis une seule réponse.' || boutons.length!==QC[id][4].length+1) throw Error(id);
      boutons[q.o.indexOf(i)].click();
      if (__t.run.res[0]!==Number(i===0) || document.querySelectorAll('.choix .juste').length!==1
        || !boutons[q.o.indexOf(0)].classList.contains('juste') || !document.querySelector('.suite p')) throw Error(id);
      essais++;
    }
  }
  return {simples:ids.length, essais};
}"""


MULTIPLES = """() => {
  // Parcourir chaque combinaison de la taille annoncée, y compris les erreurs.
  const {QC, lancer, questionRevision} = __t;
  history.replaceState(null, '', '#parcours');
  const tous = Object.keys(QC).filter(id=>Array.isArray(QC[id][3]));
  const anciens = tous.filter(id=>id.startsWith('o:'));
  if(tous.length!==59 || anciens.length!==39) throw Error('Nombre de QCM à choix multiples');
  let essais = 0;
  for (const id of tous) {
    const x = QC[id], n=x[3].length, total=n*2;
    if (id.startsWith('o:') && n!==2) throw Error('Conversion ' + id);
    for (let masque=0;masque<2**total;masque++) {
      const q = questionRevision(id);
      const indices = q.o.filter(i => masque & (1<<i));
      if (indices.length!==n) continue;
      const exiger = (v, msg)=>{if(!v) throw Error(id + ' ' + msg)};
      lancer([q],'Contrôle','examens','multiple'+x[0]);
      const boutons = [...document.querySelectorAll('.multiple button')];
      const bouton = i=>boutons[q.o.indexOf(i)], valider=document.querySelector('.validation button');
      const consigne = document.querySelector('.enonce small').textContent;
      exiger(q.k==='multi' && boutons.length===total && valider.disabled, 'Options');
      exiger(consigne.includes('Coche les '+n+' bonnes réponses parmi '+total), consigne);
      for(const i of indices) {
        exiger(valider.disabled, 'Validation prématurée');
        bouton(i).click();
      }
      exiger(!valider.disabled, 'Validation bloquée');
      const autre=bouton(q.o.find(i=>!indices.includes(i)));
      autre.click();
      exiger(autre.getAttribute('aria-pressed')==='false', 'Sur-sélection');
      bouton(indices[0]).click();
      exiger(valider.disabled, 'Désélection');
      bouton(indices[0]).click();
      exiger(!valider.disabled, 'Resélection');
      valider.click();
      const ok = indices.every(i=>i<n);
      exiger(__t.run.res.length===1 && __t.run.res[0]===Number(ok), 'Note');
      exiger(document.querySelectorAll('.multiple .juste').length===n, 'Correction');
      exiger(boutons.every(b=>b.disabled) && document.querySelector('.suite p'), 'Explication');
      essais++;
    }
  }
  return {multiples:tous.length, conversions:anciens.length, essais};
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
    if not webgl:
        print('Choix multiples', page.evaluate(MULTIPLES))
        print('Réponses uniques', page.evaluate(SIMPLES))
        page.goto('https://galop.test/essai.html#questions')
        page.locator('.banque input').fill('enrenements')
        page.locator('.banque select').first.select_option('6')
        page.locator('.banque select').last.select_option('multiple')
        page.locator('a[href="#qcm/o:yszowc"]').click()
        page.wait_for_selector('.validation')
        assert page.evaluate("__t.run.qs[0].id === 'o:yszowc' && __t.run.qs[0].o.length === 4")
        page.locator('[aria-label="Quitter la séance"]').click()
        page.wait_for_selector('.banque')
        assert page.locator('.banque input').input_value() == 'enrenements'
        # Vérifier le lien isolé sur une nouvelle page et les anciens identifiants.
        page.goto('https://galop.test/essai.html?lien#qcm/o:yszowc')
        page.wait_for_selector('.validation')
        assert page.evaluate("__t.run.qs[0].k === 'multi' && __t.etat.m['o:yszowc'][1] >= 6")

    navigateur.close()
    assert not erreurs, erreurs
    print('WebGL' if webgl else 'Rendu logiciel', resultats)


if __name__ == '__main__':
    with TemporaryDirectory() as dossier, sync_playwright() as pw:
        racine = Path(dossier)
        copie(racine)
        for webgl in (True, False):
            verifier(pw, racine, webgl)
