// Terreno con niveles de detalle: un árbol de cuadros que se parten al acercarse la cámara.
import * as T from 'three';
const S = 24, NIVEL = 10;
export function crearTerreno(M, mats, suelo, escena) {
  suelo.colorSpace = T.SRGBColorSpace; suelo.anisotropy = 8; suelo.flipY = false;
  const mat = new T.MeshStandardMaterial({ map: suelo, roughness: 1, metalness: 0 });
  mat.onBeforeCompile = s => {
    s.uniforms.detalle = { value: mats.tx.detalle };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D detalle;').replace('#include <map_fragment>', `
      vec2 W=vMapUv*24000.; float dist=length(vViewPosition);
      vec4 n1=texture2D(detalle,W/61.), n2=texture2D(detalle,W/7.3), n3=texture2D(detalle,W/1.9);
      vec4 sc=texture2D(map,vMapUv+(vec2(n1.g,n1.r)-.5)*.0009+(vec2(n2.g,n2.r)-.5)*.0002); diffuseColor*=sc;
      float cerca=1.-smoothstep(20.,150.,dist), medio=1.-smoothstep(300.,2500.,dist);
      diffuseColor.rgb*=mix(1.,.62+.76*n1.r,.75*medio)*mix(1.,.55+.9*n2.r,.6*medio)*mix(1.,.35+1.3*n3.r,.75*cerca)*mix(1.,.25+1.5*texture2D(detalle,W.yx/.57).r,.7*(1.-smoothstep(4.,30.,dist)));
      diffuseColor.rgb+=vec3(.022,.02,-.004)*(n1.g-.5)*medio;`);
  };
  const n = S + 3, idx = []; for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const indice = new T.BufferAttribute(new Uint16Array(idx), 1), G = new T.Group(); G.name = 'terreno'; escena.add(G);
  const H = new Float32Array((n + 2) * (n + 2)); let vivos = 0, turno = 0;
  function construir(q) {
    const g = new T.BufferGeometry(), P = new Float32Array(n * n * 3), N = new Float32Array(n * n * 3), U = new Float32Array(n * n * 2), c = q.lado / S, cx = q.x + q.lado / 2, cz = q.z + q.lado / 2, falda = q.lado * .035 + 1, m = S + 3;
    let lo = 1e9, hi = -1e9;
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const h = M.altura(q.x + (i - 1) * c, q.z + (j - 1) * c); H[j * m + i] = h; if (h < lo) lo = h; if (h > hi) hi = h; }
    const y0 = (lo + hi) / 2;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const borde = i === 0 || j === 0 || i === n - 1 || j === n - 1, a = Math.min(Math.max(i, 1), S + 1), b = Math.min(Math.max(j, 1), S + 1), k = j * n + i, h = b * m + a, X = q.x + (a - 1) * c, Z = q.z + (b - 1) * c;
      P[k * 3] = X - cx; P[k * 3 + 1] = H[h] - y0 - (borde ? falda : 0); P[k * 3 + 2] = Z - cz;
      const dx = H[h - 1] - H[h + 1], dz = H[h - m] - H[h + m], l = Math.hypot(dx, 2 * c, dz); N[k * 3] = dx / l; N[k * 3 + 1] = 2 * c / l; N[k * 3 + 2] = dz / l;
      U[k * 2] = (X - M.x0) / M.lado; U[k * 2 + 1] = (Z - M.z0) / M.lado;
    }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(indice);
    g.boundingSphere = new T.Sphere(new T.Vector3(0, -falda / 2, 0), Math.hypot(q.lado * .7072, (hi - lo) / 2 + falda));
    q.malla = new T.Mesh(g, mat); q.malla.position.set(cx, y0, cz); q.malla.receiveShadow = true; q.malla.visible = false; q.malla.matrixAutoUpdate = false; q.malla.updateMatrix(); q.y0 = lo; q.y1 = hi; G.add(q.malla); vivos++;
  }
  const nuevo = (x, z, lado, niv) => ({ x, z, lado, niv, malla: null, hijos: null, uso: 0 });
  const raiz = nuevo(M.x0, M.z0, M.lado, 0); construir(raiz);
  let pend = [];
  function dist(q, p) { const dx = Math.max(q.x - p.x, 0, p.x - q.x - q.lado), dz = Math.max(q.z - p.z, 0, p.z - q.z - q.lado), dy = Math.max(0, p.y - q.y1); return Math.hypot(dx, dz, dy); }
  function elegir(q, p, f) {
    q.uso = turno; const d = dist(q, p);
    if (q.niv < NIVEL && d < q.lado * f) {
      if (!q.hijos) { const L = q.lado / 2; q.hijos = [nuevo(q.x, q.z, L, q.niv + 1), nuevo(q.x + L, q.z, L, q.niv + 1), nuevo(q.x, q.z + L, L, q.niv + 1), nuevo(q.x + L, q.z + L, L, q.niv + 1)]; }
      let listos = true; for (const h of q.hijos) if (!h.malla) { listos = false; pend.push([d - q.lado * 4, h]); }
      if (listos) { for (const h of q.hijos) elegir(h, p, f); return; }
      for (const h of q.hijos) h.uso = turno;
    }
    q.malla.visible = true;
  }
  function podar(q) { if (!q.hijos) return; if (q.hijos.every(h => turno - h.uso > 240)) { for (const h of q.hijos) borrar(h); q.hijos = null; } else q.hijos.forEach(podar); }
  function borrar(q) { if (q.malla) { G.remove(q.malla); q.malla.geometry.setIndex(null); q.malla.geometry.dispose(); vivos--; } q.hijos?.forEach(borrar); }
  return {
    grupo: G, mat, get vivos() { return vivos; }, detalle: 1.5,
    /** ms: tiempo que se puede gastar en este cuadro. Devuelve cuántos cuadros faltan. */
    mover(p, ms = 3) { turno++; for (const h of G.children) h.visible = false; pend = []; elegir(raiz, p, this.detalle); pend.sort((a, b) => a[0] - b[0]); const t = performance.now(); let i = 0; while (i < pend.length && (i === 0 || performance.now() - t < ms)) construir(pend[i++][1]); if (turno % 120 === 0) podar(raiz); return pend.length - i; },
    /** Cada vuelta puede abrir otro nivel: se repite hasta que ninguno quede pendiente. */
    completar(p) { let k = 0; do this.mover(p, 200); while (pend.length && k++ < 60); },
  };
}
