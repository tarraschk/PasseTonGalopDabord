// ---------- Décodage des maillages (cheval.json, tete.json, selle.json, pied.json)
const B64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
function geo(rec, stance) {
  const q = new Uint16Array(B64(rec.p)), nn = new Int8Array(B64(rec.n)), aa = new Uint8Array(B64(rec.a));
  const ix = rec.nv < 65536 ? new Uint16Array(B64(rec.i)) : new Uint32Array(B64(rec.i));
  const nv = rec.nv, M = rec.mir ? 2 : 1, P = new Float32Array(nv * 3 * M), N = new Float32Array(nv * 3 * M), A = new Float32Array(nv * M);
  for (let i = 0; i < nv; i++) {
    for (let k = 0; k < 3; k++) { P[i * 3 + k] = rec.lo[k] + q[i * 3 + k] / 65535 * (rec.hi[k] - rec.lo[k]); N[i * 3 + k] = nn[i * 3 + k] / 127; }
    A[i] = aa[i] / 255;
    if (M > 1) { const j = i + nv; for (let k = 0; k < 3; k++) { P[j * 3 + k] = P[i * 3 + k] * (k == 2 ? -1 : 1); N[j * 3 + k] = N[i * 3 + k] * (k == 2 ? -1 : 1); } A[j] = A[i]; }
  }
  const I = new (nv * M < 65536 ? Uint16Array : Uint32Array)(ix.length * M); I.set(ix);
  if (M > 1) for (let i = 0, n = ix.length; i < n; i += 3) { I[n + i] = ix[i] + nv; I[n + i + 1] = ix[i + 2] + nv; I[n + i + 2] = ix[i + 1] + nv; }
  const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(I, 1));
  g.setAttribute('rest', new THREE.BufferAttribute(P.slice(), 3));
  if (stance) for (let i = 0; i < P.length; i += 3) { const d = pose(P[i], P[i + 1], P[i + 2]); P[i] += d; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('ao', new THREE.BufferAttribute(A, 1));
  g.setAttribute('hl', new THREE.BufferAttribute(new Float32Array(nv * M).fill(-1), 1)); g.setAttribute('hb', new THREE.BufferAttribute(new Float32Array(nv * M).fill(-1), 1));
  g.computeBoundingSphere(); return g;
}
// Aplomb naturel : les membres du côté droit sont décalés pour qu'on voie les quatre
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function pose(x, y, z) { const r = sm(.02, .10, z), k = r * (1 - sm(.12, 1.02, y)); return x > 0 ? -.13 * k : .15 * k; }

// ---------- Robes : tout est peint par le shader à partir de la position au repos
const HX = [1.035, 2.07], HAng = -44 * Math.PI / 180;
const COAT_VERT = `attribute vec3 rest; attribute float ao, hl, hb, bd, mt; varying vec3 vRest; varying float vAo, vHl, vHb, vBd, vMt;`;
const COAT_FRAG = `
varying vec3 vRest; varying float vAo, vHl, vHb, vBd, vMt; uniform float uFant, uEcor;
uniform vec3 uBody, uPts, uAlt, uHl, uHb; uniform vec4 uSock, uFace; uniform float uMode, uPtsK, uRaie, uHlOn, uSheen, uCrin;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cell(vec3 p,out float id){vec3 i=floor(p),f=fract(p);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),o=vec3(h13(i+g),h13(i+g+7.7),h13(i+g+3.3));vec3 r=g+o-f;float e=dot(r,r);if(e<d){d=e;id=h13(i+g+1.9);}}return sqrt(d);}
vec3 coat(){
  vec3 p=vRest; float fine=vn(p*vec3(420.,160.,420.)), soft=vn(p*5.); vec3 c=uBody*(.85+.17*soft+.13*fine);
  // Mèches et reflet satiné, en coordonnées de repos pour suivre le galop.
  if(uCrin>.5){
    float strand=vn(vec3(122.*p.x+28.*p.y,8.*p.y,198.*p.z));
    c*=.64+.96*strand;
  } else {
    float hair=vn(p*vec3(44.,225.,180.));
    c*=.91+.18*hair;
  }
  float legs=1.-smoothstep(.50,.80,p.y+(p.x<0.?-.09:0.)+.05*vn(p*22.));
  vec2 q=p.xy-vec2(${HX[0]},${HX[1]}); vec2 hu=vec2(${Math.cos(HAng).toFixed(5)},${Math.sin(HAng).toFixed(5)}); float u=dot(q,hu), v=dot(q,vec2(-hu.y,hu.x)); float head=step(.93,p.x)*step(1.45,p.y);
  float muz=head*smoothstep(.44,.60,u+.03*soft), ear=head*smoothstep(.09,.20,v)*step(u,.2);
  if(uCrin<.5){
    float m=max(legs,max(muz*.75,ear*.8)); c=mix(c,uPts,m*uPtsK);
    c*=1.-.15*(1.-smoothstep(.88,1.15,p.y))*smoothstep(.70,.82,p.y);
    c=mix(c,uPts,uRaie*(1.-smoothstep(.006,.022,abs(p.z)))*step(p.x,.52)*step(1.40,p.y));
  }
  if(uMode>.5){ float id; 
    if(uMode<1.5){ float d=cell(p*vec3(13.,13.,13.),id); float k=(1.-legs)*(1.-head*.7)*smoothstep(.75,1.1,p.y); c=mix(c,uAlt,(1.-smoothstep(.22,.55,d))*.75*k); c=mix(c,uAlt,.25*fine);} 
    else if(uMode<2.5){ float keep=max(legs,max(head,0.)); c=mix(c,uAlt,smoothstep(.40,.62,vn(p*vec3(300.,110.,300.)))*(1.-.85*keep*(1.-uCrin))*(uCrin>.5?.25:.72)); }
    else if(uMode<3.5){ float n=vn(p*vec3(2.6,2.3,2.0)+vec3(3.1,1.7,5.2))+.32*vn(p*7.+4.)-.16; float s=smoothstep(.500,.515,n+.22*smoothstep(1.25,.75,p.y)-.30*head+.05*sin(p.x*4.)); c=mix(c,uAlt,s);} 
    else if(uMode<4.5){ float d=cell(p*vec3(11.,11.,11.)+2.,id); float s=1.-smoothstep(.20+.16*id,.24+.16*id,d); c=mix(uAlt*(.95+.08*soft),c,s*step(.22,id)); if(uCrin<.5)c=mix(c,uBody*.8,muz*.5);} 
    else { float d=cell(p*vec3(60.),id); c=mix(c,uAlt,(1.-smoothstep(.16,.24,d))*step(.55,id)); }
  }
  if(uCrin<.5){
    float jag=.018*vn(p*60.); float s=p.x>0.?(p.z<0.?uSock.x:uSock.y):(p.z<0.?uSock.z:uSock.w); if(p.y<.9) c=mix(c,vec3(.95,.94,.92),1.-smoothstep(s-.006,s+.006,p.y+jag));
    float w=abs(p.z)+.010*vn(p*45.); float top=head*smoothstep(-.02,.0,v+.03+.05*step(.5,u));
    if(uFace.x>0.) c=mix(c,vec3(.95,.94,.92),top*(1.-smoothstep(uFace.x-.003,uFace.x+.003,length(vec2((u-.165)*.8,w)))));
    if(uFace.y>0.) c=mix(c,vec3(.95,.94,.92),top*(1.-smoothstep(uFace.y-.003,uFace.y+.003,w+.010*sin(u*19.)))*smoothstep(.10,.13,u)*(1.-smoothstep(uFace.z-.02,uFace.z,u)));
    if(uFace.w>0.) c=mix(c,vec3(.93,.70,.66),head*smoothstep(.525,.545,u+.02*soft)*(1.-smoothstep(uFace.w-.004,uFace.w+.004,w)));
    // écorché : muscles rouges, bords et bas des membres clairs
    if(uEcor>.5){ float a=vMt*2.6, q=(p.x*cos(a)+p.y*sin(a)), t=(p.y*cos(a)-p.x*sin(a)); float fi=vn(vec3(q*9.,t*95.,p.z*60.)); vec3 mu=mix(vec3(.34,.060,.055),vec3(.62,.165,.135),.18+.42*vMt+.40*fi), te=vec3(.78,.67,.56)*(.92+.10*soft), ne=vec3(.47,.33,.27)*(.92+.12*soft); float w=fwidth(vBd)*1.2; c=vBd<-.5?ne:mix(mu,te,1.-smoothstep(.035,.075+w,vBd)); c=mix(c,te,.92*(1.-smoothstep(.56,.68,p.y))); }
  }
  return c;
}`;
function coatMaterial(crin) {
  const m = new THREE.MeshStandardMaterial({ roughness: crin ? .51 : .48, metalness: 0 });
  const U = m.userData.u = { uBody: { value: new THREE.Color('#8a4a22') }, uPts: { value: new THREE.Color('#1b1512') }, uAlt: { value: new THREE.Color('#fff') }, uHl: { value: new THREE.Color('#ffd23c') }, uHb: { value: new THREE.Color('#e0362f') },
    uSock: { value: new THREE.Vector4(0, 0, 0, 0) }, uFace: { value: new THREE.Vector4(0, 0, 0, 0) }, uMode: { value: 0 }, uPtsK: { value: 1 }, uRaie: { value: 0 }, uHlOn: { value: 1 }, uSheen: { value: .38 }, uCrin: { value: crin ? 1 : 0 }, uFant: { value: 0 }, uEcor: { value: 0 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + COAT_VERT).replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest=rest;vAo=ao;vHl=hl;vHb=hb;vBd=bd;vMt=mt;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COAT_FRAG)
      .replace('#include <color_fragment>', `vec3 co=coat(); co*=mix(vec3(.42,.36,.34),vec3(1.),vAo);
        float fh=fwidth(vHl)*.8+1e-4, mh=smoothstep(-fh,fh,vHl)*uHlOn, eh=(1.-smoothstep(0.,fh*2.6,abs(vHl)))*uHlOn; co=mix(co,uHl*(.72+.28*vAo),mh*.86); co=mix(co,uHl*.45,eh*.9);
        float fb=fwidth(vHb)*.8+1e-4, mb=smoothstep(-fb,fb,vHb); co=mix(co,uHb*(.72+.28*vAo),mb*.86); diffuseColor.rgb=co;`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.); outgoingLight+=uSheen*fr*(.10+.25*diffuseColor.rgb)*vAo; if(uFant>.5){ float r2=1.-abs(dot(normalize(vViewPosition),normal)); diffuseColor.a=.05+.34*r2*r2*(uCrin>.5?.6:1.); outgoingLight=mix(outgoingLight,vec3(.10,.16,.34),.65); }\n#include <opaque_fragment>`); };
  return m;
}
