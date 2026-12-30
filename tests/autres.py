"""Contrôles des parcours. Lancer python3 tests/autres.py avec Playwright."""
from os import getenv
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright
from squelette import copie


def verifier(page):
    js = page.evaluate
    attendre = page.wait_for_function
    page.add_init_script("""localStorage.setItem('passe-ton-galop-dabord', JSON.stringify({
        v:1, niv:999, son:false, best:{examen3:2,examen2:-1}, parfaits:null,
        m:{'cheval:tete':[2,2,123], 'cheval:oeil':true}
    }))""")
    page.goto('https://galop.test/essai.html#accueil')
    attendre("window.__t?.st?.R3")
    assert js("""__t.etat.niv === 2 && !__t.etat.son && __t.valide(3) && !__t.valide(2)
        && __t.etat.m['cheval:tete'][0] === 2 && !__t.etat.m['cheval:oeil']""")

    # Le rendu est testé séparément. Ici on vérifie les règles et les transitions.
    js("""() => {
      __t.st.R3.render = () => {};
      window.clic = s => document.querySelector(s).click();
      window.lancer = (questions, cle, exam=false) => __t.lancer(questions, cle, 'galop-3', cle, exam);
      window.qcm = __t.examen(3).find(q => q.k === 'qcm');
      window.choisir = (ok) => {
        const q = __t.run.qs[__t.run.i];
        document.querySelectorAll('.choix button')[q.o.indexOf(ok ? 0 : 1)].click();
        clic('.suite button');
      };
      for (let n=1; n<=7; n++) for (let i=0; i<20; i++) {
        const e = __t.examen(n), m = __t.parcoursMixte(n);
        if (e.length !== 20 || m.length !== 10 || e.some(q=>__t.origine(q)[0] !== n))
          throw Error('Composition du Galop ' + n);
        for (const q of [...e,...m]) if (!__t.solution(q) || !__t.enonce(q))
          throw Error('Énoncé ou solution manquante ' + q.id);
      }
    }""")
    print("Génération des examens et entraînements des sept niveaux vérifiée.")

    js("lancer([{k:'lettre', l:'A', id:'carriere:A'}], 'carriere:placer:reprise')")
    attendre("__t.tape && !document.querySelector('.panneau').inert")
    js("""() => {
      const t=__t.st, rect=t.cv.getBoundingClientRect();
      t.cam.updateMatrixWorld(); t.S.updateMatrixWorld();
      const p=t.boards.A.position.clone().project(t.cam);
      __t.tape(rect.left+(p.x+1)*rect.width/2, rect.top+(1-p.y)*rect.height/2);
    }""")
    assert js("__t.run.res") == [1]

    # Sortir de l'exercice avant sa correction différée ne doit pas noter le suivant.
    js("lancer([{k:'ordre', al:'pas', id:'allures:pas'}], 'allures:ordre')")
    attendre("__t.tape && !document.querySelector('.panneau').inert")
    js("""() => {
      const toucher=__t.st.toucher;
      __t.st.toucher=()=>({pied:'PD'});
      __t.tape(0,0);
      __t.st.toucher=toucher;
      lancer([qcm], 'theorie3');
    }""")
    page.wait_for_timeout(600)
    assert js("__t.run.res.length === 0 && !__t.etat.m['allures:pas']")

    # En cas d'échec, la reprise ne doit jamais valider le Galop à elle seule.
    js("""() => {
      lancer(Array(20).fill(qcm), 'examen2', true);
      for(let i=0;i<20;i++) choisir(i<15);
      clic('.actions button');
    }""")
    assert js("!__t.run.exam && !__t.valide(2) && __t.run.qs.length === 5")
    js("() => {for(let i=0;i<5;i++) choisir(true); clic('.actions button')}")
    assert js("__t.run.exam && __t.run.niv===2 && __t.run.qs.length===20 && !__t.valide(2)")
    js("""() => {
      lancer(Array(20).fill(qcm), 'examen2', true);
      for(let i=0;i<20;i++) choisir(i<16);
    }""")
    assert js("__t.valide(2) && __t.etat.best.examen2 === 4")
    print("Reprise de la lettre A, changement d'allure et seuil d'examen vérifiés.")

    js("() => {__t.etat.niv=4; lancer(__t.serie('equiper','equiper'), 'equiper')}")
    attendre("__t.tape && !document.querySelector('.panneau').inert")
    js("""() => {
      const toucher=__t.st.toucher;
      for(const id of ['tapis','selle','sangle','filet','licol','filet','guetres','protege-boulets','cloches','filet']) {
        clic('[data-e="'+id+'"]');
        __t.st.toucher=()=>({zone:__t.EQUIPER.find(e=>e.id===id).z[0]});
        __t.tape(0,0);
        if (id==='filet' && !document.querySelector('.suite')) clic('[data-e="filet"]');
      }
      __t.st.toucher=toucher;
    }""")
    assert js("__t.run.res") == [1]*7 + [0]
    assert js("__t.st.gr.licol.children.every(m=>!m.visible)")
    js("location.hash='galop-3'")
    attendre("!__t.run")
    print("Ordre d'équipement et sortie du parcours vérifiés.")


if __name__ == '__main__':
    with TemporaryDirectory() as dossier, sync_playwright() as pw:
        racine = Path(dossier)
        copie(racine)
        navigateur = pw.chromium.launch(executable_path=getenv("CHROMIUM") or None,
                                         args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        page = navigateur.new_page(viewport={'width': 390, 'height': 844}, has_touch=True,
                                   is_mobile=True, reduced_motion='reduce', service_workers='block')
        page.route('https://galop.test/**', lambda r: r.fulfill(path=racine / urlparse(r.request.url).path.lstrip('/')))
        erreurs = []
        page.on('pageerror', lambda e: erreurs.append(e.message))
        verifier(page)
        navigateur.close()
        assert not erreurs, erreurs
