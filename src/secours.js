// Les ateliers statiques gardent leurs maillages, leur caméra et leur sélection
// lorsque WebGL 2 est indisponible. Le canvas 2D remplace seulement le rendu.
function renduOs(cv, THREE) {
  const ctx = cv.getContext('2d');
  if (!ctx) throw new Error('WebGL et Canvas indisponibles');
  const projection = new THREE.Matrix4(), normale = new THREE.Matrix3(), v = new THREE.Vector3();
  let image, fond, profondeur, arriere, sommets = new Float32Array(0);
  const {smoothstep} = THREE.MathUtils;
  cv.style.background = 'var(--studio)';

  function setSize(w, h) {
    // Limiter le nombre de pixels sur les téléphones à très haute densité.
    const e = Math.min(2, 1000 / Math.sqrt(w * h));
    const largeur = Math.max(1, Math.round(w * e)), hauteur = Math.max(1, Math.round(h * e));
    if (image && cv.width === largeur && cv.height === hauteur) return;
    cv.width = largeur; cv.height = hauteur;
    image = ctx.createImageData(largeur, hauteur);
    arriere = null;
    fond = new Uint32Array(image.data.buffer);
    profondeur = new Float32Array(fond.length);
  }

  // Les extrémités plus foncées de la robe de base suivent la pose au repos.
  function extremites(x, y) {
    if (x < .93 || y < 1.45) return 1 - smoothstep(y + (x < 0 ? -.09 : 0), .50, .80);
    const u = (x - HX[0]) * HU[0] + (y - HX[1]) * HU[1];
    const v = (y - HX[1]) * HU[0] - (x - HX[0]) * HU[1];
    return u < .2 ? .8 * smoothstep(v, .09, .20) : .75 * smoothstep(u, .44, .60);
  }

  // Les obstacles sont des assemblages dont la couleur est stockée par sommet.
  const teintes = new WeakMap();
  function palette(attr) {
    if (!teintes.has(attr)) {
      const couleurs=new Uint32Array(attr.count), c=new THREE.Color();
      for (let i=0;i<attr.count;i++) couleurs[i]=c.fromBufferAttribute(attr,i).getHex();
      teintes.set(attr,couleurs);
    }
    return teintes.get(attr);
  }
  function dessiner(me, cam, fantome, squelette, transparent = false) {
    const {position, normal, ao, hl, hb, rest, bd, mt} = me.geometry.attributes;
    const teintesObjet=me.material.vertexColors && me.geometry.attributes.color ? palette(me.geometry.attributes.color) : null;
    const indices = me.geometry.index.array, w = cv.width, h = cv.height;
    const mat = me.material, robe = mat.userData.u;
    const corps = !fantome && me.name === 'corps', muscles = corps && robe.uEcor.value;
    const teinte = fantome ? 0x37536e : (robe ? robe.uBody.value : mat.color).getHex();
    const points = corps ? robe.uPts.value.getHex() : 0;
    const jaune = !fantome && hl?.array, rouge = !fantome && hb?.array;
    const deuxFaces = !squelette && mat.side === THREE.DoubleSide;
    const r = teinte >> 16, g = (teinte >> 8) & 255, b = teinte & 255;
    // Garder les montants du filet lisibles sur une robe baie ou noire.
    const exposition = corps && !muscles ? 1 + .48 * (1 - smoothstep(r, 85, 200)) : 1;
    const oeil = !squelette && me.name === 'oeil3d';
    projection.multiplyMatrices(cam.matrixWorldInverse, me.matrixWorld);
    normale.getNormalMatrix(projection);
    projection.premultiply(cam.projectionMatrix);
    if (sommets.length < 5 * position.count) sommets = new Float32Array(5 * position.count);
    const s = sommets;
    for (let i = 0, j = 0; i < position.count; i++, j += 5) {
      v.fromBufferAttribute(position, i).applyMatrix4(projection);
      s[j] = (.5 + .5 * v.x) * w - .5;
      s[j + 1] = (.5 - .5 * v.y) * h - .5;
      s[j + 2] = v.z;
      v.fromBufferAttribute(normal, i).applyMatrix3(normale);
      if (!squelette) v.normalize();
      const lumiere = Math.max(0, -.38 * v.x + .68 * v.y + .62 * v.z);
      s[j + 3] = mat.isMeshBasicMaterial ? 1 :
        (.56 + .57 * lumiere) * (.56 + .44 * (ao ? ao.array[i] : 1));
      if (oeil) s[j + 4] = Math.max(0, -.23*v.x + .39*v.y + .89*v.z) ** 75;
      if (corps) s[j + 4] = muscles ? rest.getY(i) :
        extremites(rest.getX(i), rest.getY(i)) * robe.uPtsK.value;
    }

    // Coordonnées barycentriques par pixel, profondeur et éclairage interpolés.
    const pixels = image.data;
    for (let i = 0; i < indices.length; i += 3) {
      const ia = indices[i], ic = indices[i+1], id = indices[i+2];
      const a = 5 * ia, c = 5 * ic, d = 5 * id;
      const x = s[a], y = s[a+1], dx = s[c]-x, dy = s[c+1]-y, ex = s[d]-x, ey = s[d+1]-y;
      const det = dx * ey - dy * ex;
      if (deuxFaces ? Math.abs(det) < 1e-6 : det >= -1e-6) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(x, s[c], s[d])));
      const x1 = Math.min(w-1, Math.floor(Math.max(x, s[c], s[d])));
      const y0 = Math.max(0, Math.ceil(Math.min(y, s[c+1], s[d+1])));
      const y1 = Math.min(h-1, Math.floor(Math.max(y, s[c+1], s[d+1])));
      if (x1 < x0 || y1 < y0) continue;
      // Une zone peut couper le triangle. Interpoler les distances signées
      // avant de décider de la couleur, comme dans le shader des ateliers.
      const bon = jaune && (jaune[ia] > 0 || jaune[ic] > 0 || jaune[id] > 0);
      const faux = rouge && (rouge[ia] > 0 || rouge[ic] > 0 || rouge[id] > 0);
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const u = ((px-x) * ey - (py-y) * ex) / det;
          const t = ((py-y) * dx - (px-x) * dy) / det;
          if (u < 0 || t < 0 || u+t > 1) continue;
          const f = 1-u-t, p = py * w + px;
          const z = f*s[a+2] + u*s[c+2] + t*s[d+2];
          if (z < -1 || z >= profondeur[p]) continue;
          profondeur[p] = z;
          const l = f*s[a+3] + u*s[c+3] + t*s[d+3];
          let R = r, G = g, B = b;
          if (teintesObjet) {
            const c=teintesObjet[ia]; R=c>>16; G=(c>>8)&255; B=c&255;
          }
          if (faux && f*rouge[ia] + u*rouge[ic] + t*rouge[id] > 0) {
            R = 240; G = 55; B = 42;
          } else if (bon && f*jaune[ia] + u*jaune[ic] + t*jaune[id] > 0) {
            R = 255; G = 192; B = 0;
          } else if (muscles) {
            const bord = f*bd.array[ia] + u*bd.array[ic] + t*bd.array[id];
            const nuance = f*mt.array[ia] + u*mt.array[ic] + t*mt.array[id];
            const y = f*s[a+4] + u*s[c+4] + t*s[d+4];
            const muscle = bord < -.5 ? 1 : smoothstep(bord, .035, .075);
            const k = muscle * smoothstep(y, .56, .68);
            R = 228 + k * (bord < -.5 ? -50 : -69 + 48*nuance);
            G = 212 + k * (bord < -.5 ? -61 : -150 + 44*nuance);
            B = 190 + k * (bord < -.5 ? -60 : -135 + 39*nuance);
          } else if (corps) {
            const k = f*s[a+4] + u*s[c+4] + t*s[d+4];
            R = (1-k)*r*exposition + k*(points >> 16);
            G = (1-k)*g*exposition + k*((points >> 8) & 255);
            B = (1-k)*b*exposition + k*(points & 255);
          } else if (oeil) {
            const reflet = 200 * (f*s[a+4] + u*s[c+4] + t*s[d+4]);
            R += reflet; G += reflet; B += reflet;
          }
          const j = p * 4;
          if (transparent && arriere[j+3]) {
            const k = mat.opacity;
            pixels[j] = k*l*R + (1-k)*arriere[j];
            pixels[j+1] = k*l*G + (1-k)*arriere[j+1];
            pixels[j+2] = k*l*B + (1-k)*arriere[j+2];
            pixels[j+3] = 255;
          } else {
            pixels[j] = l*R; pixels[j+1] = l*G; pixels[j+2] = l*B;
            pixels[j+3] = fantome ? 65 : transparent ? mat.opacity * 255 : 255;
          }
        }
      }
    }
  }

  function render(gr, cam, scn = 'squelette', fils) {
    if (!image) return;
    const squelette = scn === 'squelette';
    const groupes = squelette ? [gr.cheval, gr.squelette] : Object.values(gr);
    if (scn === 'aplombs' && fils) groupes.push(fils);
    fond.fill(0);
    profondeur.fill(1);
    let queue;
    for (const groupe of groupes) {
      if (!groupe?.visible) continue;
      // Seuls les os passent toujours devant la silhouette. Les équipements
      // et les fils à plomb partagent le tampon de profondeur du cheval.
      if (groupe === gr.squelette) profondeur.fill(1);
      groupe.updateMatrixWorld();
      for (const me of groupe.children) {
        if (!me.visible || !me.isMesh) continue;
        if (scn === 'aplombs' && me.name === 'queue' && me.material.opacity < 1) queue = me;
        else dessiner(me, cam, squelette && groupe === gr.cheval, squelette);
      }
    }
    // Vue arrière des aplombs. Une seule couche par pixel, même lorsque
    // plusieurs mèches se superposent devant les postérieurs.
    if (queue) {
      arriere ??= new Uint8ClampedArray(image.data.length);
      arriere.set(image.data);
      dessiner(queue, cam, false, false, true);
    }
    ctx.putImageData(image, 0, 0);
  }
  return { setSize, render };
}
