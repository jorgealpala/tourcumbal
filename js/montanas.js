// Volcán Cumbal, páramo y volcán Chiles. Los campos de fumarolas están donde se ven en la imagen aérea y donde
// terminan los senderos de OpenStreetMap; la cruz del Chiles sale de fotos de la cumbre.
import * as T from 'three';
import { Obra } from './obra.js';
import { azar, paso, ruido } from './util.js';
import { crearVapor } from './cielo.js';
import { redondear } from './vegetacion.js';
import { cartel } from './piezas.js';

/** [x, z, fuerza] de cada boca, por campo. */
export const FUMAROLAS = {
  verde: [[-10214, -5184, 9], [-10250, -5188, 6], [-10300, -5190, 5], [-10360, -5195, 4], [-10479, -5091, 2]],
  rastrojo: [[-11947, -4448, 6], [-11930, -4440, 4], [-11857, -4480, 3]],
  sur: [[-11663, -4194, 4], [-11770, -4078, 3]],
  oriente: [[-11401, -4460, 1.6], [-11457, -4403, 1.2]],
};
/** Costra de fumarola pintada: boca oscura, borde naranja, azufre y ceniza que se desvanece hacia afuera. */
function pintarCostra() {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), I = g.createImageData(n, n), D = I.data;
  const E = [[0, 0x2e2a22], [.045, 0x2e2a22], [.075, 0x9a641c], [.13, 0xc9a02c], [.24, 0xd9cf4e], [.4, 0xc6cc8c], [.62, 0xb9b8a4], [1, 0xa8a79c]], C = E.map(e => [e[0], e[1] >> 16, e[1] >> 8 & 255, e[1] & 255]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n * 2 - 1, v = y / n * 2 - 1, r1 = ruido(x / 46 + 9, y / 46 + 9), r2 = ruido(x / 13 + 40, y / 13), r3 = ruido(x / 4, y / 4 + 70), d0 = Math.hypot(u, v), d = Math.max(0, d0 * (.55 + r1 * .75 + (r2 - .5) * .35)), k = (y * n + x) * 4;
    let q = 0; while (q < C.length - 2 && C[q + 1][0] < d) q++; const a = C[q], b = C[q + 1], t = Math.min(1, Math.max(0, (d - a[0]) / (b[0] - a[0]))), l = .72 + r3 * .3 + r2 * .22; for (let m = 0; m < 3; m++) D[k + m] = Math.min(255, (a[m + 1] + (b[m + 1] - a[m + 1]) * t) * l);
    D[k + 3] = 255 * (1 - paso(.35, .8, d + (r2 - .5) * .3)) * (1 - paso(.8, .98, d0));
  }
  g.putImageData(I, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** La acuesta sobre el terreno, girada, con radio r. */
function parche(o, x, z, r, giro, alza = .06) {
  const g = new T.PlaneGeometry(r * 2, r * 2, 18, 18).rotateX(-Math.PI / 2).rotateY(giro), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + x, o.M.altura(o.x + p.getX(i) + x, o.z + p.getZ(i) + z) - o.y + alza, p.getZ(i) + z); g.computeVertexNormals(); o.pieza(g, 'costra');
}
/** Bloque de lava anguloso. */
export function bloque(o, x, y, z, w, h, d, color, s, choca = false) {
  const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), m = Math.max(Math.abs(X), Math.abs(Y), Math.abs(Z)), k = (1 / Math.pow(m, .8)) * (.86 + .2 * Math.sin(X * 3.1 + s) * Math.sin(Y * 3.7 + s * 2) + .12 * Math.cos(Z * 4.3 + s * 3)); p.setXYZ(i, X * k * w / 2, Y * k * h / 2, Z * k * d / 2); }
  g.computeVertexNormals(); o.pieza(g, 'roca', color, o.m(x, y, z, s * 1.7, (azar(s, 1) - .5) * .4, (azar(s, 2) - .5) * .4)); if (choca) o.choque(x, z, w * .75, d * .75, y - h / 2, y + h * .4, s * 1.7);
}
export function montanas(M, mats, y, X, escena, S) {
  const r = [], fin = (o, L = []) => { const g = o.fin(); L.forEach(m => g.add(m)); r.push(g); };
  // ---------- fumarolas: hueco oscuro, borde naranja, azufre y costra pálida ----------
  const conCostra = { ...mats, costra: new T.MeshStandardMaterial({ map: pintarCostra(), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) };
  X.fumarola = []; for (const k in FUMAROLAS) {
    const F = FUMAROLAS[k], [cx, cz] = F[0], o = new Obra(conCostra, M, cx, M.altura(cx, cz), cz, 0), v = [];
    F.forEach(([x, z, f], i) => {
      const a = x - cx, b = z - cz, t = Math.sqrt(f); parche(o, a, b, 8 + t * 5, i * 1.9 + cx); for (let q = 0; q < 3; q++) { const w = azar(i, q, 51) * 6.28, d = 5 + azar(i, q, 52) * (6 + t * 4); parche(o, a + Math.cos(w) * d, b + Math.sin(w) * d, 2 + azar(i, q, 53) * 3, w, .13); }
      for (let j = 0; j < 14; j++) { const q = azar(i, j) * 6.28, d = 2.5 + azar(j, i) * (5 + t * 3), e = .25 + azar(i, j, 4) ** 2 * 1.1, u = a + Math.cos(q) * d, w = b + Math.sin(q) * d; bloque(o, u, M.altura(cx + u, cz + w) - o.y + e * .2, w, e * 1.3, e, e, j % 4 ? 0x77736c : 0xbdb87c, j + i * 3); }
      v.push([x, M.altura(x, z), z, f]); X.fumarola.push([x, z]);
    });
    fin(o); X.vapores.push(crearVapor(escena, v, mats.tx.humo, k === 'verde' ? 40 : 26));
  }
  // ---------- roca de la cumbre: el «castillo» oscuro del nororiente y la colada de La Plazuela ----------
  { const o = new Obra(mats, M, -9820, 4625, -5420, 0); for (const [x, z, w, h, d, i] of [[-38, 8, 70, 46, 80, 1], [6, -4, 84, 60, 96, 2], [46, 10, 60, 48, 74, 3], [20, 30, 60, 34, 56, 4], [-16, -30, 60, 40, 50, 5]]) bloque(o, x, M.altura(o.x + x, o.z + z) - o.y - h * .16, z, w, h, d, [0x8d8388, 0x988d8c, 0x7d757c][i % 3], i, true); fin(o); }
  { const x0 = -11553, z0 = -4164, o = new Obra(mats, M, x0, M.altura(x0, z0), z0, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 12 + i * 6, x = Math.cos(a) * d, z = Math.sin(a) * d * .75, e = 8 + azar(i, 2) * 12; bloque(o, x, M.altura(x0 + x, z0 + z) - o.y + e * .12, z, e, e * .62, e * .85, i % 2 ? 0x4d4a44 : 0x5a554c, i + 2, true); } fin(o); }
  { const v = S.volcan, o = new Obra(mats, M, v.x, M.altura(v.x + 8, v.z - 30), v.z, 0), L = []; for (let i = 0; i < 120; i++) { const a = azar(i, 1) * 6.28, d = 6 + azar(i, 2) * 90, x = Math.cos(a) * d, z = Math.sin(a) * d, e = .2 + azar(i, 3) ** 3 * 1.7; bloque(o, x, M.altura(v.x + x, v.z + z) - o.y + e * .2, z, e * 1.3, e, e, [0x77736c, 0x8a8478, 0x6a5f58][i % 3], i, e > 1); } fin(o); const c = new Obra(mats, M, v.x + 23, M.altura(v.x + 23, v.z - 24) - .1, v.z - 24, 0); cartel(c, L, 'VOLCÁN CUMBAL\nSuba con guía', 0, 0, -2.2, 1.7); fin(c, L); X.gente.push([v.x + 21, v.z - 14, -2, 'guia volcan']); }
  // ---------- cumbre del Chiles: cruz sobre un montón de rocas ----------
  {
    const s = S.chiles, o = new Obra(mats, M, s.x, y.chiles, s.z, 0), C = [0x6b4a3c, 0x7d5a48, 0x4b4340, 0x8a7468, 0xa9a48e], cinta = [0xc22a30, 0xf0f0f0, 0x2a4a9a, 0xe2b52e];
    for (let i = 0; i < 16; i++) { const a = i * 2.4, d = i < 5 ? .5 : 1 + azar(i, 1) * 1.3, e = .45 + azar(i, 2) * .75; bloque(o, Math.cos(a) * d, e * .22 + (i < 5 ? .4 : 0), Math.sin(a) * d, e * 1.3, e, e, C[i % 5], i + 1); } o.choque(0, 0, 2.6, 2.6, 0, 1.2);
    // cruz de unos 3 m, ladeada: perfil claro, remates de anillo, placa oscura y cintas
    const i6 = .1, px = h => .1 + h * i6, AN = [[px(3.25), 3.25], [px(2.25) - .66, 2.32], [px(2.25) + .66, 2.18]]; o.caja('metal', px(1.8), .45, 0, .08, 2.7, .08, 0xd8dadb, { rz: -i6 }); o.caja('metal', px(2.25), 2.21, 0, 1.15, .07, .07, 0xd8dadb, { rz: -i6 }); for (const [x, h] of AN) o.pieza(new T.TorusGeometry(.085, .018, 6, 14), 'metal', 0x8a6a34, o.m(x, h, 0)); o.caja('metal', px(1.65), 1.45, .06, .22, .4, .03, 0x1f2f38, { rz: -i6 });
    for (let i = 0; i < 14; i++) o.caja('hoja', px(2.1) + (azar(i, 1) - .5) * .4, 1.75 + azar(i, 2) * .35, (azar(i, 3) - .5) * .2, .05, .2 + azar(i, 4) * .35, .015, cinta[i % 4], { rz: (azar(i, 5) - .5) * 1.4, ry: azar(i, 6) * 3 });
    for (let i = 0; i < 170; i++) { const a = azar(i, 11) * 6.28, d = 4 + azar(i, 12) ** .7 * 58, x = Math.cos(a) * d, z = Math.sin(a) * d, e = .25 + azar(i, 13) ** 2 * 2; if (x > -8 && x < 1 && z > 5 && z < 16) continue; bloque(o, x, M.altura(s.x + x, s.z + z) - o.y + e * .2, z, e * 1.3, e, e, C[i % 4], i, e > 1.1); }
    for (let i = 0; i < 6; i++) { const e = 15 - i * 1.6, x = -70 + Math.cos(i * 2.1) * i * 2.6, z = -136 + Math.sin(i * 2.1) * i * 2.6; bloque(o, x, M.altura(s.x + x, s.z + z) - o.y + e * .3, z, e, e * 1.35, e, i % 2 ? 0x5a4c42 : 0x7d6448, i + 3, true); } fin(o);
  }
  // ---------- páramo: solo el camino de tierra y una tabla pequeña ----------
  { const s = S.paramo, x = 2.6, z = -6, o = new Obra(mats, M, s.x + x, M.altura(s.x + x, s.z + z) - .1, s.z + z, 0), L = []; cartel(o, L, 'PÁRAMO\nMirar sí, arrancar no', 0, 0, .5, 1.3); fin(o, L); }
  return r;
}
