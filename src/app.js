// ====================================================================== SITE
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// espace insécable devant la ponctuation double
const typo = s => typeof s === 'string' ? s.replace(/ (?=[?!:;»])/g, '\u00a0') : s;
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const i in a) { const v = a[i]; if (v == null || (v === false && !i.startsWith('aria-'))) continue; if (i.startsWith('on')) e.addEventListener(i.slice(2), v); else if (i === 'html') e.innerHTML = v; else if (i in e && !['style', 'list'].includes(i)) e[i] = v; else e.setAttribute(i, v); } e.append(...k.flat().filter(x => x != null && x !== false).map(typo)); return e; };
const IC = { retour: '<path d="M15 5l-7 7 7 7"/>', fermer: '<path d="M6 6l12 12M18 6L6 18"/>', cadenas: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>', muet: '<path d="M4 9v6h4l5 4V5L8 9zM16 9.500l5 5M21 9.500l-5 5"/>', avant: '<path d="M9 5l7 7-7 7"/>', ok: '<path d="M4 13l5 5L20 6"/>', son: '<path d="M4 9v6h4l5 4V5L8 9zM16 9c1.500 1.600 1.500 4.400 0 6M18.500 6.500c3 3 3 8 0 11"/>' };
const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const maj1 = s => s[0].toUpperCase() + s.slice(1), hach = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const QC = Object.create(null);
function inscrire(q, id = q[6] || 'q:' + hach(q[2])) {
  if (QC[id]) throw Error('Identifiant en double ' + id);
  if (Array.isArray(q[3]) && q[3].length !== q[4].length) throw Error('QCM déséquilibré ' + id);
  q.id = id;
  QC[id] = q;
}
for (const q of QCM) inscrire(q);

// ---------- état et progrès
const CLE = 'passe-ton-galop-dabord', TAPIS = [['moutarde', '#dba019'], ['cerise', '#c3203c'], ['bleu roi', '#2450c4'], ['prune', '#6b2f6a'], ['sapin', '#1f6148']];
let memoireSeule = false;
let etat = { v: 1, niv: 1, robe: 'bai', tapis: '#dba019', m: {}, best: {}, parfaits: {}, son: true, t: 0 };
// Récupérer les entrées valides même si une sauvegarde est incomplète.
function stockageIndisponible() {
  memoireSeule = true;
  const aide = $('#ou-progres');
  if (aide) aide.textContent = 'Le navigateur bloque la sauvegarde. Tes progrès restent disponibles sur cette page uniquement.';
}
try {
  const s = JSON.parse(localStorage.getItem(CLE));
  if (s?.v === 1) {
    const entier = x => Number.isSafeInteger(x) && x >= 0;
    const gardes = (table, ok) => Object.fromEntries(Object.entries(table || {}).filter(([k, v]) => ok(v, k)));
    etat.niv = entier(s.niv) && s.niv >= 1 && s.niv <= 7 ? s.niv : 2;
    etat.ecole = s.ecole;
    if (ROBES.some(r => r.id === s.robe)) etat.robe = s.robe;
    if (TAPIS.some(([, couleur]) => couleur === s.tapis)) etat.tapis = s.tapis;
    if (typeof s.son === 'boolean') etat.son = s.son;
    if (entier(s.t)) etat.t = s.t;
    etat.m = gardes(s.m, x => Array.isArray(x) && entier(x[0]) && x[0] <= 5 && entier(x[1]));
    etat.best = gardes(s.best, (x, k) => entier(x) && (!/^examen[1-7]$/.test(k) || x <= 20));
    etat.parfaits = gardes(s.parfaits, entier);
  }
} catch (e) {
  if (!(e instanceof SyntaxError)) stockageIndisponible();
}
function sauver() {
  etat.t = Date.now();
  try { localStorage.setItem(CLE, JSON.stringify(etat)); }
  catch { stockageIndisponible(); }
}
// boîtes de révision : 0 = à apprendre … 5 = bien su. « Acquis » à partir de 2.
function noter(id, ok) { const x = etat.m[id] || [0, 0, 0]; x[0] = ok ? Math.min(5, x[0] + 1) : Math.max(0, x[0] - 2); x[1]++; x[2] = Date.now(); programmer(id,ok,x[0]); etat.m[id] = x; sauver(); }
const boite = id => (etat.m[id] || [0])[0], acquis = ids => ids.filter(i => boite(i) >= 2).length;
// un Galop est validé avec 16 bonnes réponses sur 20 à l'examen ; il donne une robe
const ADMIS = 16, RECOMPENSE = { 1: 'chocolat', 2: 'cafe-au-lait', 3: 'souris', 4: 'isabelle', 5: 'creme', 6: 'tachete', 7: 'blanc' };
const noteDe = n => etat.best['examen' + n] == null ? null : 20 - etat.best['examen' + n], valide = n => (noteDe(n) ?? 0) >= ADMIS;
// Priorité aux notions inédites, puis aux moins vues et aux plus anciennes.
// Les erreurs ont leur propre file de révision, sans délai.
function tirer(ids, n) {
  const rang = id => etat.m[id] || [0, 0, 0];
  return melange(ids).sort((a,b) => {
    const x = rang(a), y = rang(b);
    return x[1]-y[1] || x[2]-y[2] || x[0]-y[0];
  }).slice(0,n);
}

// ---------- ateliers
const AT = {
  cheval: { t: 'Le cheval', s: 'cheval', l: CHEVAL, d: 'De la nuque au boulet, toutes les parties du corps.' }, selle: { t: 'La selle', s: 'selle', l: SELLE, d: 'En vue éclatée, jusqu\'aux sanglons.' }, filet: { t: 'Le filet', s: 'filet', l: FILET, d: 'Chaque courroie, à sa place sur la tête.' }, licol: { t: 'Le licol', s: 'licol', l: LICOL, d: 'Pour attacher et mener le cheval.' },
  equiper: { t: 'Équiper le cheval', s: 'equiper', d: 'Choisis le matériel et pose-le au bon endroit.' }, pied: { t: 'Le pied', s: 'pied', l: PIED, d: 'Sole, fourchette, paroi et fer, vus de dessous.' }, pansage: { t: 'Le pansage', s: 'outils', l: OUTILS, d: 'Neuf outils et leur usage.' }, robes: { t: 'Les robes', s: 'cheval', d: 'Quatorze robes, les listes et les balzanes.' }, carriere: { t: 'La carrière', s: 'carriere', d: 'Les lettres et les figures de manège.' }, allures: { t: 'Les allures', s: 'allures', d: 'Le poser des pieds, au ralenti.' },
  mors: { t: 'Les mors', s: 'mors', l: MORS, d: 'Neuf embouchures, du simple filet au mors de bride.' }, protections: { t: 'Les protections', s: 'protec', l: PROTECTIONS, d: 'Guêtres, cloches, bandes et transport.', seul: 1 },
  squelette: { t: 'Le squelette', s: 'squelette', l: SQUELETTE, d: 'Du crâne à la troisième phalange, vu à travers le cheval.' }, muscles: { t: 'Les muscles', s: 'muscles', l: MUSCLES, d: 'Seize groupes, et ce qu\'ils font bouger.' },
  obstacles: { t: 'Les obstacles', s: 'obstacles', l: OBSTACLES, d: 'Du vertical au coffin, en CSO et en cross.' }, enrenements: { t: 'Les enrênements', s: 'enren', l: ENREN, d: 'Martingales, chambon, gogue et matériel de longe.', seul: 1 },
  pistes: { t: 'Le travail sur deux pistes', s: 'pistes', l: PISTES, d: 'Cession, épaule en dedans et rectitude, traces au sol.' }, bride: { t: 'La bride', s: 'bride', l: BRIDE, d: 'Deux mors, quatre rênes et une gourmette.' }, aplombs: { t: 'Les aplombs', s: 'aplombs', l: APLOMBS, d: 'Vingt défauts, de face, de profil et de dos.' } };
const HAUTS = ['mors', 'protections', 'squelette', 'muscles', 'obstacles', 'enrenements', 'pistes', 'bride', 'aplombs'];
const plancher = a => a === 'robes' ? 1 : a === 'carriere' ? 2 : a === 'allures' ? 3 : AT[a].l ? Math.min(...AT[a].l.map(p => p.g)) : 1;
const filtreAtelier = {};
const niveau = a => Math.max(filtreAtelier[a] || etat.niv, plancher(a)), parts = (a, n = niveau(a)) => AT[a].l.filter(p => p.g <= n);
const robesDe = n => ROBES.filter(r => r.g <= n), marquesDe = n => MARQUES.filter(m => m.g <= n), figsDe = n => FIGURES.filter(f => f.g <= n), alluresDe = n => ALLURES.filter(f => f.g <= n), equipDe = n => EQUIPER.filter(e => e.g <= Math.max(2, n));
function idsAtelier(a, n = niveau(a), pile = false) { const f = x => pile ? x.g === n : x.g <= n; if (AT[a].l) return AT[a].l.filter(f).map(p => a + ':' + p.id); if (a === 'robes') return [...ROBES, ...MARQUES].filter(f).map(r => 'robes:' + r.id); if (a === 'carriere') return [...(pile ? n === 5 : n >= 2) ? Object.keys(LETTRES).map(l => 'carriere:' + l) : [], ...FIGURES.filter(f).map(x => 'carriere:' + x.id)]; if (a === 'allures') return ALLURES.filter(f).map(x => 'allures:' + x.id); return EQUIPER.filter(e => pile ? e.g === n : e.g <= Math.max(2, n)).map(e => 'equiper:' + e.id); }
const idsGalop = n => [...vues3D.flatMap(a => idsAtelier(a, n, true)), ...QCM.filter(q => q[0] === n).map(q => q.id)];
const perche = (a, b, l) => `<div class="perche" role="img" aria-label="${l || a + ' acquis sur ' + b}"><i style="width:${b ? Math.round(a / b * 100) : 0}%"></i></div>`;

// ---------- 3D
let st = null, prog = 0; const charge = f => { prog = f; $$('.attente:not(.alerte)').forEach(e => { $('i', e).style.width = Math.round(f * 100) + '%'; }); };
const pret3D = (async () => { const [T, O] = await Promise.all([import('three'), import('three/addons/controls/OrbitControls.js')]); await document.fonts?.load("800 40px 'Sofia Sans Condensed'").catch(() => { }); st = creerScene(T, O.OrbitControls, charge); return st; })(); pret3D.catch(() => { });
let jeton = 0; const attente = () => el('div', { class: 'attente' }, el('span', {}, 'Le cheval arrive…'), el('div', { class: 'perche', html: `<i style="width:${Math.round(prog * 100)}%"></i>` }));
// Le rendu logiciel couvre les ateliers sans animation ni shader de robe.
const ateliersGL = new Set(['allures', 'carriere', 'pistes', 'robes']);
const sansGL = () => st && !st.R3;
async function montrer(vue, nom, o = {}) {
  const j = ++jeton, w = attente();
  surTape = null;
  if (!st || o.lent !== false) vue.append(w);
  try {
    await pret3D;
    if (j !== jeton) { w.remove(); return false; }
    if (!st.R3 && (o.robeSpeciale || ateliersGL.has(nom) ||
        ['robe','marque','composer'].includes(run?.qs?.[run.i]?.k))) {
      throw new Error('WebGL indisponible');
    }
    st.monter(vue, o);
    await st.scene(nom, o);
    if (j !== jeton) { w.remove(); return false; }
    st.robe(etat.robe); st.tapis(etat.tapis);
    w.remove();
    return true;
  } catch (e) {
    if (j !== jeton) { w.remove(); return false; }
    if (!w.isConnected) vue.append(w);
    const webgl = /webgl/i.test(e?.message);
    if (!webgl) console.error(e);
    w.classList.add('alerte');
    w.replaceChildren(el('span', {}, webgl ?
      'Cet atelier nécessite WebGL. Essaie avec une version récente de Safari, Chrome ou Firefox.' :
      'La 3D n’a pas pu se charger. Vérifie ta connexion, puis recharge la page.'));
    if (webgl && st) w.append(el('a', {href: '#ateliers'}, 'Voir les ateliers disponibles'));
    else w.append(el('button', {class:'btn', onclick:()=>route()}, 'Réessayer'));
    return false;
  }
}
let surTape = null, app = null;
{
  // Un seul doigt immobile. Ni la fin d'un pincement, ni un aller-retour
  // pour faire pivoter le cheval ne doivent compter comme une réponse.
  let debut = null;
  addEventListener('pointerdown', e => {
    debut = e.isPrimary && e.button === 0 && e.target === st?.cv && surTape
      ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, action: surTape } : null;
  });
  const aBouge = e => Math.hypot(e.clientX - debut.x, e.clientY - debut.y) >= 9;
  addEventListener('pointermove', e => {
    if (debut?.id === e.pointerId && aBouge(e)) debut = null;
  });
  addEventListener('pointercancel', () => { debut = null; });
  addEventListener('pointerup', e => {
    const ok = debut?.id === e.pointerId && e.target === st?.cv && debut.action === surTape &&
      !aBouge(e) && e.timeStamp - debut.t < 700;
    debut = null;
    if (ok) surTape(e.clientX, e.clientY);
  });
}

// ---------- reconnaissance d'une réponse sur le modèle
const ALIAS = { 'boucles-filet': ['montant', 'sous-gorge'], 'l-anneaux': ['l-montant', 'l-muserolle', 'l-tetiere'] };
const contient = (p, h) => { if (!h) return false; if (p.z) return p.z.includes(h.zone); if (!h.piece) return false; if (ALIAS[h.piece]) return ALIAS[h.piece].includes(p.id); return p.m.includes(h.piece) && (!p.f || p.f(h.repos) > -(AT.pied.l.includes(p) ? (p.id.startsWith('lacune') ? .003 : 5) : .008)); };
function juste(p, h, x, y) { if (contient(p, h)) return true;
  // Une zone déjà identifiée a priorité sur la tolérance en pixels.
  if (st.nom === 'squelette' || h?.piece || h?.zone) return false;
  const e = st.ecran(p), b = st.cv.getBoundingClientRect(); return !!(e && e.f > 0 && Math.hypot(e.x - (x - b.left), e.y - (y - b.top)) < 20); }
function nommer(a, h, n) { if (!h) return null; const l = AT[a].l; const c = l.filter(p => contient(p, h) && p.g <= n).sort((p, q) => p.z ? p.z.length - q.z.length : (q.f ? 1 : 0) - (p.f ? 1 : 0) || p.m.length - q.m.length); if (c[0]) return c[0]; const d = l.filter(p => contient(p, h)).sort((p, q) => p.z ? p.z.length - q.z.length : 0)[0]; return d || (NOMZ[h.zone] ? { nom: NOMZ[h.zone], z: [h.zone], id: h.zone } : null); }
const VUE_OS = {
  crane: 'tete', mandibule: 'tete',
  thoraciques: 'colonne', lombaires: 'colonne', sacrum: 'colonne', 'cotes-os': 'colonne',
  radius: 'ant', ulna: 'ant', carpe: 'ant', metacarpe: 'ant',
  femur: 'post', rotule: 'post', tibia: 'post', tarse: 'post', metatarse: 'post',
  phalange1: 'pied', phalange2: 'pied', phalange3: 'pied', sesamoides: 'pied', naviculaire: 'pied'
};
const CADRES_OS = [['ensemble', 'Entier'], ['tete', 'Tête'], ['colonne', 'Dos'], ['ant', 'Avant'], ['post', 'Arrière'], ['pied', 'Pied']];
const vueDe = (a, p) => a === 'squelette' ? VUE_OS[p.id] || 'ensemble' : a === 'obstacles' ? 'seul' : a === 'bride' ? DETAIL_BRIDE.includes(p.id) ? 'detail' : ['b-mors', 'b-filet', 'b-gourmette'].includes(p.id) ? 'mors' : 'ensemble' : a === 'enrenements' ? { 'e-cavecon': 'tete', 'e-surfaix': 'surfaix' }[p.id] || 'ensemble' : a === 'cheval' || a === 'muscles' ? p.v || 'ensemble' : a === 'pied' ? ['paroi', 'pied-couronne'].includes(p.id) ? 'cote' : ['pince', 'mamelles'].includes(p.id) ? 'avant' : 'dessous' : 'ensemble';
const cache3 = p => ['sanglons', 'panneau', 'gouttiere', 'faux-quartier', 'taquet', 'couteau'].includes(p.id);
function preparer(a, p, ms = 500) { if (a === 'selle') { const e = cache3(p) ? 1 : 0; st.eclater(e); st.voir(e ? 'eclate' : 'ensemble', ms); } else { if (a === 'pied') st.ferrer(p.id === 'fer' || p.id === 'clous'); if (AT[a].seul) st.isoler(p); if (a === 'bride') st.detailler(DETAIL_BRIDE.includes(p.id)); if (a === 'obstacles') st.disposer([p.id]); st.voir(vueDe(a, p), ms); } }

// ====================================================================== ACCUEIL
const nivs = [1, 2, 3, 4, 5, 6, 7];
// ====================================================================== ATELIERS : DÉCOUVRIR
const MODES = { pansage:['voir','soin','trouver','nommer','placer'], cheval: ['voir', 'trouver', 'nommer', 'placer'], robes: ['voir', 'nommer', 'composer'], carriere: ['voir', 'trouver', 'nommer', 'placer'], allures: ['voir', 'nommer', 'ordre'], equiper: ['equiper'], protections: ['voir', 'nommer'], enrenements: ['voir', 'nommer'], aplombs: ['voir', 'nommer'], pistes: ['voir', 'nommer', 'regler'] }, NOMM = { soin:'Soigner', regler: 'Régler', voir: 'Découvrir', trouver: 'Trouver', nommer: 'Nommer', placer: 'Placer', composer: 'Composer', ordre: 'Dans l\'ordre' };
const modesDe = a => MODES[a] || MODES.cheval;
function barre(titre, retour, ...fin) { return el('div', { class: 'barre' }, el('button', { class: 'ico', 'aria-label': 'Retour', onclick: retour, html: ico('retour') }), el('h1', { tabIndex: -1 }, titre), ...fin); }
const onglets = (a, actif) => el('div', { class: 'modes', role: 'tablist' }, modesDe(a).map(m => el('button', { role: 'tab', 'aria-selected': m === actif, onclick: () => m === 'voir' ? atelier(a) : lancer(serie(a, m), AT[a].t, a, a + ':' + m) }, NOMM[m])));
const choixNiveau = a => { const n = plancher(a); return el('select', { id: 'filtre', 'aria-label': 'Jusqu\'à quel Galop', onchange(e) { filtreAtelier[a] = +e.target.value; atelier(a); } }, nivs.filter(x => x >= n).map(x => el('option', { value: x, selected: x === niveau(a) }, 'Galop ' + x))); };
function page(cls = 'app') { jeton++; surTape = null; $('#accueil').hidden = true; app = $('#app'); app.hidden = false; app.className = ''; app.replaceChildren(); const m = el('main', { class: cls }); app.append(m); scrollTo(0, 0); return m; }
async function atelier(a) {
  if (a === 'equiper') return lancer(serie(a, 'equiper'), AT[a].t, a, 'equiper'); const m = page(), vue = el('div', { class: 'vue' }), pan = el('div', { class: 'panneau' }); m.append(barre(AT[a].t, () => aller('ateliers'), choixNiveau(a)), vue, pan); $('h1', m).focus({ preventScroll: true });
  pan.append(onglets(a, 'voir')); const corps = el('div', { style: 'display:contents' }); pan.append(corps); if (a === 'robes') return voirRobes(vue, corps); if (a === 'carriere') return voirCarriere(vue, corps); if (a === 'allures') return voirAllures(vue, corps); if (a === 'aplombs') return voirAplombs(vue, corps); if (a === 'pistes') return voirPistes(vue, corps);
  const os = a === 'squelette';
  let cadrages;
  if (os) {
    // Réserver la place des commandes hors du canevas pour les petits écrans.
    m.classList.add('atelier-os');
    cadrages = el('div', { class: 'cadres-os', role: 'group', 'aria-label': 'Cadrage du squelette' });
    const scene = el('div', { class: 'scene-os' });
    vue.replaceWith(scene);
    scene.append(cadrages, vue);
    const corpsVisible = el('button', {
      class: 'silhouette', 'aria-pressed': 'true', disabled: true, title: 'Afficher ou masquer la silhouette du cheval',
      onclick() {
        const visible = this.getAttribute('aria-pressed') !== 'true';
        this.setAttribute('aria-pressed', visible);
        st.silhouette(visible);
      },
      html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="barre-oeil" d="M3 3L21 21"/></svg><span>Silhouette</span>',
      'aria-label': 'Silhouette du cheval'
    });
    $('.barre', m).insertBefore(corpsVisible, $('#filtre', m));
  }
  const l = parts(a), fiche = el('div', { class: 'fiche', 'aria-live': 'polite' }), puces = el('div', { class: 'puces' }, l.map(p => el('button', { class: 'puce', 'aria-pressed': false, 'data-p': p.id, onclick: () => choisir(p) }, maj1(p.nom)))); let cur = null, ecl = null;
  puces.inert = true;
  function consigne() { fiche.replaceChildren(el('h2', {}, { pansage: 'Touche un outil', mors: 'Touche un mors', squelette: 'Touche un os', muscles: 'Touche un muscle' }[a] || 'Touche une partie'), el('p', {}, os ? 'Choisis un nom ou touche le squelette. Fais glisser pour tourner, pince pour zoomer.' : 'Ou choisis un nom dans la liste. Tu peux faire tourner le modèle et zoomer.')); }
  consigne(); corps.append(fiche, puces);
  if (!await montrer(vue, AT[a].s)) return;
  puces.inert = false;
  const o = el('div', { class: 'outils' }); vue.append(o); if (a === 'cheval') o.append(...[['ensemble', 'Entier'], ['tete', 'Tête'], ['avant', 'Avant'], ['arriere', 'Arrière'], ['membres', 'Membres']].map(([v, n]) => el('button', { onclick: () => st.voir(v) }, n)));
  if (a === 'selle') { ecl = el('input', { type: 'range', id: 'eclate', min: 0, max: 100, value: 0, oninput(e) { st.eclater(e.target.value / 100); }, onchange(e) { st.voir(e.target.value > 40 ? 'eclate' : 'ensemble'); } }); o.append(el('label', {}, 'Vue éclatée', ecl)); }
  if (a === 'pied') { const f = el('button', { 'aria-pressed': false, onclick() { const b = f.getAttribute('aria-pressed') !== 'true'; f.setAttribute('aria-pressed', b); st.ferrer(b);
    if (!b && ['fer', 'clous'].includes(cur?.id)) {
      st.eteindre(); st.epingler([]); cur = null; consigne();
      $$('.puce', puces).forEach(b => b.setAttribute('aria-pressed', 'false'));
    }
  } }, 'Avec le fer'); o.append(el('button', { onclick: () => st.voir('dessous') }, 'De dessous'), el('button', { onclick: () => st.voir('cote') }, 'De côté'), f); }
  function cadreActif(v) {
    for (const b of cadrages.children) b.setAttribute('aria-pressed', b.dataset.vue === v);
  }
  if (os) {
    $('.silhouette', m).disabled = false;
    cadrages.append(...CADRES_OS.map(([v, libelle]) => el('button', {
      'data-vue': v, onclick() {
        st.voir(v);
        cadreActif(v);
        if (!cur) return;
        st.eteindre(); st.epingler([]); cur = null; consigne();
        $$('.puce', puces).forEach(b => b.setAttribute('aria-pressed', 'false'));
      }
    }, libelle)));
    cadreActif('ensemble');
  }
  if (a === 'muscles') o.append(...[['ensemble', 'Entier'], ['avant', 'Avant'], ['arriere', 'Arrière'], ['dessus', 'Dessus'], ['sous', 'Dessous']].map(([v, n]) => el('button', { onclick: () => st.voir(v) }, n)));
  if (a === 'bride') o.append(...[['ensemble', 'Entière'], ['mors', 'La bouche'], ['detail', 'Le mors seul']].map(([v, n]) => el('button', { onclick: () => { st.detailler(v === 'detail'); st.voir(v); } }, n)));
  if (a === 'enrenements') o.append(...[['ensemble', 'Entier'], ['tete', 'Tête']].map(([v, n]) => el('button', { onclick: () => st.voir(v) }, n)));
  function choisir(p, tape) { cur = p; st.eteindre(); const seul = AT[a].seul, ob = a === 'obstacles'; if (!ob && a !== 'protections') st.allumer(p); if (seul) st.isoler(p); if (ob) st.disposer([p.id]); if (a === 'bride') st.detailler(DETAIL_BRIDE.includes(p.id) || tape && st.vue === 'detail'); if (a === 'selle' && cache3(p) && ecl.value < 40) { ecl.value = 100; st.eclater(1); st.voir('eclate'); } else if (!tape) a === 'selle' ? st.voir(ecl.value > 40 ? 'eclate' : 'ensemble') : st.voir(vueDe(a, p)); if (a === 'pied' && ['fer', 'clous'].includes(p.id)) $('[aria-pressed]', o).setAttribute('aria-pressed', true);
    if (os) cadreActif(st.vue);
    st.epingler([{ part: p, impact: os && tape?.point, libre: 1, el: el('div', { class: 'pin nom' }, el('span', { class: 'plaque' }, maj1(p.nom))) }]); $$('.puce', puces).forEach(b => { const x = b.dataset.p === p.id; b.setAttribute('aria-pressed', x); if (x) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); });
    const i = l.indexOf(p), va = d => choisir(l[(i + d + l.length) % l.length]); fiche.replaceChildren(el('div', { class: 'nav' }, el('h2', { style: 'margin:0 auto 0 0' }, maj1(p.nom)), i >= 0 && el('button', { class: 'ico', 'aria-label': 'Précédent', onclick: () => va(-1), html: ico('retour') }), i >= 0 && el('button', { class: 'ico', 'aria-label': 'Suivant', onclick: () => va(1), html: ico('avant') })), el('p', {}, p.def || ''), p.g ? el('small', {}, `Au programme du Galop ${p.g}`) : ''); }
  if (AT[a].seul || a === 'obstacles') return choisir(l[0]); surTape = (x, y) => { const h = st.toucher(x, y), p = nommer(a, h, niveau(a)); if (p) choisir(p, h); }; }

async function voirRobes(vue, corps) { const n = niveau('robes'), fiche = el('div', { class: 'fiche', 'aria-live': 'polite' }), rs = robesDe(n), ms = marquesDe(n); let r = rs.find(x => x.id === etat.robe) || rs[0], mk = null; const pr = el('div', { class: 'puces' }), pm = el('div', { class: 'puces' });
  const peindre = () => { const m = MARQUES.find(x => x.id === mk);
    const contraste = m && (r.rose || ['gris','pie','tachete','blanc','creme'].includes(r.id));
    const exemple = contraste ? rs.find(x => x.id === 'bai') || r : r;
    st.robe(exemple.id, m?.face, m?.sock); const o = m || r; fiche.replaceChildren(el('h2', {}, maj1(o.nom)), el('p', {}, o.def), el('small', {}, contraste ? 'Marque montrée sur un bai pour mieux la distinguer.' : `Au programme du Galop ${o.g}`)); pr.replaceChildren(...rs.map(x => el('button', { class: 'puce', 'aria-pressed': x === exemple, onclick() { r = x; mk = null; peindre(); st.voir('ensemble'); } }, el('i', { style: `background:${x.mode === 3 ? 'linear-gradient(120deg,#5b301b 50%,#f0ede6 50%)' : `linear-gradient(120deg,${x.b} 60%,${x.c} 60%)`}` }), maj1(x.nom)))); pm.replaceChildren(...ms.map(x => el('button', { class: 'puce', 'aria-pressed': x.id === mk, onclick() { mk = mk === x.id ? null : x.id; peindre(); st.voir(!mk ? 'ensemble' : mk === 'balzane' ? 'ant' : 'tete'); } }, maj1(x.nom)))); };
  corps.append(fiche, pr, pm); if (await montrer(vue, 'cheval', {robeSpeciale: true})) { vue.append(el('div', { class: 'outils' }, [['ensemble', 'Entier'], ['tete', 'Tête'], ['membres', 'Membres']].map(([v, t]) => el('button', { onclick: () => st.voir(v) }, t)))); peindre(); } }
async function voirCarriere(vue, corps) { const n = niveau('carriere'), fs = figsDe(n), fiche = el('div', { class: 'fiche', 'aria-live': 'polite' }), pu = el('div', { class: 'puces' }); fiche.append(el('h2', {}, 'Les lettres'), el('p', {}, 'En partant de A et en tournant à main droite : A, K, E, H, C, M, B, F. A est du côté de l\'entrée. Choisis une figure pour la voir tracée.'));
  pu.append(...fs.map(f => el('button', { class: 'puce', 'aria-pressed': false, onclick(e) { $$('.puce', pu).forEach(b => b.setAttribute('aria-pressed', b === e.currentTarget)); st.figure(f); fiche.replaceChildren(el('h2', {}, maj1(f.nom)), el('p', {}, f.def), el('small', {}, `Au programme du Galop ${f.g}`)); } }, maj1(f.nom)))); pu.inert = true; corps.append(fiche, pu); if (await montrer(vue, 'carriere')) { pu.inert = false; st.lettres(); } }
// ---------- aplombs : un cheval d'aplomb qu'on déforme, avec son fil à plomb
const NORMAL = { id: 'normal', nom: "d'aplomb", v: 'ap-ant', def: "De profil, le fil partage l'antérieur en deux jusqu'au boulet, puis tombe derrière les talons. De face, il suit le milieu du membre.", d: null };
async function voirAplombs(vue, corps) { const l = [NORMAL, ...APLOMBS], fiche = el('div', { class: 'fiche', 'aria-live': 'polite' }), pu = el('div', { class: 'puces' }); let cur = NORMAL; corps.append(fiche, pu);
  const montre = v => { st.plomb(v); st.voir(v); }, choisir = p => { cur = p; st.aplomb(p.d); montre(p.v); const i = l.indexOf(p), va = d => choisir(l[(i + d + l.length) % l.length]); fiche.replaceChildren(el('div', { class: 'nav' }, el('h2', { style: 'margin:0 auto 0 0' }, maj1(p.nom)), el('button', { class: 'ico', 'aria-label': 'Précédent', onclick: () => va(-1), html: ico('retour') }), el('button', { class: 'ico', 'aria-label': 'Suivant', onclick: () => va(1), html: ico('avant') })), el('p', {}, p.def), el('small', {}, VUE_AP[p.v])); $$('.puce', pu).forEach(b => { const x = b.dataset.p === p.id; b.setAttribute('aria-pressed', x); if (x) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }); };
  pu.append(...l.map(p => el('button', { class: 'puce', 'data-p': p.id, 'aria-pressed': false, onclick: () => choisir(p) }, maj1(p.nom)))); pu.inert = true; if (!await montrer(vue, 'aplombs', { vue: 'ap-ant' })) return; pu.inert = false; st.robe('alezan'); vue.append(el('div', { class: 'outils' }, [['ap-ant', 'Devant, profil'], ['ap-face', 'De face'], ['ap-post', 'Derrière, profil'], ['ap-dos', 'De dos']].map(([v, t]) => el('button', { onclick: () => montre(v) }, t)))); choisir(NORMAL); }
// ---------- travail de côté
const vuesPiste = () => el('div', { class: 'outils' }, [['ensemble', 'De trois quarts'], ['dessus', 'Du ciel'], ['face', 'De face']].map(([v, t]) => el('button', { onclick: () => st.voir(v) }, t)));
async function voirPistes(vue, corps) { const n = niveau('pistes'), l = PISTES.filter(p => p.g <= (n > 6 ? 8 : n)), fiche = el('div', { class: 'fiche', 'aria-live': 'polite' }), pu = el('div', { class: 'puces' }); corps.append(fiche, pu); const choisir = p => { const t = st.marcheDeCote(p); fiche.replaceChildren(el('h2', {}, maj1(p.nom)), el('p', {}, p.def), el('small', {}, `Traces jaunes : antérieurs. Bleues : postérieurs. ${p.g > 7 ? 'Au-delà du Galop 7' : 'Au programme du Galop ' + p.g}`)); $$('.puce', pu).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p.id)); };
  pu.append(...l.map(p => el('button', { class: 'puce', 'data-p': p.id, 'aria-pressed': false, onclick: () => choisir(p) }, maj1(p.nom)))); pu.inert = true; if (!await montrer(vue, 'pistes')) return; pu.inert = false; vue.append(vuesPiste()); choisir(l[l.length > 2 ? 2 : 0]); }
let audio = null; const clop = (i) => { if (!audio) return; const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(i ? 190 : 260, t); o.frequency.exponentialRampToValueAtTime(70, t + .07); g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .11); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .12); };
const etiqPieds = () => ['AG', 'AD', 'PG', 'PD'].map(p => ({ pied: p, el: el('div', { class: 'pin nom' }, el('span', { class: 'plaque', style: 'font-size:14px;padding:4px 7px 3px' }, p)) }));

async function voirAllures(vue, corps) {
  const l = alluresDe(niveau('allures')), fiche = el('div', {class:'fiche'}),
    pu = el('div', {class:'puces'}), pas = el('div', {class:'foulees'});
  let v = .4;
  const pause = el('button', {class:'commande', onclick(){
    st.pauseAllure(!st.etatAllure.pause); actualiser();
  }}, 'Pause');
  const suivant = el('button', {class:'commande', onclick(){
    st.tempsAllure(st.etatAllure.temps+1); actualiser();
  }}, 'Temps suivant');
  function actualiser(){
    pause.textContent = st.etatAllure.pause ? 'Reprendre' : 'Pause';
    $$('.appui',pas).forEach((b,i)=>b.setAttribute('aria-pressed',i===st.etatAllure.temps));
  }
  function jouer(x){
    fiche.replaceChildren(el('h2',{},maj1(x.nom)),el('p',{},x.def));
    pas.replaceChildren(...x.temps.map((t,i)=>el('button',{class:'appui',onclick(){
      st.tempsAllure(i); actualiser();
    }},el('b',{},i+1),t.map(p=>PIEDS[p]).join(' et '))));
    pu.replaceChildren(...l.map(q=>el('button',{class:'puce','aria-pressed':q===x,onclick:()=>jouer(q)},maj1(q.nom))));
    st.allure(x,v); actualiser();
  }
  if (!await montrer(vue, 'allures')) return;
  st.battre.length = 0;
  st.battre.push(clop,actualiser);
  st.epingler(etiqPieds());
  const son = el('button', {'aria-pressed':!!audio, onclick(){
    if (audio) {audio.close();audio=null;} else try{audio=new AudioContext();}catch{}
    this.setAttribute('aria-pressed',!!audio);
  }}, 'Son des pas');
  corps.append(fiche,el('div',{class:'etapes'},pause,suivant,son),pas,pu);
  corps.append(el('div',{class:'vitesse'}, el('label',{}, 'Vitesse',
    el('input',{type:'range',id:'vitesse',min:12,max:100,value:v*100,oninput(e){
      v=+e.target.value/100; st.vitesseAllure(v);
    }}))));
  jouer(l[0]);
}
// ====================================================================== PARCOURS : fabrication des questions
const cles = (a, n = niveau(a)) => parts(a, n).map(p => p.id), P_ = (a, id) => AT[a].l.find(p => p.id === id);
const melangeur = (a, p, n) => { const chev = q => p.z ? q.z.some(z => p.z.includes(z)) : q.m.some(m => p.m.includes(m)) && !(p.f && q.f); let c = AT[a].l.filter(q => q !== p && q.nom !== p.nom && q.g <= Math.max(n, plancher(a)) && !chev(q)); if (c.length < 3) c = AT[a].l.filter(q => q !== p && q.nom !== p.nom && !chev(q)); const pr = melange(c.filter(q => q.v === p.v)); c = [...pr.slice(0, 3), ...melange(c.filter(q => !pr.includes(q)))]; return melange([p, ...c.slice(0, 3)]).map(q => q.id); };
const qTrouver = (a, id) => ({ k: 'trouver', a, p: id, id: a + ':' + id }), qNommer = (a, id, n) => ({ k: 'nommer', a, p: id, c: melangeur(a, P_(a, id), n), id: a + ':' + id });
const quatre = (l, x) => melange([x, ...melange(l.filter(y => y !== x)).slice(0, 3)]).map(y => y.id);
function qQcm(q) {
  const multi = Array.isArray(q[3]), total = (multi ? q[3].length : 1) + q[4].length;
  return { k: multi ? 'multi' : 'qcm', q: q.id, o: melange(Array.from({length:total}, (_, i) => i)), id:q.id };
}
const qRobe = (r, n) => ({ k: 'robe', r: r.id, c: quatre(ROBES.filter(x => x.g <= Math.max(n, 2)), r), id: 'robes:' + r.id }), qMarque = m => ({ k: 'marque', m: m.id, r: melange(['bai', 'alezan', 'noir'])[0], c: quatre(MARQUES, m), id: 'robes:' + m.id });
const qFigure = f => ({ k: 'figure', f: f.id, c: quatre(FIGURES, f), id: 'carriere:' + f.id }), qLettre = l => ({ k: 'lettre', l, id: 'carriere:' + l }), qAllure = (x, n) => ({ k: 'allure', al: x.id, c: quatre(ALLURES.filter(y => y.g <= Math.max(4, n)), x), id: 'allures:' + x.id }), qOrdre = x => ({ k: 'ordre', al: x.id, id: 'allures:' + x.id });
const proches = (a, id, n) => { const p = P_(a, id), l = AT[a].l.filter(q => q !== p), pr = melange(l.filter(q => a !== 'aplombs' || q.v === p.v)); return melange([p, ...pr.slice(0, 3)]).map(q => q.id); }, qAplomb = id => ({ k: 'aplomb', a: 'aplombs', p: id, c: proches('aplombs', id), id: 'aplombs:' + id }), qPiste = id => ({ k: 'piste', a: 'pistes', p: id, c: proches('pistes', id), id: 'pistes:' + id }), qRegler = id => ({ k: 'regler', a: 'pistes', p: id, id: 'pistes:' + id });
function serie(a, m) { const n = niveau(a);
  if (m === 'soin') return soins().filter(q=>P_('pansage',q.p).g<=n);
  if (a === 'robes') { const ids = idsAtelier('robes', n), pick = tirer(ids, 10); if (m === 'nommer') return pick.map(i => { const x = i.slice(6), r = ROBES.find(q => q.id === x); return r ? qRobe(r, n) : qMarque(MARQUES.find(q => q.id === x)); }); return Array.from({ length: 5 }, () => { const r = melange(robesDe(n).filter(x => !x.rose && x.mode !== 3 && x.mode !== 4))[0], f = n >= 3 ? melange(['', 'en-tete', 'liste'])[0] : '', s = [0, 1, 2, 3].map(() => n >= 3 && Math.random() < .35 ? 1 : 0); return { k: 'composer', id: 'robes:' + r.id, r: r.id, f, s }; }); }
  if (a === 'carriere') {
    if (m === 'placer') return [{ k: 'lettres', n: 8 }];
    if (m === 'trouver') return melange(Object.keys(LETTRES).filter(l => l !== 'A')).map(qLettre);
    const ids = figsDe(n).map(f => 'carriere:' + f.id);
    return tirer(ids, 7).map(id => qFigure(FIGURES.find(f => 'carriere:' + f.id === id)));
  }
  if (a === 'allures') { const l = alluresDe(n); return melange([...l, ...l, ...l]).slice(0, m === 'ordre' ? Math.min(5, l.length * 2) : 6).map(x => m === 'ordre' ? qOrdre(x) : qAllure(x, n)); }
  if (a === 'aplombs') return tirer(cles(a, n).map(i => a + ':' + i), 10).map(i => qAplomb(i.slice(8))); if (a === 'pistes') { const l = cles(a, n); return m === 'regler' ? melange(l).map(qRegler) : melange([...l, ...l]).slice(0, 5).map(qPiste); }
  if (a === 'equiper') { const e = equipDe(n); return [{ k: 'equiper', l: e.map(x => x.id), n: e.length }]; }
  const l = tirer(cles(a, n).map(i => a + ':' + i), 10).map(i => i.slice(a.length + 1)); if (m === 'placer') return [{ k: 'placer', a, n: 5 }, { k: 'placer', a, n: 5, bis: 1 }]; return melange(l).map(i => m === 'trouver' ? qTrouver(a, i) : qNommer(a, i, n)); }
// une notion devient une question ; b alterne « trouver » et « nommer »
function faire(i, n, b) { const a = i.slice(0, i.indexOf(':')), x = i.slice(i.indexOf(':') + 1);
  if (a === 'robes') { const r = ROBES.find(q => q.id === x); return r ? qRobe(r, n) : qMarque(MARQUES.find(q => q.id === x)); }
  if (a === 'carriere') return LETTRES[x] ? qLettre(x) : qFigure(FIGURES.find(f => f.id === x));
  if (a === 'allures') { const l = ALLURES.find(q => q.id === x); return b ? qOrdre(l) : qAllure(l, n); }
  if (a === 'aplombs') return qAplomb(x); if (a === 'pistes') return b ? qRegler(x) : qPiste(x); return a === 'equiper' ? null : b && !AT[a].seul ? qTrouver(a, x) : qNommer(a, x, n); }
// tire nb notions en variant les ateliers, puis complète s'il en manque
function piocher(pool, n, nb) { const l = tirer([...new Set(pool)], pool.length), out = [], reste = [], vus = {}; for (const i of l) { const a = i.slice(0, i.indexOf(':')); if ((vus[a] = (vus[a] || 0) + 1) > Math.ceil(nb / 3)) { reste.push(i); continue; } if (out.length < nb) { const q = faire(i, n, out.length % 2); if (q) out.push(q); } }
  for (const i of reste) if (out.length < nb) { const q = faire(i, n, out.length % 2); if (q) out.push(q); } return out.sort((p, q) => (p.a || p.k).localeCompare(q.a || q.k)); }
const vues3D = Object.keys(AT).filter(a => a !== 'equiper'), pile3D = n => vues3D.filter(a => !sansGL() || !ateliersGL.has(a)).flatMap(a => idsAtelier(a, n, true));
// Une courte mémoire par activité évite de retrouver les mêmes cartes
// en relançant une séance. Si le thème est petit, compléter avec de l’écrit.
function nouvelleSerie(cle, composer) {
  const historique = suivi().precedentes, vus = new Set(historique[cle] || []);
  const serie = composer(ids => ids.filter(id => !vus.has(id)));
  historique[cle] = serie.map(q => q.id);
  return serie;
}
const ecritsDuGalop = n => QCM.filter(q => q[0] === n).map(q => q.id);
const estMultiple = id => Array.isArray(QC[id][3]);
const ecrits = (ids, nb) => tirer(ids, nb).map(id => qQcm(QC[id]));
function theorie(n, nb) {
  return nouvelleSerie('theorie'+n, nouveaux => ecrits(nouveaux(ecritsDuGalop(n)), nb));
}
function choixMultiples(n) {
  return nouvelleSerie('multiple'+n, nouveaux => ecrits(nouveaux(ecritsDuGalop(n).filter(estMultiple)), 5));
}
function trois(n, nb) {
  return nouvelleSerie('trois'+n, nouveaux => {
    const pool = pile3D(n);
    const frais = nouveaux(pool);
    return piocher(frais.length >= nb ? frais : pool, n, nb);
  });
}
function combiner(n, cle, taille, limite3D, nbRappels=0) {
  return nouvelleSerie(cle+n, nouveaux => {
    const visuels = piocher(nouveaux(pile3D(n)), n, limite3D);
    const rappels = n < 2 || !nbRappels ? [] : piocher(nouveaux([
      ...pile3D(n-1), ...(n > 2 ? pile3D(n-2) : [])
    ]), n, nbRappels);
    const pool = nouveaux(ecritsDuGalop(n));
    const multiples = ecrits(pool.filter(estMultiple), taille === 20 ? 2 : taille === 10 ? 1 : 0);
    const libres = pool.filter(id => !multiples.some(q => q.id === id));
    const simples = ecrits(libres, taille - visuels.length - rappels.length - multiples.length);
    return [...melange([...simples, ...multiples, ...visuels]), ...rappels];
  });
}
const parcoursMixte = n => combiner(n, 'mixte', 10, 4, 1);
const examen = n => combiner(n, 'examen', 20, 8);
const quizExpress = n => combiner(n, 'express', 5, 2);
// Galop et thème d'une question
function origine(q) { if (QC[q.q]) return [QC[q.q][0], QC[q.q][1]]; if (q.k === 'lettre' || q.k === 'lettres') return [5, AT.carriere.t]; if (q.p) return [P_(q.a, q.p).g, AT[q.a].t]; const l = { robe: [ROBES, q.r, 'robes'], composer: [ROBES, q.r, 'robes'], marque: [MARQUES, q.m, 'robes'], figure: [FIGURES, q.f, 'carriere'], allure: [ALLURES, q.al, 'allures'], ordre: [ALLURES, q.al, 'allures'] }[q.k]; return l ? [l[0].find(x => x.id === l[1]).g, AT[l[2]].t] : null; }

// ====================================================================== PARCOURS : déroulement
let run = null; const total = r => r.qs.reduce((s, q) => s + (q.n || 1), 0);
function lancer(qs, titre, retour, cle, exam, options={}) { if (!qs?.length) return; const m = /^(mixte|examen|trois|theorie|multiple)(\d)/.exec(cle || ''); run = { qs, titre, retour, cle, exam: !!exam, niv: m ? +m[2] : 0, i: 0, res: [], err: [], ...options }; aller('parcours'); }

function progressionQuiz() {
  const t=total(run);
  return el('div',{class:'avancement',role:'progressbar','aria-label':'Réponses',
    'aria-valuemin':0,'aria-valuemax':t,'aria-valuenow':run.res.length},
    Array.from({length:t},(_,i)=>el('i',{class:run.res[i]===1?'bon':run.res[i]===0?'erreur':i===run.res.length?'ici':''})));
}
let touches = null; addEventListener('keydown', e => { if (!touches || e.repeat || e.target.matches('input,select') || $('.panneau[inert]')) return; if (e.key === 'Enter' && $('.suite .btn') && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); $('.suite .btn').click(); } else if (/^[1-9]$/.test(e.key)) $$('.choix button')[e.key - 1]?.click(); });
function parcours() { if (!run) return aller('accueil', true); if (run.i >= run.qs.length) return bilan(); const q = run.qs[run.i], txt = ['qcm', 'multi'].includes(q.k), m = page('app' + (txt ? ' texte' : '')), vue = el('div', { class: 'vue' }), pan = el('div', { class: 'panneau' }); touches = true;
  m.append(el('div', { class: 'barre' }, el('button', { class: 'ico', 'aria-label': 'Quitter la séance', onclick: () => { const r = run.retour; run = null; aller(r === 'equiper' ? 'ateliers' : r); }, html: ico('fermer') }), progressionQuiz(), el('span', { style: 'font-weight:700;min-width:44px;text-align:right' }, compte())), vue, pan);
  const o = origine(q); if (o) pan.append(el('p', { class: 'niveau' }, el('b', {}, run.niv && o[0] < run.niv ? `Rappel du Galop ${o[0]}` : `Galop ${o[0]}`), ` · ${o[1]}`)); // Les consignes restent visibles pendant le chargement, mais une question
  // visuelle ne peut pas être validée avant l'apparition de son modèle.
  if (!txt) pan.inert = true;
  jeu[q.k](q, vue, pan).then(() => {
    if (!txt && pan.isConnected && !$('.attente', vue)) pan.inert = false;
  });
}
const compte = () => `${Math.min(run.res.length + 1, total(run))}/${total(run)}`, actualiserQuiz = () => { const h = $('.avancement'); if (h) { h.nextSibling.textContent = compte(); h.replaceWith(progressionQuiz()); } };
// une réponse : ok, explication, suite
function repondre(q, ok, titre, texte, pan, auto) {
  if (!pan.isConnected || run?.qs[run.i] !== q || $('.suite', pan)) return;
  run.res.push(ok ? 1 : 0); if (q.id) noter(q.id, ok); if (!ok) run.err.push({ q, titre: enonce(q), rep: solution(q) }); actualiserQuiz(); surTape = null; suite(ok, titre, texte, pan, auto); }

function suite(ok, titre, texte, pan) {
  const r=run, i=r.i;
  const b=el('button',{class:'btn', onclick(){
    if (run!==r || i!==r.i || !pan.isConnected) return;
    r.i++; parcours();
  }}, i+1===r.qs.length?'Voir mon résultat':'Continuer');
  const carte=el('div',{class:'suite '+(ok?'ok':'ko'),role:'status'},
    el('b',{},titre||(ok?'Réponse correcte':'À retenir')),texte&&el('p',{},texte),b);
  pan.append(carte);
  carte.scrollIntoView({block:'nearest'});
  memoriserLecon(r);
}
const enonce = q => ({ soin:()=>q.titre, trouver: () => 'Trouver ' + P_(q.a, q.p).nom, nommer: () => 'Nommer ' + P_(q.a, q.p).nom, qcm: () => QC[q.q][2], multi: () => QC[q.q][2], aplomb: () => 'Reconnaître un défaut d\'aplomb', piste: () => 'Reconnaître un mouvement', regler: () => 'Régler ' + P_(q.a, q.p).nom, robe: () => 'Reconnaître une robe', marque: () => 'Nommer une marque blanche', composer: () => 'Composer une robe', figure: () => 'Reconnaître une figure', lettre: () => 'Placer la lettre ' + q.l, allure: () => 'Reconnaître une allure', ordre: () => 'Le poser des pieds : ' + ALLURES.find(x => x.id === q.al).nom, placer: () => 'Placer ' + (q.e ? P_(q.a, q.e).nom : 'les plaques'), equiper: () => 'Équiper le cheval' })[q.k]?.() || '';
const nomDef = q => { const p = P_(q.a, q.p); return maj1(p.nom) + '. ' + p.def; };
const solution = q => ({ soin:()=>q.reponse, aplomb: () => nomDef(q), piste: () => nomDef(q), regler: () => P_(q.a, q.p).def, trouver: () => P_(q.a, q.p).def, nommer: () => P_(q.a, q.p).def, qcm: () => QC[q.q][3], multi: () => QC[q.q][3].join('. ') + '.', robe: () => { const r = ROBES.find(x => x.id === q.r); return maj1(r.nom) + '. ' + r.def; }, marque: () => { const r = MARQUES.find(x => x.id === q.m); return maj1(r.nom) + '. ' + r.def; }, figure: () => { const r = FIGURES.find(x => x.id === q.f); return maj1(r.nom) + '. ' + r.def; }, lettre: () => 'Dans l\'ordre à main droite : A, K, E, H, C, M, B, F.', allure: () => ALLURES.find(x => x.id === q.al).def, ordre: () => ALLURES.find(x => x.id === q.al).temps.map((t, i) => `${i + 1}. ${t.map(p => PIEDS[p]).join(' et ')}`).join(', '), composer: () => ROBES.find(x => x.id === q.r).def, placer: () => q.e ? P_(q.a, q.e).def : '', equiper: () => q.t || '' })[q.k]?.() || '';
// quatre plaques à choisir
function choix(q, pan, opts, bon, fini) { const box = el('div', { class: 'choix' }, opts.map(o => el('button', { class: 'plaque', 'data-o': o.id, onclick() { $$('button', box).forEach(b => { b.disabled = true; if (b.dataset.o === bon) b.classList.add('juste'); }); const ok = o.id === bon; if (!ok) this.classList.add('faux'); fini(ok, o); } }, maj1(o.nom)))); pan.append(box); return box; }
const titreQ = (t, s) => el('div', { class: 'enonce' }, el('h2', {}, t), s && el('small', {}, s));

const QUOI = { mors: 'le mors en jaune', squelette: 'l\'os en jaune', muscles: 'le muscle en jaune', protections: 'cette protection', enrenements: 'le matériel en jaune', obstacles: 'cet obstacle' };
// six obstacles dans le champ, dont le bon
const champ = p => { const l = melange(OBSTACLES.filter(o => o !== p && o.v === p.v)).slice(0, 5); st.disposer(melange([p, ...l]).map(o => o.id)); st.voir('champ', 0); };
const jeu = {
  soin,
  async trouver(q, vue, pan) { const p = P_(q.a, q.p); pan.append(titreQ('Touche ' + p.nom, q.a === 'squelette' ? 'Tu peux tourner le squelette et zoomer.' : 'Tourne le modèle si besoin.')); if (!await montrer(vue, AT[q.a].s, { vue: false })) return; preparer(q.a, p, 0); if (q.a === 'obstacles') champ(p);
    surTape = (x, y) => { const h = st.toucher(x, y), ok = juste(p, h, x, y); if (!ok && (!h || (h.hors && q.a !== 'cheval'))) return; const o = ok ? null : nommer(q.a, h, niveau(q.a)); st.allumer(p); if (!ok) { if (o) st.allumer(o, 'hb'); if (q.a === 'cheval' || q.a === 'squelette') st.voir(vueDe(q.a, p)); } st.epingler([{ part: p, libre: 1, el: el('div', { class: 'pin nom juste' }, el('span', { class: 'plaque' }, maj1(p.nom))) }, ...(o && o.z !== p.z ? [{ part: o, libre: 1, el: el('div', { class: 'pin nom faux' }, el('span', { class: 'plaque' }, maj1(o.nom))) }] : [])]); repondre(q, ok, ok ? null : o ? `Là, c'est ${o.nom}` : null, `${maj1(p.nom)} : ${p.def[0].toLowerCase() + p.def.slice(1)}`, pan, ok ? 3000 : 0); }; },
  async nommer(q, vue, pan) { const p = P_(q.a, q.p); pan.append(titreQ(`Comment s'appelle ${QUOI[q.a] || 'la partie en jaune'} ?`)); const reponses = choix(q, pan, q.c.map(i => P_(q.a, i)), q.p, ok => { st?.epingler([{ part: p, libre: 1, el: el('div', { class: 'pin nom juste' }, el('span', { class: 'plaque' }, maj1(p.nom))) }]); repondre(q, ok, ok ? null : `C'est ${p.nom}`, p.def, pan, ok ? 2600 : 0); }); const boutons = $$('button', reponses);
    boutons.forEach(b => b.disabled = true);
    if (!await montrer(vue, AT[q.a].s, { vue: false })) return;
    preparer(q.a, p, 0);
    if (!['protections', 'obstacles'].includes(q.a)) st.allumer(p);
    requestAnimationFrame(() => { if (pan.isConnected) boutons.forEach(b => b.disabled = false); }); },
  async qcm(q, vue, pan) { const x = QC[q.q], r = [x[3], ...x[4]]; const box = el('div', { class: 'choix long' }, q.o.map(i => el('button', { class: 'rep', onclick() { $$('button', box).forEach((b, k) => { b.disabled = true; if (q.o[k] === 0) b.classList.add('juste'); }); if (i) this.classList.add('faux'); repondre(q, !i, null, x[5], pan); } }, maj1(r[i])))); pan.append(titreQ(x[2], 'Choisis une seule réponse.'), box);  },
  async multi(q, vue, pan) {
    const [, , question, bonnes, fausses, explication] = QC[q.q];
    const choix = [...bonnes, ...fausses], cible = bonnes.length, coches = new Set();
    const titre = titreQ(question, `Coche les ${cible} bonnes réponses parmi ${choix.length}.`);
    const compteur = el('span', {class:'compteur', role:'status'});
    const valider = el('button', {class:'btn', disabled:true, onclick() {
      if (coches.size !== cible) return;
      const oublis = bonnes.filter((_,i) => !coches.has(i));
      boutons.forEach((b,k) => {
        const i = q.o[k], juste = i < cible;
        b.disabled = true;
        b.removeAttribute('aria-disabled');
        if (juste) b.classList.add('juste');
        else if (coches.has(i)) b.classList.add('faux');
        const mention = juste ? (coches.has(i) ? 'Bonne réponse' : 'Réponse oubliée') : coches.has(i) ? 'Réponse incorrecte' : '';
        if (mention) b.append(el('small',{},mention));
      });
      barre.remove();
      repondre(q, !oublis.length, null, explication, pan);
    }}, 'Valider');
    const barre = el('div', {class:'validation'}, compteur, valider);
    function actualiser() {
      const plein = coches.size === cible;
      valider.disabled = !plein;
      compteur.textContent = `${coches.size} / ${cible} · ${plein ? 'Prêt à valider' : 'Sélection en cours'}`;
      boutons.forEach((b,k) => {
        const pris = coches.has(q.o[k]);
        b.setAttribute('aria-pressed', pris);
        b.setAttribute('aria-disabled', plein && !pris);
      });
    }
    const boutons = q.o.map(i => el('button', {class:'rep', onclick() {
      if (coches.has(i)) coches.delete(i);
      else if (coches.size < cible) coches.add(i);
      else {
        compteur.textContent = `${cible} / ${cible} · Décoche un choix pour le remplacer.`;
        return;
      }
      actualiser();
    }}, el('span', {}, choix[i])));
    actualiser();
    pan.append(titre, el('div', {class:'choix long multiple'}, boutons), barre);
  },
  async aplomb(q, vue, pan) { const p = P_(q.a, q.p); pan.append(titreQ('Quel est ce défaut d\'aplomb ?', VUE_AP[p.v] + '.')); choix(q, pan, q.c.map(i => P_(q.a, i)), q.p, ok => repondre(q, ok, ok ? null : `C’est ${p.nom}`, p.def, pan, ok ? 3000 : 0)); if (await montrer(vue, 'aplombs', { vue: p.v })) { st.robe('alezan'); st.aplomb(p.d); st.plomb(p.v); st.voir(p.v, 0); } },
  async piste(q, vue, pan) { const p = P_(q.a, q.p); pan.append(titreQ('Quel est ce mouvement ?', 'Traces jaunes : antérieurs. Bleues : postérieurs.')); choix(q, pan, q.c.map(i => P_(q.a, i)), q.p, ok => repondre(q, ok, ok ? null : `C'est ${p.nom}`, p.def, pan, ok ? 4200 : 0)); if (await montrer(vue, 'pistes')) { vue.append(vuesPiste()); st.marcheDeCote(p); } },
  // on règle soi-même l'orientation et l'incurvation, puis on compare
  async regler(q, vue, pan) { const p = P_(q.a, q.p), but = { 'epaule-dedans': [[9, 25], [.24, .55]], cession: [[-6, 6], [-.09, .09]], droit: [[-4, 4], [-.07, .07]] }[p.id], v = { y: melange([-22, -16])[0], k: -.34 }; const maj = () => st?.marcheDeCote({ id: 'libre', k: v.k, n: p.id === 'cession' && Math.abs(v.k) < .1 ? .30 : v.k * 1.05, y: v.y, r: p.r });
    const cur = (t, a, b, min, max, k, f) => el('label', { class: 'reglage' }, el('b', {}, t), el('span', {}, a), el('input', { type: 'range', min, max, value: v[k] * f, 'aria-label': t, oninput(e) { v[k] = e.target.value / f; maj(); } }), el('span', {}, b)); const box = el('div', { class: 'reglages' }, cur('Épaules', 'vers le mur', 'en dedans', -30, 30, 'y', 1), cur('Incurvation', 'à droite', 'à gauche', -55, 55, 'k', 100)), dans = (x, [a, b]) => x >= a && x <= b;
    const val = el('button', { class: 'btn', onclick() { const a = dans(v.y, but[0]), b = dans(v.k, but[1]); box.remove(); val.remove(); st.marcheDeCote(p); repondre(q, a && b, null, (a && b ? '' : !a && !b ? 'Ni l\'orientation ni l\'incurvation. ' : a ? 'L\'orientation est bonne, pas l\'incurvation. ' : 'L\'incurvation est bonne, pas l\'orientation. ') + p.def, pan); } }, 'Valider');
    pan.append(titreQ({ 'epaule-dedans': 'Place-le en épaule en dedans', cession: 'Place-le pour une cession à la jambe gauche', droit: 'Redresse-le' }[p.id], 'Le mur est à sa droite.'), box, val); if (await montrer(vue, 'pistes', { vue: 'dessus' })) { vue.append(vuesPiste()); maj(); } },
  async robe(q, vue, pan) { const r = ROBES.find(x => x.id === q.r); pan.append(titreQ('Quelle est sa robe ?')); choix(q, pan, q.c.map(i => ROBES.find(x => x.id === i)), q.r, ok => repondre(q, ok, ok ? null : `Il est ${r.nom}`, r.def, pan, ok ? 2600 : 0)); if (await montrer(vue, 'cheval')) st.robe(q.r); },
  async marque(q, vue, pan) { const m = MARQUES.find(x => x.id === q.m); pan.append(titreQ(q.m === 'balzane' ? 'Comment s\'appelle cette marque blanche sur le membre ?' : q.m === 'ladre' ? 'Comment s\'appelle cette zone rose ?' : 'Comment s\'appelle cette marque blanche ?')); choix(q, pan, q.c.map(i => MARQUES.find(x => x.id === i)), q.m, ok => repondre(q, ok, ok ? null : `C’est ${m.nom}`, m.def, pan, ok ? 2600 : 0)); if (await montrer(vue, 'cheval', { vue: q.m === 'balzane' ? 'ant' : 'tete' })) { st.robe(q.r, m.face, m.sock); if (q.m !== 'balzane') st.voir('face', 0); } },
  async composer(q, vue, pan) { const r = ROBES.find(x => x.id === q.r), SN = ['antérieure gauche', 'antérieure droite', 'postérieure gauche', 'postérieure droite']; const bz = q.s.map((v, i) => v && SN[i]).filter(Boolean), txt = maj1(r.nom) + (q.f ? `, ${q.f === 'liste' ? 'une liste' : 'une marque en tête'}` : '') + (bz.length === 4 ? ', quatre balzanes' : bz.length ? `, ${bz.length > 1 ? 'balzanes' : 'balzane'} ${bz.join(' et ')}` : ''); const n = niveau('robes'); let c = { r: null, f: '', s: [0, 0, 0, 0] };
    pan.append(titreQ(txt, 'Compose ce cheval, puis valide.')); const lr = el('div', { class: 'puces' }), lm = el('div', { class: 'puces' }), va = el('button', { class: 'btn', onclick() { const ok = c.r === q.r && c.f === q.f && c.s.every((v, i) => v === q.s[i]); [lr, lm, va].forEach(x => x.remove()); appliquer(q); repondre(q, ok, null, ok ? r.def : `Voici le bon cheval : ${txt.toLowerCase()}.`, pan); } }, 'Valider');
    const appliquer = x => { const f = MARQUES.find(m => m.id === x.f); st?.robe(x.r || 'cafe-au-lait', f?.face, x.s.map(v => v * .30)); }; const p = () => { lr.replaceChildren(...robesDe(n).map(x => el('button', { class: 'puce', 'aria-pressed': c.r === x.id, onclick() { c.r = x.id; p(); } }, maj1(x.nom)))); lm.replaceChildren(...(n < 3 ? [] : [...[['en-tete', 'En-tête'], ['liste', 'Liste']].map(([i, t]) => el('button', { class: 'puce', 'aria-pressed': c.f === i, onclick() { c.f = c.f === i ? '' : i; p(); } }, t)), ...['AG', 'AD', 'PG', 'PD'].map((t, i) => el('button', { class: 'puce', 'aria-pressed': !!c.s[i], title: 'Balzane ' + SN[i], onclick() { c.s[i] ^= 1; p(); } }, 'Balzane ' + t))])); va.disabled = !c.r; va.style.opacity = c.r ? 1 : .5; appliquer(c); }; pan.append(lr, lm, va); p(); if (await montrer(vue, 'cheval', { vue: 'hero' })) { vue.append(el('div', { class: 'outils' }, [['hero', 'Entier'], ['tete', 'Tête'], ['membres', 'Membres']].map(([v, t]) => el('button', { onclick: () => st.voir(v) }, t)))); appliquer(c); } },
  async lettre(q, vue, pan) {
    // Une reprise après « Placer » peut demander A, normalement donné comme repère.
    const entree = q.l === 'A';
    pan.append(titreQ('Touche la place de la lettre ' + q.l,
      entree ? 'L’entrée est en bas de la carrière.' : 'A est du côté de l’entrée.'));
    if (!await montrer(vue, 'carriere')) return;
    const masque = {};
    for (const l in LETTRES) if (entree || l !== 'A') masque[l] = false;
    st.lettres(masque);
    surTape = (x, y) => {
      const h = st.toucher(x, y);
      if (!h?.lettre || (!entree && h.lettre === 'A')) return;
      const ok = h.lettre === q.l;
      st.lettres({ [q.l]: '#ffd02e', ...(ok ? {} : { [h.lettre]: '#ff8d84' }) });
      repondre(q, ok, ok ? null : "Ici, c'est " + h.lettre, solution(q), pan, ok ? 2000 : 0);
    };
  },
  async figure(q, vue, pan) { const f = FIGURES.find(x => x.id === q.f); pan.append(titreQ('Quelle figure trace ce cavalier ?')); choix(q, pan, q.c.map(i => FIGURES.find(x => x.id === i)), q.f, ok => repondre(q, ok, ok ? null : `C'est ${f.nom}`, f.def, pan, ok ? 2600 : 0)); if (await montrer(vue, 'carriere')) { st.lettres(); st.figure(f); } },
  async allure(q, vue, pan) { const a = ALLURES.find(x => x.id === q.al); pan.append(titreQ('Quelle est cette allure ?', 'Regarde dans quel ordre les pieds se posent.')); choix(q, pan, q.c.map(i => ALLURES.find(x => x.id === i)), q.al, ok => repondre(q, ok, ok ? null : `C'est ${a.nom}`, a.def, pan, ok ? 3200 : 0)); if (await montrer(vue, 'allures')) { st.battre.length = 0; st.epingler(etiqPieds()); st.allure(a, .42); } },
  async ordre(q, vue, pan) { const a = ALLURES.find(x => x.id === q.al), dep = a.dep; let temps = a.temps, i = 0, reste = null; const suiv = el('p', {}, dep ? `Premier temps : ${PIEDS[dep]}. Touche ensuite les pieds dans l'ordre.` : 'Touche les pieds, temps par temps. Si deux pieds se posent ensemble, commence par la paire de ton choix.'); pan.append(titreQ(maj1(a.nom), `${temps.length} temps`), suiv); if (!await montrer(vue, 'allures')) return; st.epingler(etiqPieds()); const colore = (p, c) => { const m = st.past[p].material; m.color.set(c); m.opacity = 1; st.maj(); };
    const poses = [], num = p => { const e = st.pins().find(x => x.pied === p); $('.plaque', e.el).textContent = `${p} ${i + 1}`; e.el.classList.add('juste'); }; if (dep) { colore(dep, '#ffd02e'); num(dep); poses.push(dep); i = 1; reste = [...temps[1]]; }
    // Ne jamais lancer l'animation ou créditer un autre parcours après « Quitter ».
    const apresPose = (ms, suitePose) => {
      surTape = null;
      setTimeout(() => {
        if (pan.isConnected && run?.qs[run.i] === q) suitePose();
      }, ms);
    };
    surTape = (x, y) => { const h = st.toucher(x, y); if (!h?.pied || poses.includes(h.pied)) return; if (!reste) { if (temps[1].includes(h.pied)) temps = [temps[1], temps[0]]; reste = [...temps[0]]; } if (reste.includes(h.pied)) { colore(h.pied, '#ffd02e'); num(h.pied); poses.push(h.pied); reste = reste.filter(p => p !== h.pied); if (!reste.length) { i++; if (i >= temps.length) { apresPose(350, () => { st.allure(a, .42); repondre(q, true, null, a.def, pan, 4200); }); return; } reste = [...temps[i]]; } } else { colore(h.pied, '#f0574c'); apresPose(500, () => { st.eteindre(); st.allure(a, .32); repondre(q, false, `${h.pied[0] === 'A' ? 'L\'' : 'Le '}${PIEDS[h.pied]} ne vient pas là`, solution(q) + '.', pan); }); } }; },
  async placer(q, vue, pan) { const a = q.a, os = a === 'squelette';
    pan.append(titreQ('Replace les plaques', os ? 'Choisis un os, puis touche son numéro. Retouche-le pour corriger.' : 'Choisis une plaque, puis touche son numéro. Tu peux aussi la faire glisser.'));
    const pl = el('div', { class: os ? 'plateau planche-os' : 'plateau' });
    // Mesurer avec le plateau à sa taille finale avant de répartir les repères.
    if (os) {
      pan.classList.add('quiz-os');
      pl.append(...Array.from({ length: 6 }, () => el('span')));
      pan.append(pl);
    }
    if (!await montrer(vue, AT[a].s, { vue: false })) return;
    const n = niveau(a), l = parts(a, n).filter(p => !['anterieur', 'posterieur', 'fer', 'clous', 'gouttiere', ...DETAIL_BRIDE].includes(p.id));
    const vs = a === 'cheval' ? (n < 2 ? ['ensemble', 'ensemble', 'tete'] : n < 3 ? ['ensemble', 'tete', 'membres'] : ['ensemble', 'tete', 'ant', 'post', 'membres']) : a === 'pied' ? ['dessous'] : a === 'selle' && n >= 3 ? ['eclate', 'ensemble'] : a === 'squelette' ? ['ensemble', 'ant', 'post', 'pied'] : a === 'bride' ? ['bouche'] : ['ensemble']; let v = q.bis && vs.length > 1 ? melange(vs.slice(1))[0] : vs[0];
    if (a === 'selle') st.eclater(v === 'eclate' ? 1 : 0);
    if (a === 'obstacles') champ(l[Math.floor(Math.random() * l.length)]);
    else st.voir(v, 0);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (!vue.isConnected || run?.qs[run.i] !== q) return;
    const bons = tirer(l.map(p => a + ':' + p.id), l.length).map(i => P_(a, i.slice(a.length + 1)));
    function repartir() {
      const [W, H] = st.taille, rect = st.cv.getBoundingClientRect(), candidats = [], sel = [];
      for (const p of bons) {
        if (a === 'obstacles' && !st.M[p.id][0].visible) continue;
        if (a === 'cheval' && v !== 'ensemble' && ['tete', 'encolure'].includes(p.id)) continue;
        const e = st.ecran(p);
        if (!e || e.f < .12 || e.x < 23 || e.y < 23 || e.x > W - 23 || e.y > H - 23) continue;
        // Si un autre os cache ce point, le numéro serait trompeur.
        if (os && st.toucher(rect.left + e.x, rect.top + e.y, true)?.piece !== p.id) continue;
        candidats.push({ p, x: e.x, y: e.y });
      }
      for (const min of os ? [64, 51, 42] : [58, 44, 34]) for (const c of candidats) {
        if (sel.length >= q.n) break;
        if (sel.every(s => Math.hypot(s.x - c.x, s.y - c.y) > min &&
          !(s.p.z && c.p.z && s.p.z.some(z => c.p.z.includes(z))))) sel.push(c);
      }
      return sel.sort((s, t) => s.x - t.x);
    }
    let sel = repartir();
    if (os && sel.length < q.n && v !== 'ensemble') {
      v = 'ensemble'; st.voir(v, 0); st.cam.updateMatrixWorld();
      sel = repartir();
    }
    // Aucune bonne réponse fictive si l'écran ne peut contenir cinq repères.
    if (!sel.length) {
      pl.replaceChildren(bouton('Réessayer', parcours));
      pan.append(pl); return;
    }
    if (q.n !== sel.length) { q.n = sel.length; actualiserQuiz(); }
    let act = null;
    const mis = {}, pins = sel.map((s, i) => {
      const r = el('button', { class: 'rond', 'aria-label': 'Repère ' + (i + 1), onclick: () => viser(i) }, el('i', {}, i + 1));
      return { part: s.p, el: el('div', { class: 'pin' }, r), r };
    });
    st.epingler(pins);
    if (os) {
      vue.classList.add('reperes-os');
      const reset = el('button', { class: 'recentrer', hidden: true, onclick() {
        st.voir(v, 0); reset.hidden = true;
      } }, 'Recentrer');
      vue.append(reset);
      const montrerReset = () => { reset.hidden = false; };
      // La vue est détruite à chaque changement de question.
      vue.addEventListener('pointermove', e => { if (e.buttons && e.target === st.cv) montrerReset(); });
      vue.addEventListener('wheel', montrerReset, { passive: true });
    }
    const val = el('button', { class: 'btn', hidden: !os, onclick: verifier }, 'Vérifier');
    const plaques = melange(sel).map(s => {
      const b = el('button', { class: 'plaque', 'aria-pressed': 'false', 'data-p': s.p.id }, maj1(s.p.nom));
      glisser(b, s.p.id); return b;
    });
    pl.replaceChildren(...plaques, val); pan.append(pl);
    function dessine() {
      pins.forEach((k, i) => {
        const id = mis[i];
        if (os) {
          // Un chiffre reste lisible là où deux noms longs se chevaucheraient.
          k.el.classList.toggle('attribue', !!id);
          k.r.setAttribute('aria-label', 'Repère ' + (i + 1) + (id ? ', ' + P_(a, id).nom : ''));
        } else {
          k.el.replaceChildren(id ? el('button', { class: 'plaque', onclick: () => { delete mis[i]; dessine(); } }, maj1(P_(a, id).nom)) : k.r);
        }
        k.el.classList.toggle('vise', !!act && !id);
      });
      plaques.forEach(b => {
        const place = Object.keys(mis).find(i => mis[i] === b.dataset.p);
        if (os) {
          if (place != null) b.dataset.numero = +place + 1;
          else delete b.dataset.numero;
          b.setAttribute('aria-label', b.textContent + (place != null ? ', repère ' + (+place + 1) + ', retirer' : ''));
        } else b.style.visibility = place != null ? 'hidden' : '';
        b.setAttribute('aria-pressed', b.dataset.p === act);
      });
      val.disabled = Object.keys(mis).length < sel.length;
      val.hidden = !os && val.disabled;
      st.maj();
    }
    function viser(i) {
      if (act) { mis[i] = act; act = null; }
      else if (os) delete mis[i];
      dessine();
    }
    function glisser(b, id) {
      let g = null, x0, y0;
      function choisirPlaque() {
        const place = Object.keys(mis).find(i => mis[i] === id);
        if (place != null) { delete mis[place]; act = null; }
        else act = act === id ? null : id;
        dessine();
      }
      b.onpointerdown = e => {
        if (!e.isPrimary || e.button !== 0) return;
        x0 = e.clientX; y0 = e.clientY;
        b.setPointerCapture(e.pointerId);
        choisirPlaque();
      };
      b.onpointermove = e => {
        if (!b.hasPointerCapture(e.pointerId)) return;
        if (!g && Math.hypot(e.clientX - x0, e.clientY - y0) > 8) {
          g = b.cloneNode(true); g.classList.add('fantome'); g.removeAttribute('aria-pressed');
          document.body.append(g); act = id; dessine();
        }
        if (g) { g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; }
      };
      b.onpointercancel = () => { g?.remove(); g = null; act = null; dessine(); };
      b.onpointerup = e => {
        if (!g || !e.isPrimary) return;
        g.remove(); g = null;
        const r = st.cv.getBoundingClientRect();
        let bi = -1, bd = 44;
        pins.forEach((k, i) => {
          const d = Math.hypot(k.x - (e.clientX - r.left), k.y - (e.clientY - r.top));
          if (d < bd && !mis[i]) { bd = d; bi = i; }
        });
        if (bi >= 0) { act = id; viser(bi); }
        else { act = null; dessine(); }
      };
      b.onclick = e => { if (!e.detail) choisirPlaque(); };
    }
    function verifier() {
      let f = 0;
      pins.forEach((k, i) => {
        const p = sel[i].p, ok = mis[i] === p.id;
        if (!ok) { f++; run.err.push({ q: qTrouver(a, p.id), titre: enonce({ ...q, e: p.id }), rep: p.def }); }
        run.res.push(ok ? 1 : 0);
        noter(a + ':' + p.id, ok);
        if (os) {
          k.r.disabled = true;
          k.r.setAttribute('aria-label', 'Repère ' + (i + 1) + ', ' + p.nom);
          k.el.classList.remove('attribue');
        } else k.el.replaceChildren(el('span', { class: 'plaque' }, maj1(p.nom)));
        k.el.classList.add(ok ? 'juste' : 'faux');
      });
      pl.remove(); actualiserQuiz(); st.maj();
      if (os) {
        st.voir(v, 0);
        pan.replaceChildren(el('ol', { class: 'solution-os' }, sel.map(({ p }, i) =>
          el('li', { class: mis[i] === p.id ? 'juste' : 'faux' }, maj1(p.nom)))));
      }
      suite(!f, f ? (f > 1 ? f + ' erreurs' : 'À revoir') : 'Repères bien placés',
        f ? os ? 'Les bonnes réponses sont indiquées. En rouge, les os à revoir.' : 'En rouge, les plaques que tu avais mal placées. Elles sont maintenant à leur place.' : 'Toutes les plaques sont au bon endroit.', pan);
    }
    dessine();
  },
  async lettres(q, vue, pan) { pan.append(titreQ('Replace les huit lettres', 'Choisis une lettre, puis touche son panneau. L\'entrée est en bas.')); if (!await montrer(vue, 'carriere')) return; const vide = {}; for (const l in LETTRES) vide[l] = false; st.lettres(vide); let act = null; const mis = {}, pl = el('div', { class: 'plateau' }), val = el('button', { class: 'btn', hidden: true, onclick() { let f = 0; const c = {}; for (const l in LETTRES) { const ok = mis[l] === l; if (!ok) { f++; run.err.push({ q: qLettre(l), titre: 'Placer la lettre ' + l, rep: solution({ k: 'lettre' }) }); } c[l] = ok ? '#ffd02e' : '#ff8d84'; run.res.push(ok ? 1 : 0); noter('carriere:' + l, ok); } st.epingler([]); st.lettres(c); pl.remove(); actualiserQuiz(); surTape = null; suite(!f, f ? (f > 1 ? `${f} erreurs` : 'À revoir') : 'Ordre correct', 'Dans l\'ordre à main droite : A, K, E, H, C, M, B, F.', pan); } }, 'Vérifier');
    const bs = melange(Object.keys(LETTRES)).map(l => el('button', { class: 'plaque', style: 'min-width:48px', 'aria-pressed': false, 'data-l': l, onclick() { act = act === l ? null : l; d(); } }, l)); const d = () => { bs.forEach(b => { b.style.visibility = Object.values(mis).includes(b.dataset.l) ? 'hidden' : ''; b.setAttribute('aria-pressed', b.dataset.l === act); }); st.epingler(Object.keys(mis).map(k => ({ lettre: k, el: el('div', { class: 'pin' }, el('button', { class: 'plaque', style: 'min-width:38px;font-size:19px', onclick() { delete mis[k]; d(); } }, mis[k])) }))); val.hidden = Object.keys(mis).length < 8; }; pl.append(...bs, val); pan.append(pl); surTape = (x, y) => { const h = st.toucher(x, y); if (h?.lettre && act) { mis[h.lettre] = act; act = null; d(); } }; },
  async equiper(q, vue, pan) { const l = q.l.map(i => EQUIPER.find(e => e.id === i)), mis = new Set(), rates = new Set(); let act = null; const info = el('p', { 'aria-live': 'polite' }, 'Choisis un équipement, puis touche l\'endroit où il va. L\'ordre compte.'), pl = el('div', { class: 'plateau' }); pan.append(titreQ('Équipe le cheval'), info, pl); if (!await montrer(vue, 'equiper')) return; vue.append(el('div', { class: 'outils' }, [['ensemble', 'Entier'], ['tete', 'Tête'], ['membres', 'Membres']].map(([v, t]) => el('button', { onclick: () => st.voir(v) }, t)))); const bs = melange(l).map(e => el('button', { class: 'plaque', 'aria-pressed': false, 'data-e': e.id, onclick() { act = act === e.id ? null : e.id; d(); } }, maj1(e.nom))), d = () => bs.forEach(b => { b.style.visibility = mis.has(b.dataset.e) ? 'hidden' : ''; b.setAttribute('aria-pressed', b.dataset.e === act); }); pl.append(...bs);
    const grp = { licol: 'licol', filet: 'filet', selle: ['panneau', 'faux-quartier', 'taquet', 'sanglons', 'quartier', 'couteau', 'petit-quartier', 'siege', 'etriviere', 'etrier', 'plancher'] }, vis = (n, b) => { const g = grp[n]; if (typeof g === 'string') st.gr[g].children.forEach(m => m.visible = b); else (g || [n]).forEach(x => (st.M[x] || []).forEach(m => m.visible = b)); }, rate = (e, t) => { if (!rates.has(e.id)) rates.add(e.id); info.replaceChildren(el('b', { style: 'color:var(--rouge)' }, 'À revoir. '), t); };
    surTape = (x, y) => { if (!act) { info.textContent = 'Choisis d\'abord un équipement dans la liste.'; return; } const e = l.find(q => q.id === act), h = st.toucher(x, y); if (!h) return; const b = st.cv.getBoundingClientRect(), ok = e.z.includes(h.zone) || e.z.some(z => { const s = st.ecran({ id: 'z-' + z, z: [z] }); return s && s.f > 0 && Math.hypot(s.x - x + b.left, s.y - y + b.top) < 24; }); if (!ok) { const o = nommer('cheval', h, 7); st.eteindre(); if (o) st.allumer(o, 'hb'); return rate(e, `${maj1(e.nom)} ne se met pas là${o ? ` : c'est ${o.nom}` : ''}. Essaie encore.`); } // Le filet se pose en dernier. Cela évite de remettre un licol sur le filet.
      const avant = e.id === 'filet'
        ? l.find(z => z !== e && !mis.has(z.id))
        : l.find(z => z.id === e.apres && !mis.has(z.id));
      if (avant) return rate(e, 'Avant, il faut ' + avant.nom + '.');
      st.eteindre(); mis.add(e.id); act = null; e.show.forEach(n => vis(n, true)); if (e.hide) e.hide.forEach(n => vis(n, false)); st.maj(); if (st.R3) st.R3.shadowMap.needsUpdate = true; const bon = !rates.has(e.id); run.res.push(bon ? 1 : 0); noter('equiper:' + e.id, bon); if (!bon) run.err.push({ q, titre: maj1(e.nom), rep: `Se place ${e.ou}. ${e.def}` }); actualiserQuiz(); info.replaceChildren(el('b', {}, `${maj1(e.nom)}, ${e.ou}. `), e.def); d(); if (mis.size === l.length) { surTape = null; pl.remove(); info.remove(); suite(!rates.size, rates.size ? null : 'Cheval équipé', 'Dernier contrôle : la sangle, puis les étriers à ta longueur.', pan); } }; }
};
const bouton = (t, f, clair) => el('button', { class: 'btn' + (clair ? ' clair' : ''), onclick: f }, t);

// ====================================================================== PAGE D'UN GALOP
const RESUME = { 1: 'Le cheval, la selle, le filet, le licol, les robes de base et la sécurité.', 2: 'Les membres, le pansage, les figures, les logements et l\'alimentation.', 3: 'Le détail du corps, le sabot, les marques, le pas et le trot.', 4: 'Le galop, la santé, l\'identification et les protections.', 5: 'Le squelette, l\'apprentissage, la digestion et la cession à la jambe.', 6: 'Le pied et la ferrure, les maladies, les allures et le cross.', 7: 'L\'épaule en dedans, la bride, les aplombs et le rationnement.' };
const PROG = { 1: [['Principales parties du cheval', 'cheval'], ['Parties de la selle', 'selle'], ['Parties du filet', 'filet'], ['Parties du licol', 'licol'], ['Robes de base : noir, alezan, bai', 'robes'], ['Les trois allures', 'q'], ['Expressions et postures du cheval', 'q'], ['Règles de sécurité, à pied et à cheval', 'q'], ['Aides naturelles et artificielles', 'q'], ['Le club, la licence, la fédération', 'q']],
  2: [['Parties des membres : genou, jarret, canon, boulet, paturon, couronne', 'cheval'], ['Autres robes : blanc, gris, crème, chocolat, pie, tacheté', 'robes'], ['Figures : cercle, volte, diagonale, doubler', 'carriere'], ['Étrille, bouchon, brosse douce, cure-pied', 'pansage'], ['Seller et mettre un filet', 'equiper'], ['Circulation en manège et en carrière', 'q'], ['Les cinq sens et la vie en groupe', 'q'], ['Alimentation, bouche et besoins en eau', 'q'], ['Logements : pré, paddock, stabulation, box, stalle', 'q'], ['Aides pour avancer', 'q'], ['Races de chevaux et activités équestres', 'q']],
  3: [['Parties extérieures du cheval', 'cheval'], ['Parties du sabot', 'pied'], ['Isabelle, souris, alezan brûlé, café au lait, palomino, et marques blanches', 'robes'], ['Demi-volte et demi-volte renversée', 'carriere'], ['Mécanisme du pas et du trot', 'allures'], ['Réglage du harnachement', 'selle'], ['Trot enlevé, assiette, aides pour tourner et pour le galop', 'q'], ['Abord d\'un obstacle', 'q'], ['Ferrure et entretien des pieds', 'q'], ['Litières, troupeau, activités naturelles', 'q'], ['Races de poneys et de chevaux, disciplines', 'q']],
  4: [['Mécanisme du galop, à droite et à gauche', 'allures'], ['Protections de travail et de transport', 'protections'], ['Température, rythme cardiaque, signes de maladie', 'q'], ['Vaccins, vermifuges', 'q'], ['Identification et livret', 'q'], ['Familles d\'aliments, plantes toxiques', 'q'], ['Conséquences de la vie domestique', 'q'], ['Pli et incurvation, posture à l\'obstacle', 'q'], ['Sécurité en extérieur', 'q'], ['Mors de filet usuels', 'mors']],
  5: [['Cession à la jambe', 'pistes'], ['Principales parties du squelette', 'squelette'], ['Principaux groupes musculaires', 'muscles'], ['Obstacles de CSO', 'obstacles'], ['Principaux mors de filet', 'mors'], ['Lettres de la carrière', 'carriere'], ['Belle-face, ladre, types de pie', 'robes'], ['Bandes de repos', 'protections'], ['Transitions : qualités et défauts', 'q'], ['Habituation, renforcements, punition', 'q'], ['Digestion', 'q'], ['Numéro SIRE, puce et enregistrement en compétition', 'q']],
  6: [['Le pied et la ferrure en détail', 'pied'], ['Obstacles de cross', 'obstacles'], ['Matériel du travail monté : martingales, rênes allemandes', 'enrenements'], ['Mécanisme du reculer, allures défectueuses', 'allures'], ['Mise sur la main, impulsion, galop à faux', 'q'], ['Critères de jugement et notes d\'ensemble', 'q'], ['Principales maladies', 'q'], ['Travail du maréchal-ferrant', 'q'], ['Reproduction, de la saillie au sevrage', 'q'], ['Besoins alimentaires et état corporel', 'q']],
  7: [['Épaule en dedans et rectitude', 'pistes'], ['Principaux défauts d\'aplomb', 'aplombs'], ['Rôle, effets et réglage de la bride', 'bride'], ['Matériel de longe et enrênements', 'enrenements'], ['Bandes de travail', 'protections'], ['Rationnement et aliments du commerce', 'q'], ['Effets du transport', 'q'], ['Lecture d’un livret', 'q'], ['Longues rênes et travail en main', 'q'], ['Dressage, obstacle et cross', 'q']] };
function aller(h, rem) { if (location.hash.slice(1) === h) return route(); if (rem) { history.replaceState(null, '', '#' + h); route(); } else location.hash = h; }
// ---------- hors connexion : l'essentiel tout de suite, le reste des modèles une fois la page tranquille
if ('serviceWorker' in navigator && isSecureContext && self === top) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => { const c = navigator.connection; if (!c?.saveData && c?.type !== 'cellular') setTimeout(() => r.active?.postMessage('tout'), 9000); }).catch(() => { });
