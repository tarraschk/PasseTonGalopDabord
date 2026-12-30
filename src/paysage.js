// Le décor lointain est un panorama Cycles. La piste, les barrières et le cheval
// restent des objets 3D. Aucune géométrie des bâtiments à charger sur le téléphone.
function decorHaras(THREE, col, maj) {
  const globe = new THREE.SphereGeometry(108, 48, 24);
  const u = {jour: {value:1}, pret:{value:0}, haras:{value:null},
    a:{value:col('--ciel')}, b:{value:col('--horizon')}, fond:{value:col('--studio')}};
  const vertexShader = `
    varying vec3 direction;
    void main() {
      direction = position;
      vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
      gl_Position = clip.xyww;
    }`;
  const ciel = new THREE.Mesh(globe, new THREE.ShaderMaterial({
    uniforms:u, vertexShader, depthWrite:false, side:THREE.BackSide,
    fragmentShader:`
    varying vec3 direction;
    uniform sampler2D haras;
    uniform float jour, pret;
    uniform vec3 a,b;
    void main(){
      vec3 d=normalize(direction);
      float lon=atan(d.x,-d.z)*.15915494+.546;
      float lat=asin(clamp(d.y,-1.,1.));
      vec3 base=mix(b,a,smoothstep(-.02,.37,lat));
      float v=((lat+.035)*2.1+.055)/.835;
      // Corriger la dérivée de la longitude au passage de -pi à +pi.
      vec2 uv=vec2(lon,clamp(v,.001,.999));
      vec2 dx=dFdx(uv),dy=dFdy(uv);
      dx.x-=floor(dx.x+.5); dy.x-=floor(dy.x+.5);
      vec3 parc=textureGrad(haras,uv,dx,dy).rgb;
      parc=mix(parc,vec3(.69,.78,.88),.12);
      parc=mix(parc*vec3(.11,.18,.36),parc,jour);
      float f=pret*smoothstep(-.06,.04,v)*(1.-smoothstep(.75,1.,v));
      gl_FragColor=vec4(mix(base,parc,f),1.);
      #include <colorspace_fragment>
    }`
  }));
  ciel.frustumCulled = false;
  const studio = new THREE.Mesh(globe, new THREE.ShaderMaterial({
    uniforms:u, depthWrite:false, side:THREE.BackSide,
    vertexShader:`
      varying vec2 uvCadre;
      void main(){
        vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=clip.xyww;
        uvCadre=clip.xy;
      }`,
    fragmentShader:`
      varying vec2 uvCadre;
      uniform vec3 fond;
      void main(){
        vec2 p=uvCadre*gl_FragCoord.w-vec2(-.12,.24);
        float l=exp(-dot(p,p)*.93);
        gl_FragColor=vec4(fond*(.84+.37*l)+vec3(.045,.042,.032)*l,1.);
        #include <colorspace_fragment>
      }`
  }));
  studio.frustumCulled = false;
  let demande = false;
  function charger(){
    if (demande) return;
    demande = true;
    new THREE.TextureLoader().load('img/haras.webp', t=>{
      t.colorSpace=THREE.SRGBColorSpace;
      t.wrapS=THREE.RepeatWrapping;
      u.haras.value=t; u.pret.value=1; maj();
    },undefined,()=>{ demande=false; });
  }
  function teindre(nuit){
    u.jour.value=nuit?0:1;
    u.fond.value.copy(col('--studio'));
    u.a.value.copy(col('--ciel')); u.b.value.copy(col('--horizon'));
  }
  return {ciel,studio,charger,teindre};
}
