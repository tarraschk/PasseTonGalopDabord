// ====================================================================== MOTEUR 3D
// Transformation du cheval en mouvement : cisaillement du membre, puis flexion du genou ou du jarret, puis du boulet
const DYN = `attribute vec3 rest; uniform float uTime, uIdle, uDyn, uQueue; uniform vec3 uL[4]; uniform vec3 uBob; uniform vec2 uPli, uLat;
vec2 r2(vec2 p, vec2 c, float a){ float s=sin(a),k=cos(a); p-=c; return vec2(k*p.x-s*p.y,s*p.x+k*p.y)+c; }
// ligne du dessus pliée dans le plan horizontal : courbure du tronc puis de l'encolure ; renvoie x, z et le cap
vec3 courbe(float x){ float k=abs(uPli.x)<1e-3?1e-3:uPli.x, n=abs(uPli.y)<1e-3?1e-3:uPli.y, a=clamp(x,-.62,.62), b=clamp(x-.62,0.,.42), t=k*a, u=t+n*b;
  vec2 c=vec2(sin(t)/k,-(1.-cos(t))/k)+min(x+.62,0.)*vec2(cos(t),-sin(t))+vec2((sin(u)-sin(t))/n,(cos(u)-cos(t))/n)+max(x-1.04,0.)*vec2(cos(u),-sin(u)); return vec3(c,u); }
void dynP(inout vec3 p){ vec3 r=rest;
  if(uDyn>.5){ p=r; bool F=r.x>0.; int i=(F?0:2)+(r.z>0.?1:0); vec3 L=uL[i]; vec2 J2=F?vec2(.505,.50):vec2(-.738,.60), J3=F?vec2(.500,.238):vec2(-.726,.240);
    float y0=F?1.02:1.24, m=F?smoothstep(.24,.40,r.x)*(1.-smoothstep(.72,.90,r.x)):1.-smoothstep(-.44,-.20,r.x); m*=step(-.80,r.x)+(r.y<.8?1.:0.); m=min(m,1.); if(uQueue>.5)m=0.;
    float w1=m*(1.-smoothstep(y0-.20,y0+.10,r.y)), w2=m*(1.-smoothstep(J2.y-.05,J2.y+.06,r.y)), w3=m*(1.-smoothstep(J3.y-.025,J3.y+.035,r.y));
    p.xy=r2(p.xy,J3,L.z*w3); p.xy=r2(p.xy,J2,L.y*w2); float av=L.x*max(y0-r.y,0.)*w1; p.x+=av; p.z+=av*(F?uLat.x:uLat.y);
    float b=smoothstep(0.,1.05,r.y); p.y+=uBob.x*b; p.xy=mix(p.xy,r2(p.xy,vec2(0.,1.1),uBob.y),b); float h=smoothstep(.55,1.0,r.x)*smoothstep(1.15,1.5,r.y); p.xy=r2(p.xy,vec2(.60,1.45),uBob.z*h);
    if(abs(uPli.x)+abs(uPli.y)>1e-3){ vec3 c=courbe(r.x); float s=sin(c.z),k=cos(c.z); p.xz=c.xy+(p.x-r.x)*vec2(k,-s)+p.z*vec2(s,k); } }
  if(uIdle>.5){ if(uQueue>.5&&uQueue<1.5){ float k=(1.-smoothstep(.55,1.38,r.y)); p.z+=k*k*(.075*sin(uTime*1.25+r.y*1.6)+.03*sin(uTime*2.3+r.y*3.)); p.x+=k*.018*sin(uTime*.9); }
    float br=(1.-smoothstep(.0,.45,abs(r.x-.02)))*smoothstep(.8,1.0,r.y)*(1.-smoothstep(1.35,1.5,r.y)); p.z+=sign(r.z)*br*.0045*sin(uTime*1.5); }
}
void dynN(inout vec3 n){ if(uDyn>.5){ vec3 r=rest; if(uQueue<.5&&r.y<1.34){ bool F=r.x>0.; int i=(F?0:2)+(r.z>0.?1:0); vec3 L=uL[i]; float a=L.y*(1.-smoothstep(F?.45:.55,F?.56:.66,r.y))+L.z*(1.-smoothstep(.213,.273,r.y)); float s=sin(a),k=cos(a); n.xy=vec2(k*n.x-s*n.y,s*n.x+k*n.y); }
  if(abs(uPli.x)+abs(uPli.y)>1e-3){ float t=courbe(r.x).z,s=sin(t),k=cos(t); n.xz=n.x*vec2(k,-s)+n.z*vec2(s,k); } } }`;
const HU = [Math.cos(HAng), Math.sin(HAng)], HSc = 1.06;
const tete2 = (u, v, w) => [HX[0] + HSc * (HU[0] * u - HU[1] * v), HX[1] + HSc * (HU[1] * u + HU[0] * v), w * HSc];
const FICHIERS = { cheval: 671, selle: 307, filet: 80, licol: 67, protections: 146, pied: 640, outils: 620, squelette: 1004, mors: 663, bride: 141, enren: 317, bandes: 774 };

function creerScene(THREE, OrbitControls, surProgres) {
  window.THREE = THREE;
  const cv = document.createElement('canvas'); cv.className = 'vue3d'; cv.tabIndex = -1;
  let R3 = null, secours = null, cran = 0;
  try {
    R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    if (!/webgl/i.test(e.message)) throw e;
    secours = renduOs(cv, THREE);
    cran = 2;
  }
  if (R3) {
    R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
    R3.shadowMap.autoUpdate = false; R3.toneMapping = THREE.NeutralToneMapping;
    const g = R3.getContext(), x = g.getExtension('WEBGL_debug_renderer_info');
    if (/swiftshader|llvmpipe|software|basic render/i.test(String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)))) {
      cran = 2; R3.setPixelRatio(1);
    }
  }
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 220), ctl = new OrbitControls(cam, cv);
  Object.assign(ctl, { enableDamping: true, dampingFactor: .09, enablePan: false, rotateSpeed: .75, minPolarAngle: .12, maxPolarAngle: Math.PI * .62 });
  const hemi = new THREE.HemisphereLight('#fff', '#b99c74', 1.7), sol = new THREE.DirectionalLight('#fff1d8', 2.7), rim = new THREE.DirectionalLight('#cfe4ff', .8);
  sol.position.set(2.4, 4.4, -3.6); sol.castShadow = true; sol.shadow.mapSize.set(cran === 2 ? 512 : 1024, cran === 2 ? 512 : 1024); Object.assign(sol.shadow.camera, { left: -2.1, right: 2.1, top: 2.5, bottom: -1.8, near: .5, far: 13 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .014; rim.position.set(-3, 2.4, 3.2); rim.intensity=1.28; S.add(hemi, sol, rim);
  // --- reflets pour le métal et le cuir
  if (R3) { const es = new THREE.Scene(); es.background = new THREE.Color('#9fb4c4'); const b = (c, i, s, p) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.set(...p); es.add(m); };
    b('#ffffff', 5, [6, .2, 6], [0, 6, 0]); b('#fff0d8', 7, [.2, 3, 4], [5, 2, -3]); b('#d9bf93', .7, [14, .2, 14], [0, -4, 0]); b('#cfe4ff', 3, [4, 3, .2], [-3, 2, 6]); const pg = new THREE.PMREMGenerator(R3); S.environment = pg.fromScene(es, .03).texture; S.environmentIntensity = .32; pg.dispose(); }
  const sonde = document.createElement('i'); sonde.hidden = true; document.body.append(sonde); const css = n => { sonde.style.color = `var(${n})`; return getComputedStyle(sonde).color || '#888'; }, col = n => new THREE.Color(css(n));
  const uni = { uTime: { value: 0 }, uIdle: { value: 0 }, uDyn: { value: 0 }, uL: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uBob: { value: new THREE.Vector3() }, uPli: { value: new THREE.Vector2() }, uLat: { value: new THREE.Vector2() } };
  const HL = { value: new THREE.Color('#ffd02e') }, HB = { value: new THREE.Color('#e23a30') };
  let sale = true, ombre = true; const maj = () => { sale = true; }, majOmbre = () => { ombre = sale = true; };

  // ---------- matériaux
  function brancher(m, queue) { const f = m.onBeforeCompile; const q = { value: +queue || 0 };
    m.onBeforeCompile = s => { f && f(s); Object.assign(s.uniforms, uni, { uQueue: q }); s.vertexShader = s.vertexShader.replace('attribute vec3 rest;', '').replace('#include <common>', '#include <common>\n' + DYN).replace('#include <begin_vertex>', '#include <begin_vertex>\ndynP(transformed);').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\ndynN(objectNormal);'); };
    m.customProgramCacheKey = () => 'dyn' + m.type + (m.userData.k || ''); return m; }
  const profondeur = queue => brancher(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), queue);
  function robeMat(crin, queue) { const m = coatMaterial(crin); m.userData.u.uHl = HL; m.userData.u.uHb = HB; m.userData.k = 'robe'; return brancher(m, queue); }
  // cuir, tissu, métal, corne : même système de surbrillance que la robe
  function mat(c, r = .6, metal = 0, env = 1, tissu = false) { const m = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: metal, envMapIntensity: env, side: THREE.DoubleSide }); m.userData.k = 'mat';
    m.onBeforeCompile = s => { s.uniforms.uHl = HL; s.uniforms.uHb = HB; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao, hl, hb; varying float vAo, vHl, vHb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo=ao;vHl=hl;vHb=hb;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo,vHl,vHb; uniform vec3 uHl,uHb; float gH,gB;').replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb*=mix(vec3(.38),vec3(1.),vAo); float fh=fwidth(vHl)*.8+1e-5, fb=fwidth(vHb)*.8+1e-5; gH=smoothstep(-fh,fh,vHl); gB=smoothstep(-fb,fb,vHb); diffuseColor.rgb=mix(diffuseColor.rgb,uHl*(.62+.38*vAo),gH*.92); diffuseColor.rgb=mix(diffuseColor.rgb,uHb*(.62+.38*vAo),gB*.92);`)
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-max(gH,gB);'); };
    if (tissu) {
      // Matelassage en losanges. Les points suivent la surface au repos.
      const appliquer=m.onBeforeCompile;
      m.onBeforeCompile=s=>{
        appliquer(s);
        s.vertexShader='varying vec3 vTissu;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTissu=position;');
        s.fragmentShader='varying vec3 vTissu;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>', `
          vec2 uvT=vec2(vTissu.x,vTissu.y-.4*abs(vTissu.z))*16.;
          vec2 trame=vec2(uvT.x+uvT.y,uvT.x-uvT.y);
          vec2 d=abs(fract(trame)-.5);
          float maille=min(d.x,d.y);
          float largeur=.025+length(fwidth(trame))*.4;
          float couture=1.-smoothstep(.0,largeur,maille);
          diffuseColor.rgb*=1.-.24*couture+.08*maille;
          #include <roughnessmap_fragment>
        `);
      };
      m.userData.k='matelasse';
    }
    m.customProgramCacheKey = () => m.userData.k; return m; }
  const CUIR = { tapis: ['#d9a21b', .95], panneau: ['#3a2417', .75], 'faux-quartier': ['#54301b', .6], taquet: ['#4a2a18', .6], sanglons: ['#3b2214', .6], quartier: ['#6b3c20', .5], 'petit-quartier': ['#74431f', .48], siege: ['#7a4722', .45], etriviere: ['#4d2c18', .6], plancher: ['#2a2a2c', .9], sangle: ['#46291a', .7],
    guetre: ['#1f2a44', .7], 'guetre-sangles': ['#35425f', .8], 'protege-boulet': ['#1f2a44', .7], 'protege-boulet-sangle': ['#35425f', .8], cloche: ['#1c2438', .75], transport: ['#22428f', .85], 'transport-sangles': ['#e9edf6', .8], 'bande-repos': ['#2450c4', .9], 'bande-travail': ['#c3203c', .92], 'b-tetiere': ['#33201a', .5], 'b-frontal': ['#33201a', .5], 'b-muserolle': ['#33201a', .5], 'b-sous-gorge': ['#33201a', .55], 'b-montant-bride': ['#4a2a1c', .5], 'b-montant-filet': ['#7a4a2c', .5], 'b-renes-filet': ['#7a4a2c', .6], 'b-renes-bride': ['#33201a', .5], 'l-longe': ['#d8342c', .9],
    paroi: ['#6f5f4e', .5], 'ligne-blanche': ['#f0e4c6', .7], sole: ['#bfae92', .8], fourchette: ['#80705f', .85], barres: ['#9a8870', .7], glomes: ['#5a463a', .8], couronne: ['#9b7558', .8], paturon: ['#5b301b', .8] };
  const METAL = new Set(['couteau', 'etrier', 'boucles', 'mors', 'boucles-filet', 'l-anneaux', 'l-anneau-longe', 'l-mousqueton', 'clous']);
  const matPour = r => r.nom === 'tapis' ? mat('#d9a21b', .89, 0, 1, true) : TEINTE_OS[r.nom] ? mat(TEINTE_OS[r.nom], .72) : METAL.has(r.nom) || r.mat === 'metal' ? mat('#d8dce0', .24, 1, 3) : r.nom === 'fer' ? mat('#8d9298', .4, .9, 2.4) : r.nom.startsWith('l-') ? mat('#d8342c', .9) : r.col ? mat(r.col, .7) : CUIR[r.nom] ? mat(...CUIR[r.nom]) : mat('#5a3320', .55);

  // ---------- chargement
  const cache = {}, recu = {};
  async function lire(nom) {
    const rep = await fetch('modeles/' + nom + '.json'); if (!rep.ok) throw new Error(nom); const rd = rep.body && rep.body.getReader ? rep.body.getReader() : null; if (!rd) return rep.json();
    const mor = []; let n = 0; for (; ;) { const { done, value } = await rd.read(); if (done) break; mor.push(value); n += value.length; recu[nom] = n / 1024; surProgres(prog()); }
    recu[nom] = FICHIERS[nom]; const t = new Uint8Array(n); let o = 0; for (const m of mor) { t.set(m, o); o += m.length; } return JSON.parse(new TextDecoder().decode(t));
  }
  const attendus = new Set(), prog = () => { let a = 0, b = 0; for (const k of attendus) { a += Math.min(recu[k] || 0, FICHIERS[k]); b += FICHIERS[k]; } return b ? a / b : 1; };
  const M = {};                        // maillages par nom
  const gr = {};                       // groupes
  const add = (g, nom, geom, m, o = {}) => { const me = new THREE.Mesh(geom, m); me.name = nom; me.castShadow = o.ombre !== false; me.receiveShadow = true; me.userData = { nom, ...o }; g.add(me); (M[nom] = M[nom] || []).push(me); return me; };
  const attrs = (g, v = 1) => { const n = g.attributes.position.count; if (!g.attributes.rest) g.setAttribute('rest', g.attributes.position.clone()); if (!g.attributes.ao) g.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(n).fill(v), 1)); for (const k of ['hl', 'hb']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n).fill(-1), 1)); return g; };

  // ---------- cheval : zones, sabots, yeux
  const ZN = Object.keys(Zn), FAM = { m: ZN.map((z, i) => i).filter(i => ZN[i].startsWith('m-')), c: ZN.map((z, i) => i).filter(i => !ZN[i].startsWith('m-')) }, fam = () => scn === 'muscles' ? FAM.m : FAM.c; let DZ = null, corps = null, matCorps = [], matCrins = [], matSabot = [], matOeil;
  function dist(z, x, y, w) { return dSem(Zn[z], x, y, w); }
  function dSem(sem, x, y, w) { let best = 1e9; w = Math.abs(w); for (const s of sem) { let u, v, d, r; if (s[0] === 'h') { const qx = (x - HX[0]) / HSc, qy = (y - HX[1]) / HSc; u = qx * HU[0] + qy * HU[1] - s[1]; v = -qx * HU[1] + qy * HU[0] - s[2]; d = w / HSc - s[3]; r = [s[4], s[5], s[6]]; }
    else { const a = (s[6] || 0) * Math.PI / 180, c = Math.cos(a), k = Math.sin(a), dx = x - s[0], dy = y - s[1]; u = dx * c + dy * k; v = -dx * k + dy * c; d = w - s[2]; r = [s[3], s[4], s[5]]; }
    const q = Math.sqrt((u / r[0]) ** 2 + (v / r[1]) ** 2 + (d / r[2]) ** 2); if (q < best) best = q; } return best; }
  const zoneDe = (x, y, z) => { let b = null, d = 1e9; for (const j of fam()) { const k = ZN[j], q = dist(k, x, y, z); if (q < d) { d = q; b = k; } } return [b, d]; };
  function sabotGeo(cx, z) { const NR = 10, NS = 48, P = [], I = []; for (let r = 0; r <= NR; r++) { const t = r / NR; for (let s = 0; s <= NS; s++) { const a = s / NS * Math.PI * 2, c = Math.cos(a), si = Math.sin(a), heel = cx - .030 - .030 * t, toe = cx + .110 - .062 * t, xc = cx + .030 - .036 * t, w = .0635 - .0115 * t; P.push(c > 0 ? xc + (toe - xc) * c : xc - (xc - heel) * Math.pow(-c, .62), t * (.060 + .050 * (c + 1) / 2) + .0015, z + w * si * (c < 0 ? 1 - .18 * c * c : 1)); } }
    for (let r = 0; r < NR; r++)for (let s = 0; s < NS; s++) { const a = r * (NS + 1) + s, b = a + NS + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
  function poser(g) { attrs(g); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + pose(p.getX(i), p.getY(i), p.getZ(i))); p.needsUpdate = true; return g; }
  async function chargerCheval() { const recs = await lire('cheval'), g = gr.cheval = new THREE.Group();
    for (const r of recs) { const q = r.nom === 'queue', crin = r.nom !== 'corps', m = robeMat(crin, q); (crin ? matCrins : matCorps).push(m); const b = geo(r, true); for (const k of ['bd', 'mt']) b.setAttribute(k, new THREE.BufferAttribute(new Float32Array(b.attributes.position.count).fill(1), 1)); const me = add(g, r.nom, b, m); me.customDepthMaterial = profondeur(q); if (!crin) corps = me; }
    const rs = corps.geometry.attributes.rest.array, n = corps.geometry.attributes.rest.count, h = n / 2; DZ = new Float32Array(h * ZN.length); for (let i = 0; i < h; i++)for (let k = 0; k < ZN.length; k++)DZ[i * ZN.length + k] = dist(ZN[k], rs[i * 3], rs[i * 3 + 1], rs[i * 3 + 2]);
    { const bd = corps.geometry.attributes.bd.array, mt = corps.geometry.attributes.mt.array, z0 = ZN.indexOf('m-0'); for (let i = 0; i < h; i++) { let u = 1e9, v = 1e9, z = -1; for (const j of FAM.m) { const d = DZ[i * ZN.length + j]; if (d < u) { v = u; u = d; z = j; } else if (d < v) v = d; } bd[i] = bd[i + h] = z === z0 ? -1 : (v - u) / Math.max(.6, u + v); mt[i] = mt[i + h] = (z * 7 % 11) / 10; } }
    [[.556, -1, 'sabotA'], [.556, 1, 'sabotA'], [-.672, -1, 'sabotP'], [-.672, 1, 'sabotP']].forEach(([x, s, nm], i) => { const m = brancher(mat('#4b4037', .45)); m.customProgramCacheKey = () => 'sabot'; matSabot.push(m); add(g, nm, poser(sabotGeo(x, s * (x > 0 ? .133 : .138))), m, { i }).customDepthMaterial = profondeur(); });
    matOeil = brancher(new THREE.MeshPhysicalMaterial({ color: '#160c08', roughness: .1, clearcoat: 1 })); for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(.0245, 24, 16), p = tete2(.180, .0005, .0775 * s); e.translate(...p); const c = new Float32Array(e.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3)c.set(p, i); e.setAttribute('rest', new THREE.BufferAttribute(e.attributes.position.array.slice(), 3)); add(g, 'oeil3d', e, matOeil, { ombre: false }); }
    const petit = (nm, x, y, z, r, c) => { const e = new THREE.SphereGeometry(1, 16, 12); e.scale(...r); e.translate(x, y, z); const m = brancher(mat(c, .9)); m.customProgramCacheKey = () => 'sabot'; add(g, nm, poser(e), m, { ombre: false }); return m; };
    for (const s of [-1, 1]) { petit('chataigne', .492, .605, s * .0915, [.013, .027, .008], '#6b5d52'); petit('chataigne', -.757, .515, s * .1155, [.011, .023, .008], '#6b5d52'); matFanon.push(petit('fanonA', .449, .212, s * .133, [.014, .030, .020], '#120e0c'), petit('fanonP', -.779, .212, s * .138, [.014, .030, .020], '#120e0c')); }
    S.add(g); return g; }
  const matFanon = [];
  async function chargerPieces(nom) { const recs = await lire(nom), g = gr[nom] = new THREE.Group(); for (const r of recs) { const b = geo(r, ['selle', 'protections', 'filet', 'licol', 'squelette', 'bride', 'enren', 'bandes'].includes(nom)); b.setAttribute('base', b.attributes.position.clone()); const h = nom === 'selle' || nom === 'filet', me = add(g, r.nom, b, h ? brancher(matPour(r), 2) : matPour(r)); if (h) me.customDepthMaterial = profondeur(2); } S.add(g); return g; }
  async function chargerOutils() { const recs = await lire('outils'), g = gr.outils = new THREE.Group(), pos = { etrille: [-1, -1], bouchon: [0, -1], 'brosse-douce': [1, -1], 'cure-pied': [-1, 0], eponge: [0, 0], peigne: [1, 0], epoussette: [-1, 1], graisse: [0, 1], 'couteau-chaleur': [1, 1] };
    for (const r of recs) { const k = r.nom.split('/')[0], b = geo(r); const me = add(g, k, b, matPour(r)); me.position.set(pos[k][0] * .235, 0, pos[k][1] * .215); } g.scale.setScalar(4); S.add(g); return g; }
  async function chargerMors() { const recs = await lire('mors'), g = gr.mors = new THREE.Group(), pos = { 'mo-anneaux': [-1, 1], 'mo-olives': [0, 1], 'mo-double': [1, 1], 'mo-verdun': [-1, .16], 'mo-baucher': [0, .16], 'mo-aiguilles': [1, .16], 'mo-pelham': [-1, -.86], 'mo-bride': [0, -.86], 'mo-releveur': [1, -.86] };
    for (const r of recs) { const b = geo(r); const me = add(g, r.nom, b, matPour(r)); me.position.set(pos[r.nom][0] * -.300, 0, pos[r.nom][1] * .205); } g.scale.setScalar(4); S.add(g); return g; }
  async function chargerObstacles() { const g = gr.obstacles = new THREE.Group(), O = obstaclesGeo(THREE); for (const id in O) { const m = mat('#fff', .78); m.vertexColors = true; add(g, id, attrs(O[id]), m); } S.add(g); return g; }
  async function chargerPied() { const g = await chargerPieces('pied'); g.scale.setScalar(8.5); return g; }
  const CH = { cheval: chargerCheval, pied: chargerPied, outils: chargerOutils, mors: chargerMors, obstacles: chargerObstacles }; const besoin = nom => cache[nom] || (attendus.add(nom), cache[nom] = (CH[nom] ? CH[nom]() : chargerPieces(nom)).then(g => { g.visible = false; return g; }, e => { delete cache[nom]; attendus.delete(nom); throw e; }));

  // ---------- décors
  const teintes = []; const teinte = (c, m) => { teintes.push([c, m]); m.color.copy(col(c)); return m; };
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const police = "800 150px 'Sofia Sans Condensed', 'Arial Narrow', sans-serif";
  const panneau = l => tex(192, 192, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 26); g.fill(); g.lineWidth = 8; g.strokeStyle = '#16244d'; g.stroke(); g.fillStyle = '#16244d'; g.font = police; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, w / 2, h / 2 + 10); });
  const paysage = decorHaras(THREE, col, maj), ciel = paysage.ciel;
  // Grain de sable et petites irrégularités, partagés entre les différentes carrières.
  let grain;
  function solSable(l, p) {
    if (!grain) {
      grain = tex(384,384,(g,w,h)=>{
        let s=43;
        const rnd=()=> (s = s * 16807 % 2147483647) / 2147483647;
        const a=g.createImageData(w,h);
        for(let i=0;i<a.data.length;i+=4) {
          const k=233+22*rnd()-32*Math.pow(rnd(),6);
          a.data[i]=k; a.data[i+1]=k; a.data[i+2]=k; a.data[i+3]=255;
        }
        g.putImageData(a,0,0);
        for(let i=0;i<2000;i++){
          g.fillStyle=i%2?'#a2815d24':'#ffffff41';g.beginPath();
          g.ellipse(w*rnd(),h*rnd(),1.1+3*rnd(),.5+rnd(),rnd()*3,0,Math.PI*2);g.fill();
        }
      });
      grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
    }
    const geo=new THREE.PlaneGeometry(l,p), uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*l/2.5,uv.getY(i)*p/2.5);
    const m=new THREE.Mesh(geo,teinte('--sable',new THREE.MeshStandardMaterial({map:grain,roughness:.96})));
    m.rotation.x=-Math.PI/2; m.receiveShadow=true; return m;
  }
  function dehors() { const g = new THREE.Group(); g.add(ciel);
    const herbe = new THREE.Mesh(new THREE.CircleGeometry(108, 64), teinte('--herbe', new THREE.MeshLambertMaterial())); herbe.rotation.x = -Math.PI / 2; herbe.position.y = -.03; g.add(herbe);
    const sable=solSable(30,30); sable.position.z=-4; g.add(sable);
    const blanc = teinte('--lice', new THREE.MeshStandardMaterial({ roughness: .7 })), Lx = 15, z0 = -19, z1 = 11, po = []; for (let x = -Lx; x <= Lx + .1; x += 2.5)po.push([x, z0], [x, z1]); for (let z = z0 + 2.4; z < z1; z += 2.4)po.push([-Lx, z], [Lx, z]);
    const pt = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, 1.35, .13), blanc, po.length), m4 = new THREE.Matrix4(); po.forEach((p, i) => { m4.setPosition(p[0], .67, p[1]); pt.setMatrixAt(i, m4); }); g.add(pt);
    for (const y of [.62, 1.18]) for (const [w, d, x, z] of [[Lx * 2, .07, 0, z0], [Lx * 2, .07, 0, z1], [.07, z1 - z0, -Lx, (z0 + z1) / 2], [.07, z1 - z0, Lx, (z0 + z1) / 2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, .13, d), blanc); b.position.set(x, y, z); g.add(b); }
    // Ombre de contact sous le ventre et les sabots.
    const ombre = new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,
      map:tex(96,96,(ctx,w)=>{
        const grad=ctx.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);
        grad.addColorStop(0,'rgba(49,25,11,.58)'); grad.addColorStop(1,'rgba(49,25,11,0)');
        ctx.fillStyle=grad;ctx.fillRect(0,0,w,w);
      })});
    const ombres=new THREE.Group();
    for(const [x,z,l,p] of [[-.08,0,2.4,.95],[.58,-.13,.37,.31],[.45,.13,.37,.31],[-.65,-.14,.37,.31],[-.5,.14,.37,.31]]){
      const o=new THREE.Mesh(new THREE.PlaneGeometry(l,p),ombre);
      o.rotation.x=-Math.PI/2; o.position.set(x,.004,z); ombres.add(o);
    }
    g.add(ombres); g.userData.ombres=ombres;
    S.add(g); return g; }
  const deco = {};
  function studio() { const g = new THREE.Group(), o = new THREE.Mesh(new THREE.CircleGeometry(12, 48), new THREE.ShadowMaterial({ opacity: .20 })); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; g.add(o, paysage.studio); S.add(g); return g; }
  function chevalet() { const g = new THREE.Group(), b = teinte('--bois', new THREE.MeshStandardMaterial({ roughness: .8 })), c = (r, l, p, rx = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 24), b); m.position.set(...p); m.rotation.set(rx, 0, rz); m.castShadow = m.receiveShadow = true; g.add(m); }; c(.155, .52, [.08, 1.335, 0], 0, Math.PI / 2); for (const x of [-.10, .26]) for (const s of [-1, 1]) c(.022, 1.34, [x, .64, s * .20], s * -.27, 0); c(.016, .40, [.08, .42, .255], 0, Math.PI / 2); c(.016, .40, [.08, .42, -.255], 0, Math.PI / 2); S.add(g); return g; }
  function table() { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(3.86, .06, 3.02), teinte('--feutre', new THREE.MeshStandardMaterial({ roughness: .95 }))), b = new THREE.Mesh(new THREE.BoxGeometry(4.06, .05, 3.22), teinte('--bois', new THREE.MeshStandardMaterial({ roughness: .7 }))); m.position.set(0, -.03, .02); b.position.set(0, -.045, .02); m.receiveShadow = b.receiveShadow = true; g.add(m, b); S.add(g); return g; }
  // ---------- piste pour le travail de côté : pare-bottes à droite, traces des pieds au sol
  let trace = null; function piste() { const g = new THREE.Group(), s = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), teinte('--sable', new THREE.MeshStandardMaterial({ roughness: 1 }))); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; g.add(s); const lb = teinte('--lice', new THREE.MeshStandardMaterial({ roughness: .7 })), pb = new THREE.Mesh(new THREE.BoxGeometry(30, .62, .06), lb); pb.position.set(0, .31, .98); pb.castShadow = true; g.add(pb);
    const po = new THREE.InstancedMesh(new THREE.BoxGeometry(.12, .8, .12), teinte('--bois', new THREE.MeshStandardMaterial({ roughness: .8 })), 14); po.position.z = 1.06; po.frustumCulled = false; g.add(po);
    const f = new THREE.RingGeometry(.042, .070, 20, 1, -.95, Math.PI + 1.9); f.rotateX(-Math.PI / 2); f.rotateY(-Math.PI / 2); const pr = new THREE.InstancedMesh(f, new THREE.MeshBasicMaterial({ color: '#fff' }), 32); pr.position.y = .012; pr.frustumCulled = false; g.add(pr); const li = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, .05), teinte('--trait', new THREE.MeshBasicMaterial({ transparent: true, opacity: .5, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.position.y = .004; const h = new THREE.Group(); h.add(m); m.position.x = -3.4; g.add(h); return h; });
    trace = { po, pr, li, cA: new THREE.Color('#ffd02e'), cP: new THREE.Color('#2450c4') }; S.add(g); return g; }
  // ---------- carrière
  const boards = {}; let ruban = null, ligne = null;
  function carriere() { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), teinte('--herbe', new THREE.MeshLambertMaterial())); h.rotation.x = -Math.PI / 2; h.position.y = -.05; g.add(h);
    const s = solSable(20.6,40.6); g.add(s); const b = teinte('--lice', new THREE.MeshStandardMaterial({ roughness: .7 }));
    for (const [w, d, x, z] of [[20.6, .18, 0, -20.3], [8.6, .18, -6, 20.3], [8.6, .18, 6, 20.3], [.18, 40.6, -10.3, 0], [.18, 40.6, 10.3, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .5, d), b); m.position.set(x, .25, z); g.add(m); }
    const mi = new THREE.Mesh(new THREE.PlaneGeometry(.07, 39), teinte('--trait', new THREE.MeshBasicMaterial({ transparent: true, opacity: .35 }))); mi.rotation.x = -Math.PI / 2; mi.position.y = .01; g.add(mi);
    for (const l in LETTRES) { const [x, z] = LETTRES[l], sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: panneau(l), depthTest: false })); sp.scale.setScalar(2.7); sp.position.set(x * 1.21, 1.1, z * 1.09 + (z === 20 ? .4 : 0)); sp.userData = { l, plein: sp.material.map, vide: panneau('?') }; g.add(sp); boards[l] = sp; }
    S.add(g); return g; }
  function tracer(pts) { if (ruban) { gr.arene.remove(ruban); ruban.geometry.dispose(); ruban.material.dispose(); ruban = null; } ligne = null; if (!pts) return maj(); // rééchantillonne puis fabrique un ruban plat
    const L = [0]; for (let i = 1; i < pts.length; i++)L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = L[L.length - 1], n = Math.ceil(tot / .3), q = []; let j = 1; for (let i = 0; i <= n; i++) { const d = tot * i / n; while (j < L.length - 1 && L[j] < d) j++; const k = (d - L[j - 1]) / (L[j] - L[j - 1] || 1); q.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * k, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * k]); }
    const lis = q.map((p, i) => { let x = 0, z = 0, c = 0; for (let k = -3; k <= 3; k++) { const r = q[Math.min(Math.max(i + k, 0), q.length - 1)]; x += r[0]; z += r[1]; c++; } return [x / c, z / c]; }); lis[0] = q[0]; lis[lis.length - 1] = q[q.length - 1];
    const P = [], I = []; lis.forEach((p, i) => { const a = lis[Math.max(i - 1, 0)], b = lis[Math.min(i + 1, lis.length - 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, w = .20; P.push(p[0] - dz / l * w, .03, p[1] + dx / l * w, p[0] + dz / l * w, .03, p[1] - dx / l * w); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); ruban = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col('--rouge'), side: THREE.DoubleSide })); gr.arene.add(ruban); ligne = { p: lis, L: tot, t: 0 }; maj(); }
  // ---------- pastilles des pieds (allures)
  const past = {}, blancSol = new THREE.Color('#fff'); function pastilles() { const g = new THREE.Group(); for (const [k, x, z] of [['AG', .596, -.133], ['AD', .596, .133], ['PG', -.632, -.138], ['PD', -.632, .138]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(.135, 40), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .55, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .008, z * 2.14); m.name = k; g.add(m); const r = new THREE.Mesh(new THREE.RingGeometry(.135, .150, 48), new THREE.MeshBasicMaterial({ color: col('--cobalt') })); r.rotation.x = -Math.PI / 2; r.position.copy(m.position); r.position.y = .009; g.add(r); past[k] = m; } S.add(g); return g; }

  // ---------- vues et caméra
  const VUES = { cheval: { ensemble: [[.24, 1.145, 0], 2.88, 2.80, 0, 6], dessus: [[-.05, 1.30, 0], 2.2, 1.7, -12, 30], sous: [[.05, .98, 0], 1.9, 1.6, 8, -13], poitrail: [[.70, 1.15, 0], 1.3, 1.7, 62, 4], nuque: [[1.05, 2.02, 0], .95, .9, -14, 34], menton: [[1.34, 1.74, 0], .74, .72, 34, -18], fanon: [[-.1, .34, 0], 1.95, .95, -44, 4], tete: [[1.17, 1.92, 0], 1.06, 1.0, 16, 3], dessous: [[1.10, 1.82, 0], .95, .90, 30, -37], ant: [[.52, .62, 0], .95, 1.28, 12, 3], post: [[-.62, .68, 0], 1.0, 1.42, -10, 3], membres: [[-.06, .42, 0], 1.95, 1.0, 0, 5], interne: [[.42, .52, 0], 1.0, 1.15, 50, 2], avant: [[.62, 1.15, 0], 1.5, 2.2, 40, 5], arriere: [[-.45, 1.0, 0], 1.6, 2.1, -40, 6], hero: [[.30, 1.10, 0], 2.95, 2.62, 20, 4], mobile: [[.24, 1.10, 0], 2.92, 2.40, 16, 4], face: [[1.20, 1.92, 0], .92, .98, 64, 8] },
    filet: { ensemble: [[1.08, 1.86, 0], 1.18, 1.02, 14, 3] }, licol: { ensemble: [[1.10, 1.78, 0], 1.18, 1.14, 14, 3] }, selle: { ensemble: [[.08, 1.16, 0], 1.22, 1.26, 22, 14], eclate: [[.02, 1.26, -.12], 1.95, 1.50, 40, 15] },
    pied: { dessous: [[0, 1.25, 0], 1.75, 1.75, 0, 0], cote: [[-.12, .86, 0], 1.75, 1.85, 24, 10], avant: [[-.05, .84, 0], 1.75, 1.85, 58, 10] }, outils: { ensemble: [[0, .1, .02], 2.86, 2.30, 0, 56] }, carriere: { ensemble: [[0, 0, 1.2], 27, 47, 180, 62] }, allures: { ensemble: [[.2, 1.00, 0], 2.7, 2.90, 40, 17] },
    mors: { ensemble: [[0, 0, .02], 4.3, 3.3, 0, 68] }, squelette: { ensemble: [[.24, 1.09, 0], 2.80, 2.30, 0, 6], tete: [[1.12, 1.90, 0], 1.25, 1.05, 12, 3], avant: [[.60, 1.05, 0], 1.6, 2.1, 38, 4], ant: [[.54, .69, 0], .97, 1.50, -12, 4], post: [[-.58, .77, 0], 1.06, 1.68, 12, 4], pied: [[.49, .172, 0], .50, .46, -17, 5], colonne: [[-.055, 1.38, 0], 1.94, 1.26, -9, 15] },
    bride: { ensemble: [[1.12, 1.78, 0], 1.30, 1.10, 16, 3], mors: [[1.31, 1.60, 0], .52, .46, 24, 0], detail: [[1.372, 1.605, 0], .34, .30, 62, 12], bouche: [[1.25, 1.66, 0], .74, .62, 18, 0] },
    enren: { ensemble: [[.62, 1.40, 0], 2.05, 1.95, 24, 4], tete: [[1.14, 1.88, 0], 1.10, 1.02, 22, 4], surfaix: [[.25, 1.25, 0], 1.7, 1.55, 14, 8] }, protec: { ensemble: [[-.08, .52, 0], 2.05, 1.30, 14, 8] },
    aplombs: { 'ap-ant': [[.50, .60, 0], 1.25, 1.42, 0, 1], 'ap-face': [[.60, .62, 0], 1.10, 1.48, 90, 1], 'ap-post': [[-.66, .66, 0], 1.30, 1.55, 0, 1], 'ap-dos': [[-.70, .68, 0], 1.12, 1.62, -90, 1], ensemble: [[.24, 1.09, 0], 2.80, 2.30, 0, 6] },
    pistes: { ensemble: [[.1, .55, -.15], 3.3, 2.7, 56, 46], dessus: [[.28, .55, -.10], 3.7, 2.7, 0, 89], face: [[.3, .95, 0], 2.5, 2.5, 90, 12] }, obstacles: { champ: [[0, .2, 2.8], 16.4, 8.8, 0, 31] } };
  let scn = null, vue = null, elt = null, W = 1, H = 1, vol = null, dec = [0, 0], calme = matchMedia('(prefers-reduced-motion: reduce)');
  const rad = Math.PI / 180;
  function distance(w, h) { const t = Math.tan(cam.fov * rad / 2); return Math.max(h / 2 / t, w / 2 / (t * W / H)); }
  function poserCam([t, w, h, az, el], ms = 0) { const d = distance(w, h), a = az * rad, e = el * rad, T0 = new THREE.Vector3(...t), p = new THREE.Vector3(t[0] + d * Math.sin(a) * Math.cos(e), t[1] + d * Math.sin(e), t[2] - d * Math.cos(a) * Math.cos(e)); ctl.minDistance = d * (scn === 'carriere' ? .5 : .28); ctl.maxDistance = d * 1.35;
    if (!ms || calme.matches) { vol = null; ctl.target.copy(T0); cam.position.copy(p); ctl.update(); return maj(); }
    const s0 = new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), s1 = new THREE.Spherical().setFromVector3(p.clone().sub(T0)); let dt = s1.theta - s0.theta; if (dt > Math.PI) dt -= 2 * Math.PI; if (dt < -Math.PI) dt += 2 * Math.PI; vol = { t0: performance.now(), ms, a: ctl.target.clone(), b: T0, s0, r: s1.radius, ph: s1.phi, dt }; maj(); }
  function voir(v, ms = 650) { vue = v; const o = (VUES[scn] || VUES.cheval)[v] || VUES.cheval[v] || (VUES[scn] || VUES.cheval).ensemble; if (scn === 'pied') tournerPied(v === 'dessous' ? 1 : 0, ms); poserCam(o, ms); }
  // Un geste de rotation ou de zoom reprend immédiatement la main.
  ctl.addEventListener('start', () => { vol = null; });
  let piedT = 0, piedA = null; const qa = new THREE.Quaternion(), qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(97 * rad, 0, 0)));
  function orPied() { const g = gr.pied; g.quaternion.slerpQuaternions(qa, qb, piedT); g.position.set(0, 1.25 * piedT, 0); g.position.y += .09 * (1 - piedT); majOmbre(); }
  function tournerPied(b, ms) { if (!gr.pied) return; if (!ms || calme.matches) { piedT = b; piedA = null; orPied(); } else piedA = { t0: performance.now(), ms, a: piedT, b }; maj(); }

  // ---------- mise en place d'une scène
  const COMP = { cheval: ['cheval'], filet: ['cheval', 'filet'], licol: ['cheval', 'licol'], selle: ['selle'], pied: ['pied'], outils: ['outils'], carriere: ['cheval'], allures: ['cheval'], equiper: ['cheval', 'selle', 'filet', 'licol', 'protections'], mors: ['mors'], squelette: ['cheval', 'squelette'], muscles: ['cheval'], bride: ['cheval', 'bride'], enren: ['cheval', 'selle', 'filet', 'enren'], protec: ['cheval', 'protections', 'bandes'], aplombs: ['cheval'], pistes: ['cheval'], obstacles: ['obstacles'], hero: ['cheval', 'selle', 'filet'] };
  let demande = 0;
  async function scene(nom, o = {}) { const besoins = COMP[nom], n0 = ++demande; await Promise.all(besoins.map(besoin)); if (n0 !== demande) return; const change = scn !== nom; vol = piedA = null; scn = nom; const dh = ['selle', 'pied', 'outils', 'mors', 'squelette', 'bride'].includes(nom);
    if (nom === 'carriere') { gr.arene = gr.arene || carriere(); } else if (nom === 'pistes') deco.piste = deco.piste || piste(); else if (dh) { deco.studio = deco.studio || studio(); if (nom === 'selle') deco.chevalet = deco.chevalet || chevalet(); if (nom === 'mors') deco.table = deco.table || table(); } else deco.dehors = deco.dehors || dehors();
    if (nom === 'allures') gr.pastilles = gr.pastilles || pastilles();
    for (const k in gr) gr[k].visible = besoins.includes(k); if (gr.arene) gr.arene.visible = nom === 'carriere'; if (gr.pastilles) gr.pastilles.visible = nom === 'allures';
    if (deco.studio) deco.studio.visible = dh; if (deco.chevalet) deco.chevalet.visible = nom === 'selle'; if (deco.table) deco.table.visible = nom === 'mors'; if (deco.piste) deco.piste.visible = nom === 'pistes'; if (deco.dehors) { deco.dehors.visible = !dh && nom !== 'carriere' && nom !== 'pistes'; }
    if (deco.dehors) deco.dehors.userData.ombres.visible = !['obstacles','allures','aplombs'].includes(nom);
    if (R3 && !dh && !['carriere','pistes'].includes(nom)) paysage.charger();
    const c = gr.cheval;
    if (c) {
      c.scale.setScalar(nom === 'carriere' ? 2.3 : 1);
      c.position.set(0, 0, 0);
      c.rotation.set(0, 0, 0);
      // Restaurer la pose et la queue avant de choisir la transparence du nouvel atelier.
      aplomb(null, true);
      fantome(nom === 'squelette');
      matCorps.forEach(m => m.userData.u.uEcor.value = nom === 'muscles' ? 1 : 0);
      (M.criniere || []).forEach(m => m.visible = nom !== 'muscles');
    }
    uni.uPli.value.set(0, 0);
    uni.uLat.value.set(0, 0);
    sol.castShadow = nom !== 'carriere';
    cadrerOmbre(nom === 'obstacles' ? 9 : nom === 'mors' ? 2.6 : 2.1);
    allure(null); uni.uIdle.value = nom === 'hero' && !calme.matches && cran < 2 ? 1 : 0; if (nom === 'carriere') { uni.uDyn.value = 1; tracer(null); c.visible = false; } if (nom === 'selle') eclater(0); if (gr.selle && nom !== 'selle') eclater(0);
    if (nom === 'equiper') for (const k of ['selle', 'filet', 'licol', 'protections']) gr[k].children.forEach(m => m.visible = false); else for (const k of ['selle', 'filet', 'licol', 'protections', 'bride', 'squelette', 'obstacles']) if (gr[k]) gr[k].children.forEach(m => m.visible = true);
    if (nom === 'pied') ferrer(false); eteindre(); theme(); ctl.maxPolarAngle = nom === 'carriere' ? 1.25 : dh ? Math.PI * .6 : Math.PI * .75; decaler(...(o.dec || [0, 0])); if (o.vue !== false) voir(o.vue || (nom === 'pied' ? 'dessous' : 'ensemble'), change ? 0 : 500); majOmbre(); }
  // ---------- réglages propres aux ateliers des Galops 4 à 7
  let demi = 0; function cadrerOmbre(d) { if (d === demi) return; demi = d; Object.assign(sol.shadow.camera, d > 5 ? { left: -d, right: d, top: d * .9, bottom: -d * .7, far: 40 } : { left: -d, right: d, top: 2.5, bottom: -Math.max(1.8, d * .8), far: 13 }); sol.position.set(2.4, 4.4, -3.6).multiplyScalar(d > 5 ? 3 : 1); sol.shadow.camera.updateProjectionMatrix(); majOmbre(); }
  let fant = false;
  function fantome(b) {
    if (b === fant) return;
    fant = b;
    // Sabots, fanons, châtaignes et yeux suivent aussi la silhouette.
    for (const me of gr.cheval.children) {
      const m = me.material;
      m.transparent = b;
      m.depthWrite = !b;
      if (m.userData.u?.uFant) m.userData.u.uFant.value = b ? 1 : 0;
      else m.opacity = b ? .13 : 1;
      m.needsUpdate = true;
      me.castShadow = !b && me.userData.ombre !== false;
      me.renderOrder = b ? 2 : 0;
    }
  }
  function silhouette(visible) {
    if (scn !== 'squelette') return;
    gr.cheval.visible = visible;
    maj();
  }
  // montre une seule pièce, avec le matériel qui l'accompagne
  function isoler(p) { if (scn === 'enren') { const a = AVEC[p.id]; gr.enren.children.forEach(m => m.visible = p.m.includes(m.name) || a.includes(m.name)); gr.selle.children.forEach(m => m.visible = a.includes('selle')); gr.filet.children.forEach(m => m.visible = a.includes('filet') || a.includes('filet-court') && m.name !== 'renes'); } if (scn === 'protec') for (const g of [gr.protections, gr.bandes]) g.children.forEach(m => m.visible = p.m.includes(m.name)); majOmbre(); }
  function detailler(b) { gr.cheval.visible = !b; const l = ['b-canon', 'b-branche-sup', 'b-branche-inf', 'b-anneau', 'b-crochet', 'b-gourmette']; gr.bride.children.forEach(m => m.visible = !b || l.includes(m.name)); majOmbre(); }
  // un obstacle seul au centre, ou six dans le champ
  function disposer(ids) { const haut = W / H < 1.12; VUES.obstacles.champ = haut ? [[0, .1, 1.4], 11.0, 11.6, 0, 42] : [[0, .2, 2.8], 16.4, 8.8, 0, 31]; gr.obstacles.children.forEach(m => { const i = ids.indexOf(m.name), o = OBSTACLES.find(x => x.id === m.name); m.visible = i >= 0; if (i < 0) return; if (ids.length === 1) { m.scale.setScalar(1); m.position.set(0, .002, 0); m.rotation.y = 0; } else { const k = Math.min(1, 4.7 / o.w); m.scale.setScalar(k); haut ? m.position.set(i % 2 ? -2.75 : 2.75, .002, [-3.6, 2.0, 7.8][i >> 1]) : m.position.set([5.5, 0, -5.5][i % 3], .002, i < 3 ? 0 : 6.8); m.rotation.y = -Math.min(o.az, 50) * rad; } m.updateMatrixWorld(); });
    if (ids.length === 1) { const o = OBSTACLES.find(x => x.id === ids[0]); VUES.obstacles.seul = [[0, o.w > 6 ? .6 : .7, 0], o.w, o.w * .62, o.az, o.w > 6 ? 24 : 15]; } for (const k in anc) if (k.startsWith('obstacles:')) delete anc[k]; majOmbre(); }
  // aplombs : on part du membre au repos, d'aplomb, et on le déforme
  let apl = null; const fils = new THREE.Group(); S.add(fils);
  function deformer(d, x, y, z) { const F = x > 0, s = Math.sign(z) || 1; if (!d || (F ? 1 : 0) !== d.a) return [0, 0, 0]; const yA = F ? 1.02 : 1.16, m = F ? sm(.22, .40, x) * (1 - sm(.74, .92, x)) : 1 - sm(-.44, -.22, x); if (y > yA + .02 || !m) return [0, 0, 0]; const h = Math.max(0, yA - y), hh = h * h / (h + .10); let X = 0, Y = 0, Z = 0; const yj = F ? .50 : .60, yb = .238;
    const tente = y > yj ? sm(yA, yj, y) : sm(yb - .02, yj, y); if (d.ci) X += d.ci * hh; if (d.cz) Z += s * d.cz * hh; if (d.gx) X += d.gx * tente; if (d.gz) Z += s * d.gz * tente; if (d.b) { const q = Math.max(0, yj + .02 - y); X += d.b * q * q / (q + .06); }
    if (d.j) { const u = 1 - sm(.105, .235, y); X += d.j * .078 * u; Y -= d.j * .036 * (1 - u) * (1 - sm(.24, .62, y)); }
    if (d.p) { const w = 1 - sm(.225, .52, y) * .72 - sm(.52, .95, y) * .28, a = d.p * rad * w * s, cx = F ? .500 : -.726, cz = s * (F ? .133 : .138), c = Math.cos(a), k = Math.sin(a), dx = x - cx, dz = z - cz; X += dx * c - dz * k - dx; Z += dx * k + dz * c - dz; }
    return [X * m, Y * m, Z * m]; }
  function aplomb(d, sortie) { if (!gr.cheval || (sortie && !apl)) return; apl = sortie ? null : d || {}; for (const me of gr.cheval.children) { const g = me.geometry, p = g.attributes.position, n = g.attributes.normal; if (me.name === 'queue') { me.material.transparent = !sortie && vue === 'ap-dos'; if (sortie) me.material.opacity = 1; continue; } if (!g.attributes.rest || ['criniere', 'toupet', 'oeil3d'].includes(me.name)) continue; const r = g.attributes.rest.array; if (!g.userData.p0) { g.userData.p0 = p.array.slice(); g.userData.n0 = n.array.slice(); } if (sortie) { p.array.set(g.userData.p0); n.array.set(g.userData.n0); } else { for (let i = 0; i < p.count; i++) { const x = r[i * 3], y = r[i * 3 + 1], z = r[i * 3 + 2]; if (y > 1.2) continue; const q = deformer(d, x, y, z); p.array[i * 3] = x + q[0]; p.array[i * 3 + 1] = y + q[1]; p.array[i * 3 + 2] = z + q[2]; } g.computeVertexNormals(); const N = n.array, N0 = g.userData.n0; for (let i = 0; i < p.count; i++) if (r[i * 3 + 1] > .95) N.set(N0.subarray(i * 3, i * 3 + 3), i * 3); } p.needsUpdate = n.needsUpdate = true; g.computeBoundingSphere(); }
    if (sortie) fils.visible = false; majOmbre(); }
  // fils à plomb : la verticale de référence selon la vue
  function plomb(v) {
    for (const f of fils.children) f.geometry.dispose();
    fils.children[0]?.material.dispose();
    fils.clear(); fils.visible = true; const L = { 'ap-ant': [[.505, 1.32, -.32]], 'ap-post': [[-.812, 1.27, -.30]], 'ap-face': [[.86, 1.16, -.148], [.86, 1.16, .148]], 'ap-dos': [[-.93, 1.24, -.142], [-.93, 1.24, .142]] }[v] || []; const m = new THREE.MeshBasicMaterial({ color: col('--rouge') }); for (const [x, y, z] of L) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.0034, .0034, y - .03, 6), m); c.position.set(x, (y + .03) / 2, z); const b = new THREE.Mesh(new THREE.ConeGeometry(.013, .045, 12), m); b.rotation.x = Math.PI; b.position.set(x, .026, z); const h = new THREE.Mesh(new THREE.SphereGeometry(.010, 12, 10), m); h.position.set(x, y, z); fils.add(c, b, h); } const q = (M.queue || [])[0]; if (q) { q.material.transparent = v === 'ap-dos'; q.material.opacity = v === 'ap-dos' ? .28 : 1; q.material.needsUpdate = true; } maj(); }
  // travail de côté : courbure, orientation et direction ; on calcule la trace de chaque pied
  const COINS = [[.556, -.133], [.556, .133], [-.672, -.138], [-.672, .138]]; let pis = null;
  const ligneDos = (x, k, n) => { k = Math.abs(k) < 1e-3 ? 1e-3 : k; n = Math.abs(n) < 1e-3 ? 1e-3 : n; const a = Math.min(.62, Math.max(-.62, x)), b = Math.min(.42, Math.max(0, x - .62)), t = k * a, u = t + n * b; return [Math.sin(t) / k + Math.min(x + .62, 0) * Math.cos(t) + (Math.sin(u) - Math.sin(t)) / n, -(1 - Math.cos(t)) / k - Math.min(x + .62, 0) * Math.sin(t) + (Math.cos(u) - Math.cos(t)) / n, u]; };
  const solPied = (o, i, y = o.y) => { const [x, z] = COINS[i], c = ligneDos(x, o.k, o.n), X = c[0] + z * Math.sin(c[2]), Z = c[1] + z * Math.cos(c[2]), a = y * rad; return [X * Math.cos(a) + Z * Math.sin(a), -X * Math.sin(a) + Z * Math.cos(a), c[2]]; };
  function marcheDeCote(o, v = .42) { if (o.id === 'epaule-dedans') { let a = 4, b = 34; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; solPied(o, 1, m)[1] > solPied(o, 2, m)[1] ? a = m : b = m; } o = { ...o, y: (a + b) / 2 }; }
    const c = gr.cheval, r = o.r * rad, G = COINS.map((_, i) => solPied(o, i)), D = [Math.cos(r), -Math.sin(r)], nd = [Math.sin(r), Math.cos(r)], cap = i => o.y * rad + G[i][2]; uni.uPli.value.set(o.k, o.n); uni.uLat.value.set(-Math.tan(r - cap(0)), -Math.tan(r - cap(2))); c.rotation.y = o.y * rad; const dec = -.13 - G.reduce((s, g) => s + g[1], 0) / 4; c.position.set(0, 0, dec); G.forEach(g => g[1] += dec); pis = { o, G, D }; if (!al || al.v !== v || al.a !== ALLURES[1]) allure(ALLURES[1], v);
    const W_ = G.map(g => g[0] * nd[0] + g[1] * nd[1]), u = []; W_.forEach(w => { if (!u.some(q => Math.abs(q - w) < .035)) u.push(w); }); u.sort((a, b) => b - a); trace.li.forEach((l, i) => { l.visible = i < u.length; if (l.visible) { l.position.set(nd[0] * u[i], 0, nd[1] * u[i]); l.rotation.y = r; } }); majOmbre(); return u.length; }
  function traces() { const { a, c } = al, { G, D, o } = pis, n = a.temps.length, m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s1 = new THREE.Vector3(1, 1, 1), s0 = new THREE.Vector3(0, 0, 0), p = new THREE.Vector3(), dep = a.amp * 1.02, vit = 2 * dep / a.duty; let k = 0;
    ORD.forEach((nm, i) => { const ph = a.temps.findIndex(t => t.includes(nm)) / n, tau = (c - ph + 1) % 1; e.set(0, o.y * rad + G[i][2], 0); q.setFromEuler(e); for (let j = 0; j < 8; j++) { const d = dep - vit * (tau + j), on = d > -7; p.set(G[i][0] + D[0] * d, 0, G[i][1] + D[1] * d); m4.compose(p, q, on ? s1 : s0); trace.pr.setMatrixAt(k, m4); trace.pr.setColorAt(k, i < 2 ? trace.cA : trace.cP); k++; } }); trace.pr.instanceMatrix.needsUpdate = true; trace.pr.instanceColor.needsUpdate = true;
    al.av = ((al.av || 0) + al.dt * vit / a.cyc * D[0]) % 2.2; for (let i = 0; i < 14; i++) { m4.makeTranslation(-14 + i * 2.2 - al.av, .4, 0); trace.po.setMatrixAt(i, m4); } trace.po.instanceMatrix.needsUpdate = true; }
  function ferrer(b) { for (const k of ['fer', 'clous']) (M[k] || []).forEach(m => m.visible = b); majOmbre(); }
  let ecl = 0; function eclater(t) { ecl = t; if (!gr.selle) return; for (const m of gr.selle.children) { const e = ECLATE[m.name] || [0, 0, 0], g = m.geometry, b = g.attributes.base.array, p = g.attributes.position.array, r = g.attributes.rest.array; for (let i = 0; i < p.length; i += 3) { p[i] = b[i] + e[2] * t; p[i + 1] = b[i + 1] + e[1] * t; p[i + 2] = b[i + 2] + e[0] * t * Math.sign(r[i + 2]) * (Math.abs(r[i + 2]) < .001 ? 0 : 1); } g.attributes.position.needsUpdate = true; g.computeBoundingSphere(); } majOmbre(); }
  function robe(id, face, sock) { const r = ROBES.find(x => x.id === id) || ROBES[0]; for (const m of matCorps) { const u = m.userData.u; u.uBody.value.set(r.b); u.uPts.value.set(r.p); u.uAlt.value.set(r.a || '#fff'); u.uMode.value = r.mode || 0; u.uPtsK.value = r.k ?? 1; u.uRaie.value = r.raie ? .85 : 0; u.uFace.value.set(...(r.rose ? [0, 0, 0, .06] : face || [0, 0, 0, 0])); u.uSock.value.set(...(sock || [0, 0, 0, 0])); }
    matCrins.forEach(m => { const u = m.userData.u; u.uBody.value.set(r.c); u.uAlt.value.set(r.a || '#fff'); u.uMode.value = r.mode === 3 ? 0 : r.mode === 1 ? 2 : 0; }); matSabot.forEach((m, i) => m.color.set((sock || [])[i] > 0 || r.k === 0 ? '#b59f84' : '#4b4037')); matFanon.forEach((m, i) => m.color.set((sock || [0, 0, 0, 0])[[0, 2, 1, 3][i]] > .2 ? '#e9e6e0' : r.p)); if (matOeil) matOeil.color.set(r.oeil || '#160c08'); maj(); }
  function tapis(c) { (M.tapis || []).forEach(m => m.material.color.set(c)); maj(); }

  // ---------- surbrillance
  function remplir(nom, k, v) { for (const m of M[nom] || []) { const a = m.geometry.attributes[k]; if (!a) continue; if (typeof v === 'function') { const r = m.geometry.attributes.rest.array; for (let i = 0; i < a.count; i++)a.array[i] = v({ x: r[i * 3], y: r[i * 3 + 1], z: r[i * 3 + 2] }); } else a.array.fill(v); a.needsUpdate = true; } }
  function eteindre() { for (const n in M) for (const k of ['hl', 'hb']) remplir(n, k, -1); for (const k in past) { past[k].material.color.set('#fff'); past[k].material.opacity = .55; } maj(); }
  // zones du cheval : iso-ligne nette entre la zone et ses voisines
  function allumerZones(zs, k = 'hl') { const set = new Set(zs), nz = ZN.length, fm = fam(), a = corps.geometry.attributes[k], h = a.count / 2; const on = ZN.map(z => set.has(z)), any = on.some(Boolean); for (let i = 0; i < h; i++) { let u = 1e9, v = 1e9; if (any) for (const j of fm) { const d = DZ[i * nz + j]; if (on[j]) { if (d < u) u = d; } else if (d < v) v = d; } a.array[i] = a.array[i + h] = any ? v - u : -1; } a.needsUpdate = true; for (const n of ['criniere', 'toupet', 'queue', 'sabotA', 'sabotP', 'chataigne', 'fanonA', 'fanonP']) if (set.has(n)) remplir(n, k, 1); maj(); }
  function allumer(p, k = 'hl') { if (!p) return; if (p.z) return allumerZones(p.z, k); for (const m of p.m) remplir(m, k, p.f || 1); if (p.id === 'fer' || p.id === 'clous') ferrer(true); maj(); }

  // ---------- pointage
  const rc = new THREE.Raycaster(), nd = new THREE.Vector2();
  function rayon(cx, cy) { const b = cv.getBoundingClientRect(); nd.set((cx - b.left) / b.width * 2 - 1, -((cy - b.top) / b.height) * 2 + 1); rc.setFromCamera(nd, cam); }
  const visibles = g => g ? g.children.filter(m => m.visible && m.isMesh) : [];
  function reposDe(h) { const g = h.object.geometry, r = g.attributes.rest, p = g.attributes.position, f = h.face, l = h.object.worldToLocal(h.point.clone()), A = new THREE.Vector3().fromBufferAttribute(p, f.a), B = new THREE.Vector3().fromBufferAttribute(p, f.b), C = new THREE.Vector3().fromBufferAttribute(p, f.c), bc = new THREE.Vector3(); THREE.Triangle.getBarycoord(l, A, B, C, bc); const o = new THREE.Vector3(); [[f.a, bc.x], [f.b, bc.y], [f.c, bc.z]].forEach(([i, w]) => o.addScaledVector(new THREE.Vector3().fromBufferAttribute(r, i), w)); return o; }
  // pièce fine manquée de peu : le sommet le plus proche à l'écran
  function voisin(g, cx, cy, px) { const b = cv.getBoundingClientRect(), X = cx - b.left, Y = cy - b.top; let bd = px, r = null; for (const m of visibles(g)) { const P = m.geometry.attributes.position, R = m.geometry.attributes.rest; for (let i = 0; i < P.count; i += 3) { tmp.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); tmp.project(cam); if (Math.abs(tmp.z) > 1) continue; const d = Math.hypot((tmp.x + 1) / 2 * b.width - X, (1 - tmp.y) / 2 * b.height - Y); if (d < bd) { bd = d; r = { piece: m.name, repos: new THREE.Vector3().fromBufferAttribute(R, i), point: new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld) }; } } } return r; }
  // renvoie { zone, repos } sur le cheval, ou { piece, repos } sur le matériel
  function toucher(cx, cy, exact = false) { rayon(cx, cy); if (scn === 'carriere') { const h = rc.intersectObjects(Object.values(boards), false)[0]; return h ? { lettre: h.object.userData.l } : null; } if (scn === 'allures') {
      // La légende et la pastille correspondent au même pied. Sur téléphone,
      // garder une marge sous le doigt, sans attribuer un pied au hasard.
      for (const p of pins) if (p.pied && !p.el.hidden && p.el.firstElementChild) {
        const r = p.el.firstElementChild.getBoundingClientRect();
        if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) return { pied: p.pied };
      }
      const h = rc.intersectObjects(Object.values(past), false)[0];
      if (h) return { pied: h.object.name };
      if (exact) return null;
      const r = cv.getBoundingClientRect();
      let d = 20, pied = null;
      for (const p of pins) if (p.pied && !p.el.hidden) {
        const dp = Math.hypot(cx - r.left - p.x, cy - r.top - p.y);
        if (dp < d) { d = dp; pied = p.pied; }
      }
      return pied ? { pied } : null;
    }
    const g = ['selle', 'pied', 'outils', 'filet', 'licol', 'mors', 'squelette', 'bride', 'obstacles'].includes(scn) ? gr[scn] : null;
    if (g) { const hs = rc.intersectObjects(visibles(g), false); if (hs.length) return { piece: hs[0].object.name, repos: reposDe(hs[0]), point: hs[0].point }; if (exact) return null; if (scn === 'mors' || scn === 'squelette' || scn === 'bride') { const p = voisin(g, cx, cy, scn === 'mors' ? 26 : scn === 'squelette' ? 10 : 15); if (p) return p; if (scn === 'bride' && gr.cheval.visible) { const h = rc.intersectObjects(visibles(gr.cheval), false)[0]; return h ? { hors: true, point: h.point } : null; } return null; } if (scn === 'filet' || scn === 'licol') { const h = rc.intersectObjects(visibles(gr.cheval), false)[0]; if (!h) return null; const l = h.point; let bd = .03, bn = null; for (const m of g.children) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { const d = Math.hypot(p.getX(i) - l.x, p.getY(i) - l.y, p.getZ(i) - l.z); if (d < bd) { bd = d; bn = m.name; } } } return bn ? { piece: bn, repos: l, point: l } : { hors: true, point: l }; } return null; }
    const h = rc.intersectObjects(visibles(gr.cheval), false)[0]; if (!h) return null; const n = h.object.name; if (n === 'corps') { const r = reposDe(h), [z, d] = zoneDe(r.x, r.y, r.z); return { zone: z, d, repos: r, point: h.point }; } return { zone: n === 'oeil3d' ? 'oeil' : n, repos: reposDe(h), point: h.point }; }

  // ---------- ancres et étiquettes
  const anc = {}; const tmp = new THREE.Vector3(), tn = new THREE.Vector3();
  function ancres(p) { const AF = { sternum: q => .006 - Math.abs(q.x - .19), lombaires: q => .006 - Math.abs(q.x + .227), tapis: q => -.15 - q.x, sangle: q => 1.06 - q.y, 'l-longe': q => 1.35 - q.y, 'b-renes-filet': q => Math.min(q.x - 1.12, 1.30 - q.x), 'b-renes-bride': q => Math.min(q.x - 1.12, 1.30 - q.x), 'b-montant-bride': q => q.x - 1.17, 'b-montant-filet': q => q.x - 1.17, 'b-filet': q => q.x - 1.367, 'e-martingale-anneaux': q => .01 - Math.abs(q.z), 'e-gogue': q => 1.40 - q.y, 'e-chambon': q => 1.80 - q.y }, dehors = ['pince', 'mamelles', 'paroi', 'pied-couronne'].includes(p.id); const cle = scn + ':' + (p.id || p) + ':' + (scn === 'selle' ? ecl : 0); if (anc[cle]) return anc[cle]; const out = [];
    const deMesh = (m, f) => { const P = m.geometry.attributes.position, N = m.geometry.attributes.normal, r = m.geometry.attributes.rest; for (const s of [-1, 1]) { let c = [0, 0, 0], n = 0; for (let i = 0; i < P.count; i++) { if (r.getZ(i) * s < -.0005) continue; if (f && f({ x: r.getX(i), y: r.getY(i), z: r.getZ(i) }) < 0) continue; c[0] += P.getX(i); c[1] += P.getY(i); c[2] += P.getZ(i); n++; } if (!n) continue; c = c.map(v => v / n); let b = -1, bd = 1e9; for (let i = 0; i < P.count; i++) { if (r.getZ(i) * s < -.0005) continue; if (f && f({ x: r.getX(i), y: r.getY(i), z: r.getZ(i) }) < 0) continue; const nz = N.getZ(i) * s * (p.id === 'chataigne' ? -2 : 1), d = Math.hypot(P.getX(i) - c[0], P.getY(i) - c[1], (P.getZ(i) - c[2]) * .4) - (scn === 'pied' || scn === 'outils' ? 0 : nz * .03) - (scn !== 'pied' ? 0 : dehors ? (N.getX(i) * (P.getX(i) - .004) + N.getZ(i) * P.getZ(i)) / (Math.hypot(P.getX(i) - .004, P.getZ(i)) + 1e-4) * .05 : -N.getY(i) * .04) - (scn === 'outils' ? N.getY(i) * .03 : scn === 'obstacles' ? N.getY(i) * .8 : 0); if (d < bd) { bd = d; b = i; } } out.push({ m, p: new THREE.Vector3().fromBufferAttribute(P, b), n: new THREE.Vector3().fromBufferAttribute(N, b) }); } };
    // plusieurs ancres par zone, orientées dans des directions différentes : on garde ensuite celle qui fait face
    const zone = sem => { const P = corps.geometry.attributes.position, N = corps.geometry.attributes.normal, R = corps.geometry.attributes.rest, h = P.count / 2, ds = new Float32Array(h); for (let i = 0; i < h; i++) ds[i] = dSem(sem, R.getX(i), R.getY(i), R.getZ(i)); for (const [a, c, e] of [[0, 0, 1], [.6, 0, .8], [-.6, 0, .8], [0, .7, .7], [0, -.7, .7], [.95, 0, .3], [-.95, 0, .3], [0, 1, 0], [0, -1, 0]]) { let b = 0, bd = 1e9; for (let i = 0; i < h; i++) { if (ds[i] > 1.1) continue; const d = ds[i] - .75 * (N.getX(i) * a + N.getY(i) * c + N.getZ(i) * e); if (d < bd) { bd = d; b = i; } } for (const i of [b, b + h]) out.push({ m: corps, d: ds[b], p: new THREE.Vector3().fromBufferAttribute(P, i), n: new THREE.Vector3().fromBufferAttribute(N, i) }); } };
    if (p.z) { const z = p.z[0]; if (Zn[z] && p.id !== 'tete') { zone(p.id === 'gorge' ? [[1.0,1.79,.059,.022,.030,.024]] : p.id === 'mu-flechisseurs' ? [[.448,.795,.195,.026,.13,.06]] : p.id === 'front' ? [['h', .158, .060, 0, .045, .045, .05]] : Zn[z]); if (['canon', 'boulet', 'paturon', 'couronne', 'tendon', 'fanon'].includes(p.id)) zone(Zn[p.z[1]]); } else if (p.id === 'tete') { return ancres({ id: 'tete*', z: ['joue'] }); } else for (const m of M[z] || []) deMesh(m); } else for (const m of (M[p.m[0]] || [])) deMesh(m, p.id === 'quartiers' ? q => Math.min(p.f(q), .006 - q.y, .01 - Math.abs(q.x)) : p.f || AF[p.id]);
    return anc[cle] = out; }
  // meilleure ancre visible : position écran + orientation
  function ecran(p, impact) {
    let best = null;
    for (const a of ancres(p)) {
      tmp.copy(a.p).applyMatrix4(a.m.matrixWorld);
      tn.copy(a.n).transformDirection(a.m.matrixWorld);
      const f = tn.dot(rcv.copy(cam.position).sub(tmp).normalize());
      let q = f - .45 * (a.d || 0) + (a === p._a ? .08 : 0);
      if (scn === 'squelette') {
        // Les phalanges portent le même nom aux quatre pieds. Privilégier
        // le membre touché, mais jamais un pied en dehors de la vue.
        if (impact) q -= Math.min(1.6, tmp.distanceTo(impact) * 2);
        rcv.copy(tmp).project(cam);
        if (Math.abs(rcv.x) > .99 || Math.abs(rcv.y) > .99 || Math.abs(rcv.z) > 1) q -= 6;
      }
      if (!best || q > best.q) best = { q, f, a, x: tmp.x, y: tmp.y, z: tmp.z };
    }
    if (!best) return null;
    p._a = best.a;
    tmp.set(best.x, best.y, best.z).project(cam);
    return { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, f: best.f, w: [best.x, best.y, best.z] };
  }
  const rcv = new THREE.Vector3(), couche = document.createElement('div'); couche.className = 'pins'; let pins = [];
  function epingler(l) { couche.replaceChildren(...l.map(p => p.el)); pins = l; maj(); }
  function placerPins() { for (const p of pins) { let e; if (p.lettre) { tmp.copy(boards[p.lettre].position).project(cam); e = { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, f: 1 }; } else if (p.pied) { tmp.copy(past[p.pied].position).project(cam); e = { x: (tmp.x + 1) / 2 * W, y: (1 - tmp.y) / 2 * H, f: 1 }; } else e = ecran(p.part, p.impact);
      if (!e) { p.el.hidden = true; continue; }
      p.el.hidden = false;
      if (p.el.classList.contains('nom')) {
        const half = p.el.firstElementChild.offsetWidth / 2 + 5;
        const x = Math.max(half, Math.min(W - half, e.x));
        p.el.style.setProperty('--decalage', (x - e.x).toFixed(1) + 'px');
        p.el.classList.toggle('dessous', e.y < 68);
        p.el.hidden = e.x < 0 || e.y < 0 || e.x > W || e.y > H;
      }
      p.x = e.x; p.y = e.y; p.f = e.f; p.el.style.transform = `translate(${e.x.toFixed(1)}px,${e.y.toFixed(1)}px)`; p.el.classList.toggle('dos', e.f < .02 && !p.libre); } }

  // ---------- allures
  let al = null; const battre = []; const lisse = x => x * x * (3 - 2 * x);
  const ORD = ['AG', 'AD', 'PG', 'PD'];
  function allure(a, v = 1) {
    uni.uDyn.value = a || scn === 'carriere' ? 1 : 0;
    if (!a) {
      al = null;
      uni.uL.value.forEach(l => l.set(0, 0, 0));
      uni.uBob.value.set(0, 0, 0);
      majOmbre();
      return;
    }
    // Une seule horloge pour la lecture, les contacts au sol et le pas à pas.
    // Au galop, la dernière partie du cycle est réservée à la suspension.
    const intervalle = (a.id.startsWith('galop') ? .66 : 1) / a.temps.length;
    const phases = {};
    a.temps.forEach((g, i) => g.forEach(p => phases[p] = i * intervalle));
    al = { a, v, t: 0, dt: 0, c: 0, pause: false, temps: 0, intervalle, phases };
    placerAllure(0, 0, true);
    majOmbre();
  }
  function vitesseAllure(v) {
    if (al && Number.isFinite(v) && v > 0) al.v = v;
  }
  function pauseAllure(pause = true) {
    if (al) al.pause = !!pause;
  }
  function tempsAllure(i) {
    if (!al || !Number.isInteger(i)) return;
    const n = al.a.temps.length, temps = ((i % n) + n) % n;
    al.pause = true;
    al.dt = 0;
    const c = temps * al.intervalle;
    al.t = c * al.a.cyc;
    placerAllure(c, temps, true);
    majOmbre();
  }
  function pasAllure(dt) {
    al.dt = dt * al.v;
    al.t += al.dt;
    const c = (al.t / al.a.cyc) % 1;
    const temps = Math.min(al.a.temps.length - 1, Math.floor(c / al.intervalle));
    placerAllure(c, temps, temps !== al.temps);
  }
  function placerAllure(c, temps, annoncer) {
    const { a, phases } = al;
    al.c = c;
    al.temps = temps;
    const groupe = a.temps[temps];
    ORD.forEach((p, i) => {
      const s = (c - phases[p] + 1) % 1, L = uni.uL.value[i], F = i < 2;
      const am = a.amp * (F ? 1 : .92);
      if (s < a.duty) {
        L.set(am * (1 - 2 * s / a.duty), 0, 0);
      } else {
        const u = (s - a.duty) / (1 - a.duty);
        const f = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.12)), 1.3);
        const K = a.id === 'pas' ? .72 : a.id === 'reculer' ? .5 : a.id === 'amble' ? .80 : .98;
        L.set(-am * Math.cos(Math.PI * lisse(u)), F ? -K * f : K * .62 * f, -.75 * f);
      }
      if (scn === 'allures' && past[p]) {
        const on = s < a.duty, m = past[p].material;
        m.color.copy(on ? HL.value : blancSol);
        m.opacity = on ? 1 - .45 * s / a.duty : .35;
      }
    });
    if (annoncer && scn === 'allures') {
      for (const p of pins) if (p.pied) p.el.classList.toggle('juste', groupe.includes(p.pied));
      battre.forEach(f => f(temps, groupe));
    }
    const B = uni.uBob.value, w = 2 * Math.PI; if (a.id === 'pas') B.set(-.008 + .006 * Math.cos(w * 2 * c), 0, .05 * Math.sin(w * 2 * c + .6)); else if (a.id === 'amble') B.set(.012 * Math.cos(w * 2 * (c - .47)), 0, .02 * Math.sin(w * 2 * c)); else if (a.id === 'trot') B.set(.026 * Math.cos(w * 2 * (c - .47)), 0, .012 * Math.sin(w * 2 * c)); else if (a.id === 'reculer') B.set(0, 0, -.03); else B.set(.035 * Math.cos(w * (c - .88)), .055 * Math.sin(w * (c - .10)), -.07 * Math.sin(w * (c - .02))); ombre = true; }
  function marcher(dt) { const l = ligne; if (!l || !l.on) return; l.t += dt * 6.2; const d = Math.min(l.t, l.L), i = Math.min(Math.floor(d / l.L * (l.p.length - 1)), l.p.length - 2), k = d / l.L * (l.p.length - 1) - i, a = l.p[i], b = l.p[i + 1], g = gr.cheval; g.visible = true; g.position.set(a[0] + (b[0] - a[0]) * k, 0, a[1] + (b[1] - a[1]) * k); const q = l.p[Math.min(i + 3, l.p.length - 1)], dx = q[0] - g.position.x, dz = q[1] - g.position.z; if (Math.hypot(dx, dz) > .05) g.rotation.y = Math.atan2(-dz, dx); ruban.geometry.setDrawRange(0, Math.max(0, i) * 6); if (l.t >= l.L) { if (l.t > l.L + 7) { if (l.boucle) l.t = 0; else { l.on = false; allure(null); uni.uDyn.value = 1; ruban.geometry.setDrawRange(0, Infinity); } } } }
  function figure(f, boucle = true) { tracer(f ? f.pts : null); gr.cheval.visible = !!f; if (f) { ligne.on = !calme.matches; ligne.boucle = boucle; if (calme.matches) { gr.cheval.visible = false; } else allure(ALLURES[1], .8); } }
  function lettres(m) { for (const l in boards) { const b = boards[l]; b.material.map = m && m[l] === false ? b.userData.vide : b.userData.plein; b.material.color.set(m && typeof m[l] === 'string' ? m[l] : '#fff'); b.material.needsUpdate = true; } maj(); }

  // ---------- thème, taille, boucle
  function theme() { const n = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark'; for (const [c, m] of teintes) m.color.copy(col(c)); paysage.teindre(n); S.background = col('--studio'); hemi.intensity = n ? 1.16 : 1.53; hemi.color.set(n ? '#a9bfe8' : '#f4f9ff'); sol.intensity = n ? 2.1 : 2.58; sol.color.set(n ? '#cfdcff' : '#ffebcf'); S.environmentIntensity = n ? .22 : .32;
    majOmbre(); }
  function decaler(x, y) { dec = [x, y]; if (x || y) cam.setViewOffset(W, H, -x * W, y * H, W, H); else cam.clearViewOffset(); maj(); }
  function taille() { if (!elt) return; const r = elt.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; const W0 = W, H0 = H; W = Math.round(r.width); H = Math.round(r.height); (R3 || secours).setSize(W, H, false); cam.aspect = W / H; decaler(...dec); cam.updateProjectionMatrix();
    if (scn && Math.abs(W0 / H0 - W / H) > .02) voir(vue, 0); maj(); }
  const obsTaille = new ResizeObserver(taille); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme); ctl.addEventListener('change', maj);
  function monter(el, o = {}) { if (elt !== el || cv.parentNode !== el) { if (elt) { obsTaille.unobserve(elt); guet?.unobserve(elt); } elt = el; vu = true; el.append(cv, couche); obsTaille.observe(el); guet?.observe(el); } cv.style.touchAction = o.defile ? 'pan-y' : 'none'; ctl.enableZoom = !o.defile; ctl.enableRotate = true; epingler([]); taille(); }
  // appareil lent : moins de pixels d'abord, puis plus d'animation au repos
  let lent = -4; function mesurer(ms) { if (ms > 3000) return; lent = lent < 0 ? lent + 1 : Math.max(0, lent + (ms > 250 ? 3 : ms > 48 ? 1 : -1)); if (lent >= 9 && cran < 2) { cran++; lent = 0; if (cran === 1) { R3.setPixelRatio(1); sol.shadow.mapSize.set(512, 512); sol.shadow.map?.dispose(); sol.shadow.map = null; taille(); majOmbre(); } else uni.uIdle.value = 0; } }
  let av = 0, fige = false, vu = true; const guet = 'IntersectionObserver' in window ? new IntersectionObserver(l => { const v = l[l.length - 1].isIntersecting; if (v && !vu) maj(); vu = v; }) : null;
  function avancer(dt) {
    if (!al) return;
    pasAllure(dt);
    if (scn === 'carriere') marcher(dt);
    if (scn === 'pistes' && pis) traces();
    maj();
  }
  function boucle(t) {
    requestAnimationFrame(boucle);
    const ms = t - av;
    av = t;
    if (!elt || !elt.isConnected || document.hidden || !scn || !vu) return;
    const anime = !fige && (!!uni.uIdle.value || (al && !al.pause));
    if (anime && ms > 0) mesurer(ms);
    const dt = Math.min(.05, ms / 1000 || 0);
    let anim = false;
    if (vol) { const k = Math.min(1, (t - vol.t0) / vol.ms), e = lisse(Math.max(0, k)); ctl.target.lerpVectors(vol.a, vol.b, e); const s = new THREE.Spherical(vol.s0.radius + (vol.r - vol.s0.radius) * e, vol.s0.phi + (vol.ph - vol.s0.phi) * e, vol.s0.theta + vol.dt * e); cam.position.setFromSpherical(s).add(ctl.target); if (k >= 1) vol = null; anim = true; }
    if (piedA) { const k = Math.min(1, (t - piedA.t0) / piedA.ms); piedT = piedA.a + (piedA.b - piedA.a) * lisse(Math.max(0, k)); orPied(); if (k >= 1) piedA = null; anim = true; }
    if (anime) {
      if (uni.uIdle.value) uni.uTime.value += dt;
      if (al && !al.pause) avancer(dt);
      anim = true;
    }
    ctl.update(); if (!sale && !anim) return; if (ombre && R3) { R3.shadowMap.needsUpdate = true; ombre = false; } cam.updateMatrixWorld(); if (pins.length) placerPins(); if (R3) R3.render(S, cam); else secours.render(gr, cam, scn, fils); sale = false; }
  requestAnimationFrame(boucle);
  return { uni, avancer, figer(b) { fige = b; }, cv, monter, scene, voir, silhouette, robe, tapis, eclater, ferrer, allumer, allumerZones, eteindre, toucher, ecran, epingler, pins: () => pins, allure, vitesseAllure, pauseAllure, tempsAllure, battre, figure, lettres, isoler, detailler, disposer, aplomb, plomb, marcheDeCote, past, boards, maj, theme, besoin, zoneDe, dist, M, gr, cam, ctl, S, R3, get etatAllure() { return al; }, get nom() { return scn; }, get vue() { return vue; }, get taille() { return [W, H]; } };
}
