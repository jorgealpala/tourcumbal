// Hora del día, clima, sol, luna, estrellas, nubes y niebla.
import * as T from 'three';
import { limitar, mezclar, paso } from './util.js';
const C = h => new T.Color(h);
const DIA = { cenit: C(0x2a69b4), hor: C(0xa9c8de), sol: C(0xfff1dc) }, OCASO = { cenit: C(0x3a4a78), hor: C(0xf0a070), sol: C(0xff9a55) }, NOCHE = { cenit: C(0x060a18), hor: C(0x16203a), sol: C(0x8fa8d8) }, GRISES = { cenit: C(0x8a96a0), hor: C(0xb8c0c4) };
export function crearCielo(escena, render) {
  const u = { cenit: { value: C(0) }, hor: { value: C(0) }, sol: { value: C(0) }, dir: { value: new T.Vector3() }, noche: { value: 0 }, t: { value: 0 }, nubes: { value: .45 } };
  const mat = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, depthTest: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.); }', fragmentShader: `
    varying vec3 d; uniform vec3 cenit,hor,sol,dir; uniform float noche,t,nubes;
    float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.07+7.3; a*=.5; } return s; }
    void main(){ vec3 v=normalize(d); float y=max(v.y,0.), s=max(dot(v,dir),0.);
      vec3 c=mix(hor,cenit,pow(y,.48)); c+=sol*(pow(s,9.)*.22*(1.-noche)+pow(s,90.)*.35*(1.-noche*.8));
      c+=sol*smoothstep(.99955,.9998,s)*mix(9.,1.6,noche)*(1.-smoothstep(.75,1.,nubes));
      vec2 e=v.xz/(abs(v.y)+.02)*14.; vec2 q=floor(e*4.); float st=step(.985,h(q))*smoothstep(.45,.05,length(fract(e*4.)-.5)); c+=st*noche*smoothstep(.02,.3,v.y)*(1.-nubes)*.9;
      if(v.y>.0){ vec2 p=v.xz/(v.y+.13)*1.25+t*.006; float f=fbm(p), g=fbm(p+dir.xz*.18), k=smoothstep(1.-nubes*.95-.12,1.-nubes*.95+.24,f*1.35)*smoothstep(0.,.14,v.y);
        vec3 nb=mix(vec3(1.),vec3(.52,.56,.64),clamp((g-.25)*1.5,0.,1.))*mix(sol,vec3(1.),.45); nb=mix(nb,cenit*1.7+.015,noche*.93); nb=mix(nb,hor*1.02,smoothstep(.75,1.,nubes)*.75); c=mix(c,nb,k*.92); }
      if(v.y<0.){ vec2 p=v.xz/(-v.y+.035)*.55+t*.002; float f=fbm(p*1.6), g=fbm(p*1.6+dir.xz*.25); vec3 nb=mix(hor*mix(1.,.6,noche)*vec3(.9,.86,.84),mix(sol,vec3(1.),.5)*mix(1.12,.07,noche),clamp(smoothstep(.15,.6,f)*(.85+.9*(f-g)),0.,1.)); c=mix(hor,nb,smoothstep(.0,-.07,v.y)*.85); }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const domo = new T.Mesh(new T.SphereGeometry(1, 32, 20), mat); domo.frustumCulled = false; domo.renderOrder = -10; escena.add(domo);
  const luz = new T.DirectionalLight(0xffffff, 3), amb = new T.HemisphereLight(0xffffff, 0x556040, 1); escena.add(luz, luz.target, amb);
  luz.castShadow = true; luz.shadow.mapSize.set(2048, 2048); luz.shadow.bias = -.0004; luz.shadow.normalBias = .06;
  escena.fog = new T.FogExp2(0xffffff, .00005);
  const pm = new T.PMREMGenerator(render), esc2 = new T.Scene(), domo2 = new T.Mesh(domo.geometry, mat); domo2.frustumCulled = false; esc2.add(domo2); let entorno = null, ultima = -99;
  const o = {
    hora: 9.5, clima: 'despejado', ritmo: 1 / 60, noche: 0, luz, nublado: .42, bruma: 0, lluvia: 0, dir: new T.Vector3(), alcance: 75,
    /** dt en segundos; ritmo en horas de juego por segundo. */
    mover(dt, p, foco) {
      this.hora = (this.hora + dt * this.ritmo) % 24; u.t.value += dt;
      const an = (this.hora - 6) / 12 * Math.PI, alt = Math.sin(an); this.noche = 1 - paso(-.16, .1, alt); const oc = Math.exp(-(((alt - .04) / .17) ** 2));
      const k = 1 - Math.exp(-dt * .8), meta = { despejado: [.42, 0, 0], niebla: [.8, 1, 0], lluvia: [1, .5, 1] }[this.clima];
      this.nublado = mezclar(this.nublado, meta[0], k); this.bruma = mezclar(this.bruma, meta[1], k); this.lluvia = mezclar(this.lluvia, meta[2], k);
      const g = Math.max(paso(.6, 1, this.nublado), this.bruma) * (1 - this.noche * .92);
      for (const c of ['cenit', 'hor']) u[c].value.copy(DIA[c]).lerp(OCASO[c], oc).lerp(NOCHE[c], this.noche).lerp(GRISES[c], g * .85);
      u.sol.value.copy(DIA.sol).lerp(OCASO.sol, oc).lerp(NOCHE.sol, this.noche); u.nubes.value = this.nublado; u.noche.value = this.noche;
      const luna = this.noche > .97, a2 = luna ? an + Math.PI : an; this.dir.set(Math.cos(a2), Math.max(Math.sin(a2), .06), .32).normalize(); u.dir.value.copy(this.dir);
      luz.color.copy(u.sol.value); luz.intensity = (luna ? 1.1 : 3.3 * paso(-.02, .22, alt)) * (1 - g * .8); amb.intensity = mezclar(1.05, 1.5, this.noche) * (1 + g * .5);
      amb.color.copy(u.cenit.value).lerp(u.hor.value, .65); amb.groundColor.set(0x5a5a40).lerp(u.hor.value, .15).multiplyScalar(mezclar(1, .3, this.noche));
      escena.fog.color.copy(u.hor.value); escena.fog.density = mezclar(.000042, .0021, this.bruma ** 2) + this.lluvia * .00015;
      domo.position.copy(p);
      const s = this.alcance, sc = luz.shadow.camera; if (sc.right !== s) { sc.left = sc.bottom = -s; sc.right = sc.top = s; sc.near = 10; sc.far = 700; sc.updateProjectionMatrix(); }
      const q = s / 1024 * 8; luz.target.position.set(Math.round(foco.x / q) * q, Math.round(foco.y / q) * q, Math.round(foco.z / q) * q); luz.position.copy(luz.target.position).addScaledVector(this.dir, 350); luz.target.updateMatrixWorld();
      const huella = this.hora * 4 + this.nublado * 12; if (Math.abs(huella - ultima) > .9) { ultima = huella; const e = pm.fromScene(esc2, 0, .1, 10); escena.environment = e.texture; entorno?.dispose(); entorno = e; }
      escena.environmentIntensity = mezclar(.45, 1, this.noche);
    },
  };
  return o;
}
/** Lluvia: rayas que siguen a la cámara. */
export function crearLluvia(escena) {
  const n = 2600, p = new Float32Array(n * 6), a = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random() * 40, y = Math.random() * 26, z = Math.random() * 40; p.set([x, y, z, x, y, z], i * 6); a[i * 2 + 1] = 1; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('punta', new T.BufferAttribute(a, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: new T.Vector3() }, f: { value: 0 } }, vertexShader: 'attribute float punta; uniform float t; uniform vec3 c; void main(){ vec3 q=position; q.y-=t*17.; q.x+=t*1.5; q=mod(q-c,vec3(40.,26.,40.))-vec3(20.,13.,20.)+c; q.y+=punta*.55; q.x-=punta*.05; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }', fragmentShader: 'uniform float f; void main(){ gl_FragColor=vec4(.78,.84,.9,.3*f); }' });
  const l = new T.LineSegments(g, m); l.frustumCulled = false; l.visible = false; escena.add(l);
  return { mover(dt, p, f) { l.visible = f > .05; m.uniforms.t.value = (m.uniforms.t.value + dt) % 520; m.uniforms.c.value.copy(p); m.uniforms.f.value = f; } };
}
/** Vapor y fumarolas: puntos animados en la tarjeta gráfica. fuentes: [x,y,z,fuerza] */
export function crearVapor(escena, fuentes, tx, cada = 26) {
  const n = fuentes.length * cada, p = new Float32Array(n * 3), d = new Float32Array(n * 2); let c = [0, 0, 0]; for (const f of fuentes) for (let i = 0; i < 3; i++) c[i] += f[i] / fuentes.length;
  fuentes.forEach((f, i) => { for (let j = 0; j < cada; j++) { const k = i * cada + j; p.set([f[0] - c[0], f[1] - c[1], f[2] - c[2]], k * 3); d.set([(j + Math.random()) / cada, f[3]], k * 2); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('d', new T.BufferAttribute(d, 2));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, tx: { value: tx }, luz: { value: 1 }, alto: { value: 800 } }, vertexShader: `attribute vec2 d; uniform float t,alto; varying float a; varying float r; void main(){ float v=fract(d.x+t*.055/sqrt(d.y)), s=d.y; r=d.x*40.; vec3 q=position; q.y+=v*s*14.; q.x+=v*v*s*10.+sin(d.x*50.+t*.6)*s*.7*v; q.z+=cos(d.x*70.+t*.5)*s*.7*v; vec4 e=modelViewMatrix*vec4(q,1.); a=smoothstep(0.,.12,v)*pow(1.-v,1.4); gl_PointSize=min(900.,(1.2+v*7.5)*s*alto/-e.z); gl_Position=projectionMatrix*e; }`, fragmentShader: `uniform sampler2D tx; uniform float luz; varying float a; varying float r; void main(){ vec2 u=gl_PointCoord-.5; float c=cos(r),s=sin(r); u=mat2(c,s,-s,c)*u*vec2(1.,1.25)+.5; float k=texture2D(tx,u).a*a*.75; if(k<.004) discard; gl_FragColor=vec4(vec3(.93,.94,.95)*luz,k); }` });
  const q = new T.Points(g, m); q.position.set(...c); q.frustumCulled = false; escena.add(q); return { malla: q, mover(dt, luz, alto, cam) { m.uniforms.t.value += dt; m.uniforms.luz.value = luz; m.uniforms.alto.value = alto; q.visible = cam.distanceTo(q.position) < 14000; } };
}
