"""Parcours complet du Galop 1, navigation et sauvegarde sur plusieurs jours."""
from datetime import datetime
from os import getenv
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlparse
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright
from squelette import copie


def verifier(page):
    js = page.evaluate
    attendre = page.wait_for_function
    page.set_default_timeout(20000)

    def cliquer(selecteur, texte=None):
        bouton = page.locator(selecteur)
        if texte:
            bouton = bouton.filter(has_text=texte)
        bouton.first.evaluate('b => b.click()')

    def jour(j):
        # Passage à l'heure d'été dans la nuit du 27 au 28 mars.
        page.clock.set_fixed_time(datetime(2027, 3, j, 12, 0, tzinfo=ZoneInfo("Europe/Paris")))

    def recharger():
        page.reload()
        attendre('window.__t?.st && document.querySelector(".prairie")')
        # Les tests d'ateliers contrôlent le rendu. On conserve ici les
        # maillages et la détection des zones, sans payer le coût du dessin.
        js('() => {if (__t.st.R3) __t.st.R3.render = () => {}}')

    def accueil():
        cliquer('.fin .actions button', 'Mon parcours')
        attendre('document.querySelector(".prairie") && !__t.run')

    def repondre(ok=True, continuer=True):
        attendre("""() => __t.run && document.querySelector('.panneau:not([inert])')
            && !document.querySelector('.attente, .panneau .choix button:disabled')""")
        js("""ok => {
          const {run, st, AT, tape} = __t, q = run.qs[run.i];
          const clic = s => document.querySelector('.panneau ' + s).click();
          if (q.k === 'qcm') {
            const i = q.o.indexOf(ok ? 0 : 1);
            clic('.choix button:nth-child(' + (i+1) + ')');
          } else if (q.k === 'soin') {
            clic('[data-outil="' + q.p + '"]');
            clic('.btn');
          } else if (q.k === 'trouver') {
            const p = AT[q.a].l.find(x => x.id === q.p);
            st.S.updateMatrixWorld();
            st.cam.updateMatrixWorld();
            const r = st.cv.getBoundingClientRect(), c = st.ecran(p);
            tape(r.left + c.x, r.top + c.y);
          } else if (['nommer', 'robe'].includes(q.k)) {
            clic('[data-o="' + (q.p || q.r) + '"]');
          } else throw Error('Mode inattendu ' + q.k);
          if (run.res.length !== run.i+1 || run.res.at(-1) !== Number(ok))
            throw Error('Validation incorrecte pour ' + q.id);
        }""", ok)
        if continuer:
            # Deux clics rapides ne doivent ni sauter une question ni
            # créditer deux fois l'expérience à la fin de la séance.
            js("() => {const b = document.querySelector('.suite button'); b.click(); b.click()}")

    def terminer(erreurs=()):
        attendre("__t.run && document.querySelector('.panneau')")
        debut, fin = js("[__t.run.i, __t.run.qs.length]")
        for i in range(debut, fin):
            repondre(i not in erreurs)
        attendre("document.querySelector('.fin') && __t.run.resultat")

    jour(27)
    page.goto('https://galop.test/essai.html#accueil')
    attendre("window.__t?.st")
    # Une vraie sauvegarde au format précédent, sans propriété « ecole ».
    js("""localStorage.setItem('passe-ton-galop-dabord', JSON.stringify({
        v:1, niv:1, son:false, robe:'alezan', tapis:'#2450c4',
        m:{'squelette:crane':[5,7,Date.now()]}, best:{examen5:2}, parfaits:{}
    }))""")
    recharger()
    assert js("""__t.valide(5) && __t.etat.robe === 'alezan' && !__t.etat.son &&
                 __t.suivi().xp === 0 && __t.joursDeSuite() === 0""")
    assert js("document.querySelectorAll('.chemin button').length === 8")
    cliquer('.stats button')
    cliquer('dialog[open] .objectifs button', '10 XP')
    assert js('__t.suivi().objectif === 10')
    cliquer('.prairie button')
    attendre("__t.run?.lecon === '1-0'")
    debut = js('__t.run.qs.map(q=>q.id)')
    repondre(False, continuer=False)
    assert js("__t.suivi().xp === 0 && __t.suivi().sauvees['1-0'].res.length === 1")
    recharger()
    assert 'Reprendre' in page.locator('.prairie button').text_content()
    assert js('__t.suivi().objectif === 10')
    cliquer('.prairie button')
    attendre("__t.run?.i === 1")
    assert js('__t.run.qs.map(q=>q.id)') == debut
    assert js('__t.run.res') == [0]
    terminer()
    assert js("""__t.run.resultat.atteint && __t.suivi().xp === 12 &&
        __t.suivi().acquis['1-0'] === 4 && !__t.suivi().sauvees['1-0'] && __t.joursDeSuite() === 1""")
    accueil()
    assert js("document.querySelector('.courante button').dataset.lecon === '1'")
    assert js('__t.revisions().erreurs.map(x=>x.id)') == [debut[0]]
    cliquer('nav a[href="#reviser"]')
    attendre("document.querySelector('.suggestion')")
    cliquer('.catalogue .rang:first-child button')
    attendre("__t.run?.cle === 'revision'")
    assert js('__t.run.qs.map(q=>q.id)') == [debut[0]]
    terminer()
    assert js('__t.suivi().xp===15 && !__t.revisions().erreurs.length && __t.joursDeSuite()===1')
    assert js('id=>__t.suivi().arrivees[id]===__t.dateLocale()+1', debut[0])
    page.evaluate("location.hash='accueil'")
    attendre("document.querySelector('.prairie')")
    j0 = js('__t.dateLocale()')
    print("Sauvegarde V2, reprise de leçon, objectif, validation à 4/5 et révision de l'erreur vérifiés.")

    jour(28)
    recharger()
    assert js('__t.dateLocale()') == j0 + 1
    assert js('__t.joursDeSuite()===1 && __t.suivi().xp===15')
    assert set(js('__t.revisions().rappels.map(x=>x.id)')) == set(debut)
    cliquer('.rappel button')
    terminer()
    assert js('__t.suivi().xp===35 && __t.joursDeSuite()===2 && !__t.revisions().rappels.length')
    assert js('ids=>ids.every(id=>__t.suivi().arrivees[id]===__t.dateLocale()+3)', debut)
    cliquer('.fin .actions button', 'Mes révisions')
    attendre("document.querySelector('.suggestion')")
    cliquer('nav a[href="#accueil"]')
    attendre("document.querySelector('.prairie')")
    print("Changement d'heure, rappels à un et trois jours et bonus de sans-faute vérifiés.")

    jour(29)
    recharger()
    cliquer('.prairie button')
    terminer([0, 2])
    assert js("__t.suivi().acquis['1-1'] === 3 && __t.suivi().xp === 44")
    accueil()
    assert js("document.querySelector('.courante button').dataset.lecon === '1'")
    for i in range(1, 8):
        cliquer(f'.chemin [data-lecon="{i}"]')
        cliquer('dialog[open] .btn')
        attendre(f"__t.run?.lecon === '1-{i}'")
        terminer()
        assert js('__t.suivi().xp') == 44 + i*20
        accueil()
    assert js('__t.joursDeSuite()===3 && !__t.valide(1)')
    assert js("document.querySelectorAll('.chemin li.finie').length === 8")
    assert 'examen' in page.locator('.prairie button').text_content()
    cliquer('.profil-card')
    attendre("document.querySelector('[data-r=chocolat]')")
    cliquer('[data-r=chocolat]')
    assert js("__t.etat.robe === 'alezan'")
    cliquer('nav a[href="#accueil"]')
    attendre("document.querySelector('.prairie')")
    cliquer('.prairie button')
    attendre("__t.run?.exam && __t.run.qs.length===20")
    # La séance mélange théorie et images. Simuler les erreurs sur quatre QCM,
    # les gestes des ateliers étant toujours exécutés correctement ici.
    erreurs = js("__t.run.qs.flatMap((q,i)=>q.k==='qcm'?[i]:[]).slice(0,4)")
    assert len(erreurs) == 4
    terminer(erreurs)
    assert js("__t.valide(1) && __t.etat.best.examen1===4 && __t.suivi().xp===232")
    cliquer('.fin .actions button', 'Voir mon écurie')
    attendre("document.querySelector('[data-r=chocolat]')")
    assert js("document.querySelectorAll('.mes-stats .obtenu').length === 4")
    cliquer('[data-r=chocolat]')
    assert js("__t.etat.robe==='chocolat'")
    cliquer('nav a[href="#accueil"]')
    attendre("document.querySelector('.prairie')")
    page.select_option('#niv', '2')
    recharger()
    assert js("""__t.etat.niv===2 && __t.etat.robe==='chocolat' && __t.etat.tapis==='#2450c4'
        && __t.valide(1) && __t.valide(5) && __t.etat.m['squelette:crane'][1]===7
        && !__t.suivi().acquis['2-0'] && __t.suivi().acquis['1-7']===5""")
    assert js("document.querySelector('.courante button').dataset.lecon === '0'")
    jour(31)
    recharger()
    assert js('__t.joursDeSuite()===0 && __t.suivi().xp===232')
    cliquer('.prairie button')
    attendre("__t.run?.lecon==='2-0'")
    terminer()
    assert js('__t.joursDeSuite()===1 && __t.suivi().xp===252')
    print('Huit leçons, examen blanc à 16/20, robe, badges, Galop 2 et rupture de série vérifiés.')


if __name__ == '__main__':
    with TemporaryDirectory() as dossier, sync_playwright() as pw:
        racine = Path(dossier)
        copie(racine)
        options = ['--disable-webgl'] if getenv('SANS_WEBGL') else ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
        navigateur = pw.chromium.launch(executable_path=getenv("CHROMIUM") or None, args=options)
        page = navigateur.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True,
                                   timezone_id='Europe/Paris', reduced_motion='reduce', service_workers='block')
        page.route('https://galop.test/**', lambda r: r.fulfill(path=racine / urlparse(r.request.url).path.lstrip('/')))
        erreurs = []
        page.on('pageerror', lambda e: erreurs.append(e.message))
        verifier(page)
        navigateur.close()
        assert not erreurs, erreurs
