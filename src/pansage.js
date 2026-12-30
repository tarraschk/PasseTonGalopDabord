// Neuf situations indépendantes. La réussite porte sur l'outil choisi.
// Un geste à côté de la zone indique comment réessayer et ne coûte aucun point.
const GESTES_PANSAGE = [
  ['etrille', 'croupe', 'De la boue sèche colle à sa croupe. Avec quoi la décoller ?',
    'Fais de petits cercles sur les parties charnues. Évite la tête et le bas des membres.',
    ['bouchon', 'brosse-douce', 'cure-pied']],
  ['bouchon', 'epaule', 'Après l’étrille, chasse la terre décollée sur l’épaule.',
    'Passe les poils durs du bouchon dans le sens du poil.',
    ['etrille', 'brosse-douce', 'cure-pied']],
  ['brosse-douce', 'encolure', 'Quelle brosse enlève la poussière fine de l’encolure ?',
    'Après le bouchon, les poils souples de la brosse douce lustrent la robe.',
    ['bouchon', 'etrille', 'cure-pied']],
  ['cure-pied', 'sabot', 'Il reste de la terre sous le sabot. Quel outil choisir ?',
    'Le cure-pied dégage la terre des talons vers la pince. Préserve la fourchette.',
    ['bouchon', 'brosse-douce', 'etrille']],
  ['eponge', 'naseau', 'Avec quoi essuyer doucement le bord du naseau ?',
    'Utilise une éponge propre et humide réservée à la tête.',
    ['peigne', 'bouchon', 'etrille']],
  ['peigne', 'criniere', 'Des mèches de la crinière sont emmêlées.',
    'Démêle une petite mèche à la fois. Commence par les pointes et remonte doucement.',
    ['eponge', 'brosse-douce', 'bouchon']],
  ['epoussette', 'cotes', 'Quel linge passer sur les côtes pour la touche finale ?',
    'L’époussette retire les dernières poussières et fait briller le poil.',
    ['couteau-chaleur', 'peigne', 'bouchon']],
  ['graisse', 'sabot', 'Ton moniteur te demande de graisser la corne du sabot.',
    'La graisse à pieds s’applique au pinceau sur un pied propre.',
    ['cure-pied', 'etrille', 'eponge']],
  ['couteau-chaleur', 'epaule', 'Après la douche, retire le surplus d’eau sur l’épaule.',
    'La lame souple du couteau de chaleur chasse l’eau de la robe.',
    ['epoussette', 'bouchon', 'peigne']]
];

function soins() {
  return GESTES_PANSAGE.map(([p, zone, titre, geste, autres]) => {
    const outil = OUTILS.find(o => o.id === p);
    return {
      k: 'soin', a: 'pansage', id: 'pansage:' + p, p, zone, titre, geste,
      reponse: maj1(outil.nom) + '. ' + geste, c: melange([p, ...autres])
    };
  });
}

// Petites silhouettes pour distinguer les outils même sur une tablette étroite.
const FORMES_PANSAGE = {
  etrille: '<ellipse cx="16" cy="16" rx="13" ry="10" fill="#ffb355"/><ellipse cx="16" cy="16" rx="9" ry="6"/><ellipse cx="16" cy="16" rx="5" ry="2.5"/>',
  bouchon: '<rect x="3" y="6" width="26" height="8" rx="4" fill="#de9768"/><path fill="#f3bf85" d="M6 14h20l3 11H3Z"/><path d="M9 19l-1 6m5-7v7m5-6v6m4-7 1 7"/>',
  'brosse-douce': '<path d="M8 13c0-11 16-11 16 0" stroke-width="4"/><path fill="#fff3d4" d="M5 15h22l2 9q-13 6-26 0Z"/><rect x="3" y="10" width="26" height="7" rx="3" fill="#7cd4bc"/><path d="M10 22v4m6-4v5m6-5v4"/>',
  'cure-pied': '<path d="M20 14l-9 10 4 5-9-3-1-3L16 11" fill="#c6d3e2"/><rect x="17" y="1" width="8" height="19" rx="4" fill="#86cbe4" transform="rotate(42 21 10)"/>',
  eponge: '<path fill="#ffd662" d="M7 6q8-2 17 0 7 2 4 9t-1 8Q18 29 7 26q-7-2-3-10T7 6Z"/><path d="M10 11h1m8 3h1m-8 6h1m9 1h1" stroke-width="3"/>',
  peigne: '<path fill="#bcb1ea" d="M3 9h26v6H3Z"/><path d="M4 15v9m4-9v9m4-9v9m4-9v9m4-9v9m4-9v9m4-9v9"/>',
  epoussette: '<path d="M4 9l21-4 4 19-21 4Z" fill="#b0d1ee"/><path d="M4 9l18 13 3-17M10 25l12-3"/>',
  graisse: '<path fill="#98d4a0" d="M5 13h20l-2 15H7Z"/><rect x="4" y="11" width="22" height="5" rx="2" fill="#5bb795"/><path d="M19 11l5-8 4 2-4 6M12 22h6"/>',
  'couteau-chaleur': '<path fill="#88b8da" d="M3 8q13-7 26 0l-2 5q-11-5-22 0Z"/><path d="M6 13l9 8h2l9-8"/><rect x="13" y="18" width="6" height="11" rx="2" fill="#e69f78"/>'
};
function iconePansage(p) {
  return el('span', {style:'flex:none;display:inline-flex', html:
    `<svg width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="#203a49" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${FORMES_PANSAGE[p]}</svg>`});
}

async function soin(q, vue, pan) {
  const cible = CHEVAL.find(p => p.id === q.zone);
  const boite = el('div', {class:'choix', role:'radiogroup', 'aria-label':'Outils de pansage'});
  const titre = titreQ(q.titre, 'Glisse un outil sur le + ou choisis-le.');
  const consigne = $('small', titre);
  consigne.setAttribute('role','status');
  const valider = el('button', {class:'btn', type:'button', disabled:true, onclick:appliquer}, 'Utiliser cet outil');
  pan.append(titre, boite, valider);
  let outil = null, fini = false, glisse = null;

  function choisir(p) {
    if (fini || pan.inert) return;
    outil = p;
    for (const b of boite.children) {
      const actif = b.dataset.outil === p.id;
      b.setAttribute('aria-checked', actif);
      b.tabIndex = actif ? 0 : -1;
      b.style.boxShadow = actif ? 'inset 0 0 0 3px var(--cobalt)' : '';
    }
    consigne.textContent = 'Touche le + ou valide ton choix.';
    valider.disabled = false;
    valider.textContent = 'Utiliser ' + p.nom;
  }

  function appliquer() {
    if (!outil || fini || pan.inert || !pan.isConnected || run?.qs[run.i] !== q) return;
    fini = true;
    surTape = null;
    st.epingler([]);
    for (const b of boite.children) {
      b.style.boxShadow = '';
      b.disabled = true;
      if (b.dataset.outil === q.p) b.classList.add('juste');
      else if (b.dataset.outil === outil.id) b.classList.add('faux');
    }
    const ok = outil.id === q.p;
    valider.remove();
    consigne.remove();
    repondre(q, ok, ok ? 'Le bon geste !' : 'Il fallait choisir ' + OUTILS.find(p => p.id === q.p).nom, q.geste, pan);
  }

  function toucherZone(x, y) {
    if (fini || pan.inert) return;
    if (!outil) {
      consigne.textContent = 'Choisis d’abord un outil dans la boîte.';
      return;
    }
    if (juste(cible, st.toucher(x, y), x, y)) appliquer();
    else consigne.textContent = 'Vise le repère sur ' + cible.nom + ' ou utilise le bouton.';
  }

  for (const id of q.c) {
    const p = OUTILS.find(o => o.id === id);
    const b = el('button', {type:'button', class:'rep', 'data-outil':id,
      role:'radio', 'aria-checked':false, tabIndex:boite.childElementCount ? -1 : 0,
      style:'display:flex;align-items:center;gap:7px;line-height:1.13;padding:7px;touch-action:none;user-select:none;overflow-wrap:anywhere;font-size:clamp(14px,4vw,16px)',
      onclick:() => choisir(p)
    }, iconePansage(id), el('span', {}, maj1(p.nom)));
    b.onkeydown = e => {
      const pas = {ArrowUp:-1, ArrowLeft:-1, ArrowDown:1, ArrowRight:1}[e.key];
      if (!pas || fini) return;
      e.preventDefault();
      const suivant = boite.children[(q.c.indexOf(id) + pas + q.c.length) % q.c.length];
      suivant.focus();
      suivant.click();
    };
    // Le glisser-déposer est facultatif. Le clavier et deux pressions suffisent.
    b.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0 || fini || pan.inert) return;
      b.setPointerCapture(e.pointerId);
      glisse = {id:e.pointerId, x:e.clientX, y:e.clientY};
    };
    b.onpointermove = e => {
      if (!glisse || glisse.id !== e.pointerId || fini) return;
      if (!glisse.icone) {
        if (Math.hypot(e.clientX-glisse.x,e.clientY-glisse.y) < 10) return;
        choisir(p);
        glisse.icone = iconePansage(id);
        glisse.icone.style.cssText = 'display:flex;position:fixed;z-index:20;pointer-events:none;background:#fff;border-radius:12px;padding:7px;box-shadow:0 3px 12px #112c4933';
        pan.append(glisse.icone);
      }
      glisse.icone.style.left = (e.clientX-22) + 'px';
      glisse.icone.style.top = (e.clientY-46) + 'px';
    };
    b.onlostpointercapture = b.onpointercancel = b.onpointerup = e => {
      if (!glisse || glisse.id !== e.pointerId) return;
      const icone = glisse.icone;
      glisse = null;
      icone?.remove();
      if (!icone || e.type !== 'pointerup') return;
      const r = vue.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) return;
      const point = cibleBtn.getBoundingClientRect();
      if (Math.hypot(e.clientX-point.x-point.width/2,e.clientY-point.y-point.height/2) < 24) appliquer();
      else toucherZone(e.clientX,e.clientY);
    };
    boite.append(b);
  }

  if (!await montrer(vue, 'cheval', {vue:false}) || !pan.isConnected) return;
  st.voir(cible.id === 'croupe' ? 'ensemble' : cible.v || 'ensemble', 0);
  st.allumer(cible);
  const cibleBtn = el('button', {class:'rond', type:'button', 'aria-label':'Appliquer sur ' + cible.nom,
    onclick:() => outil ? appliquer() : consigne.textContent = 'Choisis d’abord un outil dans la boîte.'
  }, el('i', {}, '+'));
  st.epingler([{part:cible, libre:true, el:el('div', {class:'pin'}, cibleBtn)}]);
  surTape = toucherZone;
}
