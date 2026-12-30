// Cintas de vía apoyadas en el terreno, agrupadas por zonas para dibujar sólo las cercanas.
import * as T from 'three';
import { ANCHO } from './mundo.js';
export const pavimentada = v => !['track', 'path', 'footway', 'unclassified'].includes(v.t);
// Tramos que OpenStreetMap no distingue, vistos en Street View: [calle, x mín., x máx., z mín., z máx., tierra, andén]
const TRAMOS = [['Carrera 13', -235, -222, -168, -79, true, false], ['Calle 21', -319, -129, -177, -158, true, false], ['Calle 22', -121, -22, -254, -244, false, false]];
/** Parte la vía en trozos del mismo tipo de superficie. */
function trozos(v) {
  const R = TRAMOS.filter(t => t[0] === v.n), q = v.p; if (!R.length) return [v];
  const de = i => R.find(([, a, b, c, d]) => [0, 2].every(k => q[i + k] >= a && q[i + k] <= b && q[i + k + 1] >= c && q[i + k + 1] <= d)), S = [];
  for (let i = 0; i + 3 < q.length; i += 2) { const r = de(i), u = S.at(-1); if (u && u.r === r) u.p.push(q[i + 2], q[i + 3]); else S.push({ ...v, r, p: q.slice(i, i + 4) }); }
  S.forEach((s, i) => { s.corte = [i > 0, i < S.length - 1]; });
  return S.map(s => s.r ? { ...s, destapada: s.r[5], sinAnden: !s.r[6] } : s);
}
export function crearVias(M, mats, escena) {
  const zonas = new Map(), L = 1200, G = new T.Group(); G.name = 'vias'; escena.add(G);
  const zona = (x, z, k) => { const c = Math.floor(x / L) + ',' + Math.floor(z / L) + ',' + k; let q = zonas.get(c); if (!q) zonas.set(c, q = { k, p: [], n: [], uv: [], c: [], i: [], x: (Math.floor(x / L) + .5) * L, z: (Math.floor(z / L) + .5) * L }); return q; };
  function cinta(v, w, k, alza, tono) {
    const q = v.p, P = []; // puntos cada 4 m
    for (let i = 0; i + 3 < q.length; i += 2) { const dx = q[i + 2] - q[i], dz = q[i + 3] - q[i + 1], l = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(l / 4)); for (let j = 0; j < n; j++) P.push([q[i] + dx * j / n, q[i + 1] + dz * j / n]); } P.push(q.slice(-2));
    let s = 0, Z = null, prev = -1;
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const alarga = n => !(k === 'anden' && v.corte?.[n]); let [x, z] = P[i]; if (i === 0 && alarga(0)) { x -= dx * w * .5; z -= dz * w * .5; } if (i === P.length - 1 && alarga(1)) { x += dx * w * .5; z += dz * w * .5; }
      if (i) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      const nz = zona(P[i][0], P[i][1], k); const poner = Q => { const base = Q.p.length / 3; for (const u of [-1, 0, 1]) { const X = x - dz * u * w / 2, Y = z + dx * u * w / 2; Q.p.push(X - Q.x, M.altura(X, Y) + alza, Y - Q.z); Q.n.push(0, 1, 0); Q.uv.push((u + 1) / 2, s / 6); Q.c.push(...tono); } return base; };
      if (Z && nz !== Z) { const b1 = poner(Z); tira(Z, prev, b1); prev = -1; }
      const b2 = poner(nz); if (prev >= 0 && Z === nz) tira(nz, prev, b2); prev = b2; Z = nz;
    }
  }
  const tira = (Q, a, b) => { for (const o of [0, 1]) Q.i.push(a + o, a + o + 1, b + o, a + o + 1, b + o + 1, b + o); };
  for (const v of M.d.vias.flatMap(trozos)) {
    const w = ANCHO[v.t], pav = pavimentada(v) && !v.destapada;
    if (!v.sinAnden && (v.t === 'residential' || (v.t === 'tertiary' && Math.hypot(v.p[0], v.p[1]) < 900))) cinta(v, w + 3, 'anden', .07, [.8, .8, .8]);
    cinta(v, w, pav ? 'pavimento' : 'tierra', pav ? .13 : .11, v.destapada ? [1.05, 1.18, 1.4] : [1, 1, 1]);
  }
  const mallas = [];
  for (const Q of zonas.values()) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Q.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(Q.uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(Q.c, 3)); g.setIndex(Q.i);
    const m = new T.Mesh(g, mats[Q.k]); m.position.set(Q.x, 0, Q.z); m.receiveShadow = true; m.renderOrder = Q.k === 'anden' ? 1 : 2; m.matrixAutoUpdate = false; m.updateMatrix(); G.add(m); mallas.push(m);
  }
  return { grupo: G, mover(p) { for (const m of mallas) m.visible = Math.hypot(Math.max(0, Math.abs(p.x - m.position.x) - L / 2), Math.max(0, Math.abs(p.z - m.position.z) - L / 2)) < 1500; } };
}
