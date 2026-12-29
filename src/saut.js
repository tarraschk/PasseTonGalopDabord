// ====================================================================== LE SAUT : la piste défile, le cheval galope sur place
// Sept parcours : v vitesse en m/s, tol marge pour partir (s), h hauteur des barres, cross herbe et obstacles fixes
const COURSES = {
  0: { v: 5.0, tol: .27, h: .5, l: ['croisillon', 'croisillon', 'vertical', 'croisillon'] },
  question: { v: 5.8, tol: .2, h: .85, nu: 1, l: ['vertical'] },
  demo: { v: 6.0, tol: .2, h: .85, nu: 1, l: ['vertical', 'oxer-montant', 'mur', 'croisillon', 'oxer-carre', 'spa'] },
  1: { v: 5.2, tol: .25, h: .55, l: ['croisillon', 'croisillon', 'vertical', 'croisillon', 'vertical', 'croisillon'] },
  2: { v: 5.6, tol: .23, h: .65, l: ['croisillon', 'vertical', 'croisillon', 'palanque', 'vertical', 'oxer-montant', 'vertical'] },
  3: { v: 6.0, tol: .21, h: .75, l: ['vertical', 'palanque', 'oxer-montant', 'mur', 'croisillon', 'vertical', 'oxer-montant', 'mur'] },
  4: { v: 6.3, tol: .195, h: .85, l: ['vertical', 'oxer-montant', 'bidet', 'palanque', 'oxer-carre', 'mur', 'vertical', 'bidet', 'oxer-carre'] },
  5: { v: 6.6, tol: .18, h: .95, nu: 1, l: ['vertical', 'spa', 'oxer-carre', 'bidet', 'vertical+', 'oxer-carre', 'riviere', 'mur', 'spa', 'palanque'] },
  6: { v: 7.2, tol: .175, h: 1, nu: 1, cross: 1, l: ['tronc', 'haie', 'table', 'tronc', 'directionnel', 'haie', 'pointe', 'table', 'directionnel', 'tronc'] },
  7: { v: 7.5, tol: .155, h: 1.08, nu: 1, l: ['vertical', 'oxer-carre', 'spa', 'vertical+', 'oxer-montant', 'mur', 'riviere', 'bidet', 'oxer-carre+', 'vertical', 'spa', 'palanque'] } };
// poses clés d'un saut : temps, assiette (degrés), encolure, épaule, genou, boulet, hanche, jarret, boulet postérieur
const POSES = [
  [0, 19, .05, .70, -1.60, -.80, -.46, .02, -.05],
  [.22, 14, -.03, 1.02, -2.10, -1.05, -.70, .30, -.55],
  [.5, 0, -.15, 1.00, -1.95, -1.00, -.74, .80, -.90],
  [.76, -12, -.09, .64, -.72, -.45, -.46, 1.10, -1.00],
  [1, -17, .06, .20, 0, -.05, .02, .70, -.55]];
const poseSaut = u => { u = Math.min(1, Math.max(0, u)); let i = 0; while (i < POSES.length - 2 && u > POSES[i + 1][0]) i++; const a = POSES[i], b = POSES[i + 1], k = (u - a[0]) / (b[0] - a[0]), p = POSES[i - 1] || a, q = POSES[i + 2] || b, k2 = k * k, k3 = k2 * k;
  return a.map((x, j) => j && .5 * (2 * x + (b[j] - p[j]) * k + (2 * p[j] - 5 * x + 4 * b[j] - q[j]) * k2 + (3 * x - p[j] - 3 * b[j] + q[j]) * k3)); };

// demi-largeur et hauteur à franchir ; les autres sont des verticaux de 1,02 m
const GABARIT = { croisillon: [0, .50], palanque: [0, .98], mur: [.17, 1.06], bidet: [.1, 1.04], 'oxer-montant': [.55, 1.10], 'oxer-carre': [.55, 1.02], spa: [.95, 1.10], riviere: [1.35, .62], tronc: [.4, .92], haie: [.35, 1.0], table: [.65, 1.0], pointe: [.35, .95], directionnel: [.35, 1.0] };

function moteurSaut(X) {
  const { THREE, S, uni, gr, cam, ctl, sol } = X, rad = Math.PI / 180, CG = [.02, 1.15], MONTURE = ['cheval', 'selle', 'filet', 'cavalier'];
  let graine = 5; const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647, doux = x => (x = Math.min(1, Math.max(0, x))) * x * (3 - 2 * x), modulo = (a, b) => ((a % b) + b) % b;
  // assiette th autour du centre de gravité, hauteur h, avance x
  function placer(th, h, x = 0) { const c = Math.cos(th), s = Math.sin(th), px = x + CG[0] - (CG[0] * c - CG[1] * s), py = CG[1] - (CG[0] * s + CG[1] * c) + h; for (const k of MONTURE) { const g = gr[k]; if (!g) continue; g.rotation.set(0, 0, th); g.position.set(px, py, 0); }
    if (gr.cavalier) { const { a, y, x } = CAV, k = Math.cos(a), q = Math.sin(a), tx = GENOU[0] - (GENOU[0] * k - GENOU[1] * q) + x, ty = GENOU[1] - (GENOU[0] * q + GENOU[1] * k) + y; gr.cavalier.rotation.z = th + a; gr.cavalier.position.set(px + tx * c - ty * s, py + tx * s + ty * c, 0); }
    if (D) { const k = Math.min(1, Math.max(0, h - .11)); D.omb.material.opacity = .52 * (1 - .62 * k); D.omb.scale.setScalar(1 + .3 * k); } }
  // le cavalier pivote autour du genou : a inclinaison, x et y déplacement par rapport à la selle
  const GENOU = [.285, 1.375], CAV = { a: 0, x: 0, y: 0 };
  // w : part du saut dans la pose, le reste vient du galop déjà écrit dans uL et uBob
  function pose(u, w = 1) { const G = poseSaut(u - .035), D = poseSaut(u + .02), L = uni.uL.value, m = (a, b) => a + (b - a) * w;
    for (let i = 0; i < 4; i++) { const P = i % 2 ? D : G, l = L[i], k = i < 2 ? 3 : 6; l.set(m(l.x, 0), m(l.y, P[k + 1]), m(l.z, P[k + 2]), m(0, P[k])); }
    const B = uni.uBob.value; B.set(m(B.x, 0), m(B.y, 0), m(B.z, D[2])); CAV.a = m(CAV.a, u < .3 ? -.10 - .05 * doux(u / .3) : -.15 + .30 * doux((u - .3) / .6)); CAV.y = m(CAV.y, .02 * Math.sin(Math.PI * u)); CAV.x = 0; return D[1] * rad * w; }
  // assis à l'arrêt, en équilibre au galop
  function assiette(v, ph) { const w = 2 * Math.PI * ph; CAV.a = .13 * (1 - v) + v * (.02 + .035 * Math.sin(w + .4)); CAV.y = -.022 * (1 - v) + v * .014 * Math.cos(w); CAV.x = -.02 * (1 - v); }

  // ---------- décor qui défile
  let D = null; const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), v3 = new THREE.Vector3(), e3 = new THREE.Vector3(), col = new THREE.Color();
  const grain = (taille, f) => { const t = X.tex(512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); graine = 5; f(g, w, h); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.userData = { taille }; return t; };
  const tache = (g, w, h, x, y, dessin) => { for (const a of [-w, 0, w]) for (const b of [-h, 0, h]) if (x + a > -40 && x + a < w + 40 && y + b > -40 && y + b < h + 40) { g.save(); g.translate(x + a, y + b); dessin(); g.restore(); } };
  function sable(g, w, h) { for (let i = 0; i < 700; i++) { const r = alea(), x = alea() * w, y = alea() * h, a = alea() * 3; g.fillStyle = r > .45 ? `rgba(122,86,34,${(.05 + .11 * alea()).toFixed(3)})` : `rgba(255,252,240,${(.25 + .4 * alea()).toFixed(3)})`; tache(g, w, h, x, y, () => { g.rotate(a); g.beginPath(); g.ellipse(0, 0, 2 + 8 * r, 1.5 + 3 * r, 0, 0, 7); g.fill(); }); }
    for (let i = 0; i < 22; i++) { const x = alea() * w, y = alea() * h, a = (alea() - .5) * .9; tache(g, w, h, x, y, () => { g.rotate(a - Math.PI / 2); g.lineWidth = 5; g.strokeStyle = 'rgba(112,76,26,.30)'; g.beginPath(); g.arc(0, 0, 9, Math.PI * .85, Math.PI * 2.15); g.stroke(); }); } }
  function gazon(g, w, h) { for (let i = 0; i < 1500; i++) { const x = alea() * w, y = alea() * h, a = (alea() - .5) * 1.4, l = 6 + 12 * alea(), c = alea(); g.strokeStyle = c > .5 ? `rgba(24,66,18,${(.10 + .14 * alea()).toFixed(3)})` : `rgba(250,255,200,${(.18 + .25 * alea()).toFixed(3)})`; tache(g, w, h, x, y, () => { g.rotate(a); g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(l, 0); g.stroke(); }); }
    for (let i = 0; i < 26; i++) { const x = alea() * w, y = alea() * h, c = alea() > .5 ? '#fff6c9' : '#ffffff'; tache(g, w, h, x, y, () => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, 3.2, 0, 7); g.fill(); }); } }
  function monter() { const g = new THREE.Group(), std = (o = {}) => new THREE.MeshStandardMaterial({ roughness: 1, ...o }), sol_ = (w, p, t, c, y) => { const mt = X.teinte(c, c === '--sable' ? std({ map: t }) : new THREE.MeshLambertMaterial({ map: t })), m = new THREE.Mesh(new THREE.PlaneGeometry(w, p), mt); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; m.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v * (i % 2 ? p : w) / t.userData.taille; }); g.add(m); return m; };
    g.add(new THREE.Mesh(X.ciel.geometry, X.ciel.material));
    const tH = grain(6, gazon), tS = grain(5.2, sable), tC = grain(6, gazon); const herbe = sol_(240, 200, tH, '--herbe', -.012), piste = sol_(240, 10.4, tS, '--sable', 0), cross = sol_(240, 5.2, tC, '--allee', 0);
    const blanc = X.teinte('--lice', std({ roughness: .7 })), rails = new THREE.Group(); for (const y of [.62, 1.14]) { const b = new THREE.Mesh(new THREE.BoxGeometry(200, .12, .06), blanc); b.position.set(30, y, -5.3); rails.add(b); } g.add(rails);
    const pot = new THREE.InstancedMesh(new THREE.BoxGeometry(.12, 1.3, .12), blanc, 56); pot.frustumCulled = false; rails.add(pot);
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, .62, -.17, 0, 0, -.34, 0], 3)); tri.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); const fan = new THREE.InstancedMesh(tri, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 20), mats = new THREE.InstancedMesh(new THREE.CylinderGeometry(.025, .03, 2.5, 6), blanc, 20); fan.frustumCulled = mats.frustumCulled = false; for (let i = 0; i < 20; i++) fan.setColorAt(i, col.set(['#d8342c', '#ffd02e', '#2150b8', '#f7f9ff'][i % 4])); rails.add(fan, mats);
    // arbres : trois boules par arbre, replacées une à une quand elles sortent derrière
    const bo = new THREE.SphereGeometry(1, 16, 11); { const p = bo.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + .07 * Math.sin(a * 6 + b * 5) + .06 * Math.sin(c * 7 + b * 3) + .03 * Math.sin(a * 13 + c * 11); p.setXYZ(i, a * k, b * k, c * k); } bo.computeVertexNormals(); }
    graine = 11; const pieds = [], boules = []; for (let i = 0; i < 34; i++) { const x = i / 34 * 150 + alea() * 2.5, z = -(12 + alea() * alea() * 28), h = 2.0 + alea() * 2.0; pieds.push([x, z, h]); for (let j = 0; j < 3; j++) boules.push([x + (alea() - .5) * h * .8, h * (.95 + .28 * j), z + (alea() - .5) * h * .8, h * (.62 - .12 * j), alea()]); }
    const arb = new THREE.InstancedMesh(bo, new THREE.MeshLambertMaterial(), boules.length), tro = new THREE.InstancedMesh(new THREE.CylinderGeometry(.13, .2, 1, 7), X.teinte('--tronc', new THREE.MeshLambertMaterial()), pieds.length); arb.frustumCulled = tro.frustumCulled = false; g.add(arb, tro);
    [[-46, -66, 30, 11], [20, -92, 48, 17], [92, -74, 42, 14], [150, -30, 40, 13], [150, 40, 38, 12]].forEach(([x, z, r, h]) => { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), X.teinte('--colline', new THREE.MeshBasicMaterial())); c.scale.set(r, h, r); c.position.set(x, -1.5, z); g.add(c); });
    const nu = X.teinte('--nuage', new THREE.MeshBasicMaterial({ transparent: true, opacity: .92 })); [[66, 30, -62, 1.1], [92, 38, -10, 1.2], [20, 36, -80, 1], [-30, 34, -70, .9]].forEach(([x, y, z, k]) => { for (let j = 0; j < 5; j++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), nu); c.scale.set((5 - Math.abs(j - 2) * 1.1) * k, (1.9 - Math.abs(j - 2) * .45) * k, 2.4 * k); c.position.set(x + (j - 2) * 3 * k, y + (j % 2) * .6, z + (j - 2) * 3 * k * (z > -30 ? 1 : 0)); g.add(c); } });
    // zone d'appel et poussière
    const zone = std({ color: '#2f62e0', transparent: true, opacity: .66, depthWrite: false }), trait = std({ color: '#fff', transparent: true, opacity: .95, depthWrite: false }), pous = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), X.teinte('--sable', new THREE.MeshLambertMaterial({ transparent: true, opacity: .62, depthWrite: false })), 26); pous.frustumCulled = false; g.add(pous);
    // ombre portée sous le cheval : elle s'éclaircit et s'étale quand il s'élève
    const omb = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.5), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .5, map: X.tex(128, 128, (c, w) => { const r = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(38,24,6,1)'); r.addColorStop(.45, 'rgba(38,24,6,.62)'); r.addColorStop(1, 'rgba(38,24,6,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); }) })); omb.rotation.x = -Math.PI / 2; omb.position.set(-.06, .014, 0); omb.renderOrder = 1; g.add(omb);
    S.add(g); D = { g, omb, tH, tS, tC, piste, cross, rails, pot, fan, mats, arb, tro, pieds, boules, zone, trait, pous, grains: Array.from({ length: 26 }, () => ({ t: 9 })), k: 0 }; teindre(); return g; }
  function teindre() { if (!D) return; const a = X.col('--arbre1'), b = X.col('--arbre2'); D.boules.forEach((t, i) => D.arb.setColorAt(i, col.lerpColors(a, b, t[4]))); D.arb.instanceColor.needsUpdate = true; }
  function defiler(s) { for (const t of [D.tH, D.tS, D.tC]) t.offset.x = (s / t.userData.taille) % 1; const P = 150, x0 = -34;
    D.boules.forEach((t, i) => { m4.compose(v3.set(modulo(t[0] - s - x0, P) + x0, t[1], t[2]), q0, e3.set(t[3], t[3] * .92, t[3])); D.arb.setMatrixAt(i, m4); }); D.pieds.forEach((t, i) => { m4.compose(v3.set(modulo(t[0] - s - x0, P) + x0, t[2] * .4, t[1]), q0, e3.set(1, t[2] * .8, 1)); D.tro.setMatrixAt(i, m4); }); D.arb.instanceMatrix.needsUpdate = D.tro.instanceMatrix.needsUpdate = true;
    if (D.rails.visible) { for (let i = 0; i < 56; i++) { m4.makeTranslation(i * 2.5 - 24 - modulo(s, 2.5), .65, -5.3); D.pot.setMatrixAt(i, m4); } for (let i = 0; i < 20; i++) { const x = modulo(i * 7.5 - s + 24, 150) - 24; m4.makeTranslation(x, 2.5, -5.42); D.fan.setMatrixAt(i, m4); m4.makeTranslation(x, 1.25, -5.42); D.mats.setMatrixAt(i, m4); } D.pot.instanceMatrix.needsUpdate = D.fan.instanceMatrix.needsUpdate = D.mats.instanceMatrix.needsUpdate = true; } }
  function souffler(x, n = 9) { for (let i = 0; i < n; i++) { const p = D.grains[D.k++ % 26]; Object.assign(p, { t: 0, x: x + (alea() - .5) * .3, y: .05, z: (alea() - .5) * .5, vx: (alea() - .5) * 1.2, vy: .5 + alea() * .9, vz: (alea() - .5) * 1.4, r: .05 + alea() * .07 }); } }
  function poussiere(dt, ds) { D.grains.forEach((p, i) => { p.t += dt; const k = p.t / .7; if (k < 1) { p.x += p.vx * dt - ds; p.y += p.vy * dt; p.vy -= 1.6 * dt; p.z += p.vz * dt; } const r = k < 1 ? p.r * (1 + 1.6 * k) * (1 - k * k) : 0; m4.compose(v3.set(p.x || 0, p.y || 0, p.z || 0), q0, e3.set(r, r * .8, r)); D.pous.setMatrixAt(i, m4); }); D.pous.instanceMatrix.needsUpdate = true; }

  // ---------- obstacles de la course
  const bib = {}; let c = null; const matObs = (() => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: THREE.DoubleSide }); return m; })();
  const chiffre = n => X.tex(96, 96, g => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(3, 3, 90, 90, 12); g.fill(); g.lineWidth = 5; g.strokeStyle = '#14224a'; g.stroke(); g.fillStyle = '#14224a'; g.font = "800 72px 'Sofia Sans Condensed','Arial Narrow',sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 48, 53); });
  function modele(nom, h) { const id = (COURSES[6].l.includes(nom) ? 'cx-' : 'ob-') + nom, k = id + h; if (!bib[k]) bib[k] = obstaclesGeo(THREE, { pieces: 1, h, ids: [id] })[id]; return bib[k]; }
  function planter(nom, x, K, num) { const [E, H] = GABARIT[nom] || [0, 1.02], cross = COURSES[6].l.includes(nom), kh = cross || nom === 'mur' || nom === 'riviere' ? 1 : K.h, f = modele(nom, kh), g = new THREE.Group(), pi = []; g.rotation.y = Math.PI / 2;
    const fixe = new THREE.Mesh(f.fixe, matObs); fixe.castShadow = fixe.receiveShadow = true; g.add(fixe); f.mobiles.forEach(({ g: geo, m }) => { const b = new THREE.Mesh(geo, matObs); b.castShadow = b.receiveShadow = true; b.position.copy(m); b.userData = { m }; g.add(b); pi.push(b); });
    const o = { nom, x, E, H: nom === 'palanque' ? (kh < .9 ? .75 : .98) : H * kh, g, pi, tombe: [], d0: 2.75 + E * .6, passe: false };
    if (!K.nu) { const a = K.tol * K.v, l = 2 * a, z = new THREE.Mesh(new THREE.PlaneGeometry(2.7, l), D.zone), t = new THREE.Mesh(new THREE.PlaneGeometry(2.7, .07), D.trait); z.rotation.x = t.rotation.x = -Math.PI / 2; z.position.set(0, .006, -(o.d0 + .25 * a) + .55); t.position.set(0, .009, -o.d0 + .55); z.receiveShadow = true; g.add(z, t); }
    if (num && !K.sansNumero) { const p = new THREE.Mesh(new THREE.BoxGeometry(.42, .42, .03), [0, 1, 2, 3, 4, 5].map(i => i > 3 ? new THREE.MeshBasicMaterial({ map: chiffre(num) }) : new THREE.MeshBasicMaterial({ color: '#14224a' }))); p.position.set(cross ? 2.35 : 2.55, .34, -E - .15); g.add(p); }
    g.position.x = 999; D.g.add(g); return o; }
  function nettoyer() { if (c) for (const o of c.obs) D.g.remove(o.g); c = null; }

  // ---------- la course
  function course(n, o = {}) { if (!D) monter(); nettoyer(); plan = 0; uni.uPli.value.set(0, 0); const K = COURSES[n]; graine = o.graine || 1 + Math.floor(Math.random() * 1e6); D.piste.visible = D.rails.visible = !K.cross; D.cross.visible = !!K.cross; D.pous.visible = !K.cross;
    c = { n, K, auto: !!o.auto, sur: o.sur || {}, s: 0, v: 0, t: 0, etat: 'pret', obs: [], i: 0, saut: null, sol: 9, barres: 0, refus: 0, parfaits: 0, ici: 0 };
    let x = 17; K.l.forEach((nom, i) => { const lie = nom.endsWith('+'); nom = nom.replace('+', ''); c.obs.push(planter(nom, x, K, typeof n === 'string' ? 0 : i + 1)); x += lie ? 7.9 + (GABARIT[K.l[i + 1]] || [0])[0] : (5 + Math.floor(alea() * 3)) * 3.7; }); c.fin = c.obs[c.obs.length - 1].x + 9;
    uni.uVent.value = 0; GAL.v0 = K.v; GAL.duty = .33 - .012 * (K.v - 5); GAL.amp0 = .50 + .022 * (K.v - 5); GAL.cyc = 2.04 * GAL.amp0 / (GAL.duty * K.v); X.allure(null); uni.uDyn.value = 1; placer(0, 0); defiler(0); poussiere(9, 0); ranger(); if (o.auto) partir(); return c; }
  const GAL = { id: 'galop-saut', temps: [['PG'], ['PD', 'AG'], ['AD']], cyc: .64, duty: .30, amp: .55, amp0: .55 };
  // une question de théorie est un obstacle : franchi si la réponse est bonne, renversé sinon
  let tour = 0; function question() { const l = ['vertical', 'oxer-montant', 'mur', 'croisillon', 'oxer-carre', 'palanque']; COURSES.question.l = [l[tour++ % l.length]]; course('question', { graine: 7 + tour }); const o = c.obs[0]; o.x = 5.4 + o.E; c.fin = o.x + 5.5; ranger(); cadrer(2); }
  function verdict(ok) { if (c?.n !== 'question' || c.etat !== 'pret') return; c.force = ok ? 'passe' : 'barre'; c.auto = true; c.v = c.K.v * .8; partir(); }
  function partir() { if (c?.etat !== 'pret') return; c.etat = 'galop'; X.allure(GAL, 1); c.sur.depart?.(); }
  function ranger() { for (const o of c.obs) { if (c.n === 'demo' && o.x - c.s < -17) { o.x = Math.max(...c.obs.map(q => q.x)) + (5 + Math.floor(alea() * 3)) * 3.7; o.passe = false; } const x = o.x - c.s; o.g.visible = x > -16 && x < 88; o.g.position.x = x; } }
  const marge = () => c.K.tol * c.K.v;
  // l'appui sur l'écran : on juge la distance entre le cheval et le milieu de l'obstacle
  function appel() { if (!c) return; if (c.etat === 'pret') return partir(); if (c.etat !== 'galop' || c.saut) return; const o = c.obs[c.i], a = marge(), d = o ? o.x - c.s : 99, e = o ? d - o.d0 : 99; let j = { s0: c.s, D: 2.1, H: .42, u: 0 };
    if (e <= 1.25 * a + 1.5) { const bon = e <= 1.25 * a && e >= -.75 * a, H = Math.max(.32, o.H - .36); if (bon) j = { ...j, o, D: Math.max(d, 2 + o.E * .6), H, v: c.force === 'barre' ? 'barre' : Math.abs(e) <= .36 * a ? 'parfait' : 'passe', ...(c.force === 'barre' ? { H: H * .74 } : {}) }; else if (c.K.cross) return refuser(o); else j = { ...j, o, D: e > 0 ? Math.min(d, 3.1 + o.E) : Math.max(d, 1.5 + o.E * .5), H: H * (e > 0 ? .74 : .9), v: 'barre' }; } c.saut = j; souffler(-.7, 6); c.sur.appel?.(); }
  function refuser(o) { c.etat = 'refus'; c.t = 0; c.v1 = c.v; c.d1 = Math.max(.05, o.x - c.s - 1.22 - o.E); c.refus++; c.sur.refus?.(o, c); }
  function tomber(o) { if (!o.pi.length || o.tombe.length) return; const mur = o.nom === 'mur', haut = Math.max(...o.pi.map(p => p.userData.m.y)); const l = mur ? o.pi.filter((_, i) => i > 0 && i < 5) : o.pi.filter(p => p.userData.m.y > haut - .05).slice(-2); for (const b of l) o.tombe.push({ b, vy: .6 + alea() * .5, vz: 1.2 + alea() * 1.0, w: [(alea() - .5) * 2.4, (alea() - .5) * 1.4, (alea() - .5) * 1.4], n: 0 }); c.barres++; o.faute = true; c.sur.barre?.(o, c); }
  function chute(dt) { for (const o of c.obs) for (const t of o.tombe) { if (t.n > 5) continue; const p = t.b.position; t.vy -= 9.8 * dt; p.y += t.vy * dt; p.z += t.vz * dt; t.b.rotation.x += t.w[0] * dt; t.b.rotation.y += t.w[1] * dt; t.b.rotation.z += t.w[2] * dt; const y0 = o.nom === 'mur' ? .1 : .055; if (p.y < y0) { p.y = y0; t.n++; t.vy = Math.abs(t.vy) * .28; t.vz *= .5; t.w = t.w.map(x => x * .35); t.b.rotation.z *= .3; } } }

  // ---------- un pas de temps
  function pas(dt) { if (!c) return; const K = c.K; let ds = 0; c.t += dt;
    if (c.etat === 'galop' || c.etat === 'arrivee') { const vt = c.etat === 'arrivee' ? 0 : K.v; c.v = c.etat === 'arrivee' ? Math.max(0, c.v - dt * 3.1) : c.v + (vt - c.v) * Math.min(1, dt * 2.6); ds = c.v * dt; c.s += ds; const al = X.al; if (al) { al.v = .35 + .65 * c.v / K.v; GAL.amp = GAL.amp0 * (.30 + .70 * c.v / K.v); } assiette(c.v / K.v, al ? al.c : 0); uni.uVent.value = .75 * c.v / K.v;
      if (c.saut) { const j = c.saut; j.u = (c.s - j.s0) / (2 * j.D); if (j.o && !j.fait && c.s > j.o.x - (j.v === 'barre' ? .55 : 0)) { j.fait = true; if (j.v === 'barre') tomber(j.o); else { if (j.v === 'parfait') c.parfaits++; c.sur.passe?.(j.o, j.v === 'parfait', c); } }
        if (j.u >= 1) { if (j.o) { j.o.passe = true; c.i = c.n === 'demo' ? (c.i + 1) % c.obs.length : c.i + 1; } c.saut = null; c.sol = 0; souffler(.6); c.sur.recu?.(); } }
      c.sol += dt; const j = c.saut, w = j ? doux(j.u / .13) : 1 - doux(c.sol / .16); if (w > 0) { const u = j ? j.u : 1, th = pose(u, w); placer(th, w * .11 + (j ? j.H * 4 * u * (1 - u) : 0)); } else placer(0, 0);
      if (c.etat === 'galop' && !c.saut) { const o = c.obs[c.i]; if (o) { const d = o.x - c.s; if (c.auto && d <= o.d0 + c.ici) { c.ici = (alea() - .5) * .3; appel(); } else if (d < o.d0 - .75 * marge() - .03) refuser(o); } else if (c.s > c.fin) { c.etat = 'arrivee'; c.t = 0; } }
      if (c.etat === 'arrivee' && c.v <= .02) { X.allure(null); uni.uDyn.value = 1; c.etat = 'fini'; c.t = 0; } }
    else if (c.etat === 'refus') { const k = Math.min(1, c.t / .30), d = c.d1 * (1 - (1 - k) * (1 - k)); ds = d - (c.dr || 0); c.dr = d; c.s += ds; if (X.al) { X.allure(null); uni.uDyn.value = 1; } const L = uni.uL.value, f = doux(k) * (1 - doux((c.t - .75) / .4)); L[0].set(.10 * f, 0, 0, .34 * f); L[1].set(.04 * f, 0, 0, .26 * f); L[2].set(0, .42 * f, 0, .40 * f); L[3].set(0, .34 * f, 0, .30 * f); uni.uBob.value.set(-.02 * f, 0, .22 * f); assiette(0, 0); CAV.a -= .30 * f; uni.uVent.value *= .9; placer(7 * rad * f, -.05 * f);
      if (c.t > 1.35) { c.dr = 0; if (c.refus >= 3) { c.etat = 'fini'; c.elimine = true; c.t = 0; } else { c.s = c.obs[c.i].x - 13; c.v = K.v * .8; c.etat = 'galop'; c.sol = 9; X.allure(GAL, 1); c.sur.reprise?.(); } } }
    else if (c.etat === 'fini') { if (!c.dit && c.t > .5) { c.dit = true; c.sur.fin?.(bilan()); } }
    else if (c.etat === 'pret') { assiette(0, 0); uni.uBob.value.set(0, 0, .015 * Math.sin(c.t * 1.3)); // « non » de la tête quand le parcours est fermé
      if (c.non != null) { c.non += dt; const k = c.non, a = k < 1.7 ? Math.sin(k * 11) * Math.sin(Math.PI * k / 1.7) : 0; uni.uPli.value.set(0, 1.5 * a); if (k >= 1.7) { c.non = null; uni.uPli.value.set(0, 0); } } placer(0, 0); }
    chute(dt); poussiere(dt, ds); defiler(c.s); ranger(); uni.uTime.value += dt; X.majOmbre(); }
  const bilan = () => ({ n: c.n, barres: c.barres, refus: c.refus, parfaits: c.parfaits, total: c.obs.length, cross: !!c.K.cross, elimine: !!c.elimine, points: c.barres * 4 + c.refus * (c.K.cross ? 20 : 4) });
  // image arrêtée au-dessus du premier obstacle
  function image(u) { c.s = c.obs[0].x - 2.6 + 5.2 * u; uni.uL.value.forEach(l => l.set(0, 0, 0, 0)); uni.uBob.value.set(0, 0, 0); assiette(0, 0); uni.uVent.value = .6; const th = pose(u, 1); placer(th, .11 + c.obs[0].H * 4 * u * (1 - u) * .9); defiler(c.s); ranger(); c.etat = 'image'; X.majOmbre(); }
  let plan = 0;
  // ---------- caméra : en hauteur derrière le cheval sur un téléphone, de côté sur un écran large
  function cadrer(p) { if (p != null) plan = p; if (plan === 2) { cam.fov = 26; ctl.minDistance = .1; ctl.maxDistance = 90; const e = Math.max(1, 1.5 / (X.W / X.H)); ctl.target.set(1.7, 1.28, 0); cam.position.set(1.7 - 3.6 * e, 1.28 + 1.0 * e, 7.9 * e); cam.updateProjectionMatrix(); ctl.update(); return X.maj(); } if (plan) { cam.fov = 30; ctl.minDistance = .1; ctl.maxDistance = 90; const e = X.W / X.H < .9; ctl.target.set(e ? .75 : .1, e ? 1.02 : 1.45, 0); cam.position.set(e ? 5.3 : 5.0, e ? 2.0 : 1.9, e ? 5.6 : 4.4); cam.updateProjectionMatrix(); ctl.update(); return X.maj(); } const r = X.W / X.H, k = doux((r - .75) / .9), m = (a, b) => a + (b - a) * k; cam.fov = m(43, 32); ctl.minDistance = .1; ctl.maxDistance = 90; ctl.target.set(m(4.2, 3.2), m(1.0, 1.25), m(-.75, 0)); cam.position.set(m(-7.9, -4.6), m(4.2, 2.9), m(4.3, 10.6)); cam.updateProjectionMatrix(); ctl.update(); X.maj(); }
  function lumiere() { sol.position.set(-3.4, 9.5, 6.2); Object.assign(sol.shadow.camera, { left: -4.2, right: 9.5, top: 5, bottom: -6.5, near: .5, far: 30 }); sol.shadow.camera.updateProjectionMatrix(); X.majOmbre(); }
  return { question, verdict, placer, pose, image, monter, course, appel, partir, pas, cadrer, lumiere, teindre, nettoyer, montrer: b => { if (D) D.g.visible = b; }, non: () => { if (c) c.non = 0; }, get c() { return c; }, get decor() { return D; }, bilan };
}
