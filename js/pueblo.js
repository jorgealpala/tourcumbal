// Convierte el reparto de casas en mallas por zonas.
import * as T from 'three';
import { azar } from './util.js';
const MURO = [0xf3ead6, 0xe8d6ae, 0xd8b07c, 0xeeeae0, 0xb7c9cd, 0xe3c4b0, 0xf6f3ec, 0xc4cba6, 0xcf9576, 0xecdca0, 0xd8d3c8, 0xe9e4da], TEJA = [0xa8553a, 0x94482f, 0xb56a48], ZINC = [0x9aa3a6, 0x8a7f78, 0xb4b8b6, 0x7d8a80];
const RURAL = [0xf1ece0, 0xe4d6bb, 0xc9b28c, 0xd7dcd2];
export function crearPueblo(casas, mats, escena) {
  const L = 480, Z = new Map(), c = new T.Color(), G = new T.Group(); G.name = 'pueblo'; escena.add(G);
  for (const h of casas) { const k = Math.floor(h.r.x / L) + ',' + Math.floor(h.r.z / L); let q = Z.get(k); if (!q) Z.set(k, q = { x: (Math.floor(h.r.x / L) + .5) * L, z: (Math.floor(h.r.z / L) + .5) * L, l: [] }); q.l.push(h); }
  const mallas = [];
  const cola = [...Z.values()].sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z)), zona = q => {
    const B = {}; const buf = k => B[k] ||= { p: [], n: [], uv: [], c: [] };
    for (const h of q.l) {
      const r = h.r, a = r.mx, b = r.mz, y0 = h.base - .6, y1 = h.y + h.pisos * 2.9, s = h.semilla, zoc = h.zocalo ?? 0x8d8880, muro = h.muro ?? (h.urbano || h.real ? MURO : RURAL)[Math.floor(h.tono * (h.urbano || h.real ? 12 : 4))];
      const V = (x, y, z) => [r.x + x * r.c + z * r.s - q.x, y, r.z - x * r.s + z * r.c - q.z];
      const cara = (k, P, uv, col) => { const o = buf(k), A = P[0], C = P[1], D = P[P.length - 1]; const ux = C[0] - A[0], uy = C[1] - A[1], uz = C[2] - A[2], vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; c.set(col); for (let t = 1; t + 1 < P.length; t++) for (const i of [0, t, t + 1]) { o.p.push(...P[i]); o.n.push(nx, ny, nz); o.uv.push(...uv[i]); o.c.push(c.r, c.g, c.b); } };
      const lisa = (P, col, k = 'estuco', e = 3) => cara(k, P, P.map((p, i) => [[0, 0], [1, 0], [1, 1], [0, 1]][i % 4]).map(([u, v]) => { const w = Math.hypot(P[1][0] - P[0][0], P[1][2] - P[0][2]) / e, t = Math.hypot(...P[P.length - 1].map((n, i) => n - P[0][i])) / e; return [u * w, v * t]; }), col);
      // fachada por módulos entre dos esquinas; en las esquinas de manzana hay dos
      const frente = (x0, z0, x1, z1, k0) => {
        const P = (t, y) => V(x0 + (x1 - x0) * t, y, z0 + (z1 - z0) * t), mods = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 3.6));
        lisa([P(0, y0), P(1, y0), P(1, h.y), P(0, h.y)], zoc);
        if (h.zocalo) { const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * .04, nz = (x1 - x0) / l * .04, Q = (t, y) => V(x0 + (x1 - x0) * t + nx, y, z0 + (z1 - z0) * t + nz); const yt = y1 - .3; lisa([Q(0, yt), Q(1, yt), Q(1, y1), Q(0, y1)], zoc); }
        for (let p = 0; p < h.pisos; p++) for (let m = 0; m < mods; m++) {
          const z = azar(s + k0, p, m), t = p === 0 ? (m === 0 ? [0, 1, 3, 4, 6, 7][Math.floor(z * 6)] : h.urbano && z > .62 ? (z > .82 ? 5 : 2) : [0, 1, 3, 4, 6, 7][Math.floor(z * 6)]) : 8 + Math.floor(z * 8);
          const u0 = (t % 4) / 4 + .002, u1 = u0 + .246, v1 = 1 - (t >> 2) / 4 - .002, v0 = v1 - .246, ya = h.y + p * 2.9, yb = ya + 2.9, ta = m / mods, tb = (m + 1) / mods;
          cara('fachada', [P(ta, ya), P(tb, ya), P(tb, yb), P(ta, yb)], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], muro);
        }
      };
      frente(-a, b, a, b, 0);
      // culatas: ladrillo con estructura a la vista o pañete manchado
      const visto = h.urbano && azar(s, 77) > .45, lado = visto ? 0xffffff : h.urbano ? [0xb9ac9a, 0xc9c2b4, 0xa9a296][Math.floor(azar(s, 78) * 3)] : muro, K = visto ? 'culata' : 'estuco', E = visto ? 3.2 : 3, calle = h.calle || [];
      const costado = (i, x0, z0, x1, z1) => { if (calle[i]) return frente(x0, z0, x1, z1, 40 + i); lisa([V(x0, h.y - .001, z0), V(x1, h.y - .001, z1), V(x1, y1, z1), V(x0, y1, z0)], lado, K, E); lisa([V(x0, y0, z0), V(x1, y0, z1), V(x1, h.y, z1), V(x0, h.y, z0)], 0x8d8880); };
      costado(0, a, b, a, -b); costado(2, a, -b, -a, -b); costado(1, -a, -b, -a, b);
      if (h.techo === 0) { // dos aguas, con la cumbrera paralela a la calle
        const col = (azar(s, 5) > .35 ? TEJA : ZINC)[Math.floor(azar(s, 6) * 3)], al = b * .42, A = a + .25, D = b + .55, yb = y1 - .55 * .42, yc = y1 + al;
        lisa([V(-A, yb, D), V(A, yb, D), V(A, yc, 0), V(-A, yc, 0)], col, 'teja', 2.4); lisa([V(A, yb, -D), V(-A, yb, -D), V(-A, yc, 0), V(A, yc, 0)], col, 'teja', 2.4);
        lisa([V(a, y1, b), V(a, y1, -b), V(a, yc, 0)], calle[0] ? muro : visto ? 0xa86a4e : lado); lisa([V(-a, y1, -b), V(-a, y1, b), V(-a, yc, 0)], calle[1] ? muro : visto ? 0xa86a4e : lado);
        lisa([V(A, yb, D), V(-A, yb, D), V(-a, y1 - .02, b - .1), V(a, y1 - .02, b - .1)], 0x4a3a2e);
      } else {
        const y2 = y1 + .5, col = h.real ? 0x9da3a3 : 0xa39d94; lisa([V(-a, y1 + .1, b), V(a, y1 + .1, b), V(a, y1 + .1, -b), V(-a, y1 + .1, -b)], col);
        for (const [x0, z0, x1, z1] of [[-a, b, a, b], [a, b, a, -b], [a, -b, -a, -b], [-a, -b, -a, b]]) { lisa([V(x0, y1, z0), V(x1, y1, z1), V(x1, y2, z1), V(x0, y2, z0)], muro); lisa([V(x1, y1, z1), V(x0, y1, z0), V(x0, y2, z0), V(x1, y2, z1)], 0xa8a097); }
        if (h.urbano && azar(s, 8) > .6) for (const f of [0, 1, 2, 3]) { const an = f * Math.PI / 2, x = a * .4, z = -b * .4, dx = Math.cos(an) * .6, dz = Math.sin(an) * .6; lisa([V(x + dx - dz, y1, z + dz + dx), V(x + dx + dz, y1, z + dz - dx), V(x + dx + dz, y1 + 1.5, z + dz - dx), V(x + dx - dz, y1 + 1.5, z + dz + dx)], 0x24516e); }
      }
    }
    const g0 = new T.Group(); g0.position.set(q.x, 0, q.z);
    for (const k in B) { const o = B[k], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(o.uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); const m = new T.Mesh(g, mats[k]); m.castShadow = m.receiveShadow = true; g0.add(m); }
    G.add(g0); mallas.push(g0);
  };
  while (cola.length && Math.hypot(cola[0].x, cola[0].z) < 1300) zona(cola.shift());
  const paso = (ms = 8) => { const t = performance.now(); while (cola.length && performance.now() - t < ms) zona(cola.shift()); return cola.length > 0; }; // las veredas, después
  return { grupo: G, lejos: 5000, paso, completar: () => paso(1e9), mover(p) { for (const m of mallas) { const d = Math.hypot(p.x - m.position.x, p.z - m.position.z); m.visible = d < this.lejos; for (const k of m.children) k.castShadow = d < 650; } } };
}
