// Árboles, frailejones, pasto, rocas y ganado: se siembran alrededor de la cámara, siempre en el mismo sitio.
import * as T from 'three';
import { Obra } from './obra.js';
import { azar, paso, ruido } from './util.js';
import { follaje } from './piezas.js';
const deformar = (g, f, s) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (ruido(x * 2.3 + s * 9 + 50, z * 2.3 + y * 1.7 + 50) - .5) * f; p.setXYZ(i, x * k, y * k, z * k); } return redondear(g); };
// normales de esfera: la copa se ve blanda y no facetada
export const redondear = g => { g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)) || 1, a = p.getX(i) / l + n.getX(i) * .1, b = p.getY(i) / l + n.getY(i) * .1, c = p.getZ(i) / l + n.getZ(i) * .1, m = Math.hypot(a, b, c); n.setXYZ(i, a / m, b / m, c / m); } return g; };
function modelos(mats) {
  const M = {}, hacer = (n, f, mat = 'hoja') => { const o = new Obra(mats); f(o); M[n] = o.fin().children[0].geometry; }; const bola = (o, x, y, z, r, sy, c, s, m = 'hoja') => { const g = deformar(new T.IcosahedronGeometry(1, 2), .55, s); g.scale(r, r * sy, r); o.pieza(g, m, c, o.m(x, y, z, s)); };
  // eucalipto: fuste claro y delgado con penachos sueltos hacia arriba
  hacer('eucalipto', o => { o.cil('hoja', 0, 0, 0, .24, .07, 13.5, 0xb3a48e, 7); const C = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, k = i / 8, r = 1.75 * (1 - k * .8) * (.7 + azar(i, 61) * .5), y = 4.6 + k * 8.8 + azar(i, 62) * .5, R = 1.35 - k * .5; C.push([Math.cos(a) * r, y, Math.sin(a) * r, R, R * .72]); o.cil('hoja', Math.cos(a) * r / 2, y - .45 - Math.hypot(r, .9) / 2, Math.sin(a) * r / 2, .05, .025, Math.hypot(r, .9), 0x9a8a74, 4, { ry: Math.PI / 2 - a, rx: Math.atan2(r, .9) }); } follaje(o, C, 460, .36, [0x465f45, 0x587455, 0x3d553c, 0x6b8464], 7); });
  hacer('cipres', o => { o.cil('hoja', 0, 0, 0, .24, .16, 2, 0x5b4431, 6); const C = []; for (let i = 0; i < 7; i++) { const k = i / 6, R = 1.75 * (1 - k * .82), a = i * 2.1; C.push([Math.cos(a) * .22, 1.9 + k * 6.6, Math.sin(a) * .22, R, 1.05]); } follaje(o, C, 480, .3, [0x263f26, 0x31502d, 0x203620, 0x3f5c36], 3); });
  hacer('arbusto', o => { const C = []; for (let i = 0; i < 6; i++) { const a = i * 1.9, r = i ? .62 + azar(i, 63) * .25 : 0; C.push([Math.cos(a) * r, .55 + (i % 2) * .3 + (i ? 0 : .35), Math.sin(a) * r, .72, .58]); } follaje(o, C, 300, .15, [0x3b5529, 0x4a6632, 0x5c7540, 0x344a26], 5); for (let i = 0; i < 9; i++) o.esfera('hoja', Math.cos(i * 2.4) * 1.15, .8 + azar(i) * .6, Math.sin(i * 2.4) * 1.15, .06, 0xe8c23a, { seg: 5, seg2: 4 }); });
  // frailejón: columna forrada de hojas secas y roseta crema; el joven es solo la roseta
  const roseta = (o, y, k) => { for (const [n, el, l, c, c2] of [[22, .02, .55, 0x7a874f, 0x8a9558], [20, .42, .55, 0x9aa468, 0xa8ae70], [17, .82, .5, 0xb3b67a, 0xbdbd80], [10, 1.22, .38, 0xc9c48a, 0xd2ca8e]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + el * 3, L = l * k * (.9 + azar(i, n) * .2), C = Math.cos(a), S = Math.sin(a), P = []; const p = (t, w) => { const r = .05 + Math.cos(el) * L * t, h = y + Math.sin(el) * L * t - t * t * .06; return [C * r - S * w, h, S * r + C * w]; }; for (const [t0, t1, w0, w1] of [[0, .5, .016, .032], [.5, 1, .032, .003]]) { const A = p(t0, -w0), B = p(t0, w0), D = p(t1, w1), E = p(t1, -w1); P.push(...A, ...D, ...B, ...A, ...E, ...D); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array.from({ length: P.length / 3 }, () => [C * .4, .85, S * .4]).flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(P.length / 3 * 2, 2)); o.pieza(g, 'hoja', i % 2 ? c : c2); } };
  hacer('frailejon', o => { o.cil('hoja', 0, 0, 0, .17, .2, 1.2, 0x4a3f36, 8); for (const [h, c] of [[.3, 0x5d4e40], [.52, 0x6b5a48], [.74, 0x75654f], [.96, 0x857259]]) o.cil('hoja', 0, h, 0, .245, .2, .25, c, 9); roseta(o, 1.2, 1); for (let i = 0; i < 5; i++) o.esfera('hoja', Math.cos(i * 1.3) * .07, 1.3, Math.sin(i * 1.3) * .07, .04, 0xd9b84a, { seg: 5, seg2: 4 }); });
  hacer('joven', o => { o.cil('hoja', 0, 0, 0, .16, .13, .16, 0x5d4e40, 7); roseta(o, .14, .9); });
  // de lejos basta con pocas hojas anchas: el páramo dibuja miles
  const rosetaLejos = (o, y, k) => { for (const [n, el, l, c] of [[9, .1, .55, 0x858f56], [8, .6, .54, 0xa4ac6d], [6, 1.05, .46, 0xc0bf84]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + el * 3, L = l * k, C = Math.cos(a), S = Math.sin(a), w = .075, R = .05 + Math.cos(el) * L, H = y + Math.sin(el) * L - .04, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([S * w, y, -C * w, C * R, H, S * R, -S * w, y, C * w], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 2].flatMap(() => [C * .4, .85, S * .4]), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(6, 2)); o.pieza(g, 'hoja', c); } };
  hacer('frailejonL', o => { o.cil('hoja', 0, 0, 0, .19, .22, .6, 0x5a4b3f, 5); o.cil('hoja', 0, .6, 0, .23, .2, .62, 0x7a6953, 5); rosetaLejos(o, 1.2, 1); });
  hacer('jovenL', o => rosetaLejos(o, .1, .9));
  const mata = (n, c, h, k) => hacer(n, o => { for (let i = 0; i < k; i++) { const a = azar(i, 1) * 6.3, r = azar(i, 2) * .2, l = h * (.6 + azar(i, 3) * .6), g = new T.BufferGeometry(), dx = Math.cos(a) * l * .55, dz = Math.sin(a) * l * .55, wx = -Math.sin(a) * .02, wz = Math.cos(a) * .02; g.setAttribute('position', new T.Float32BufferAttribute([-wx, 0, -wz, wx, 0, wz, dx, l, dz], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(6, 2)); o.pieza(g, 'hoja', c[i % c.length], o.m(Math.cos(a) * r, 0, Math.sin(a) * r)); } });
  mata('pasto', [0x7d9a48, 0x6b8a3e, 0x8fa858], .34, 22); mata('pajonal', [0xb89a55, 0xa5843f, 0xcdb477, 0xb0924c, 0x7f7a40], .8, 46);
  // chaparro: matorral bajo y tupido del páramo, de muchos copos menudos
  hacer('chaparro', o => { for (let i = 0; i < 15; i++) { const a = i * 2.4, r = .12 + .17 * Math.sqrt(i), y = .75 - r * .55 + azar(i, 8) * .16, e = .2 + azar(i, 9) * .13, g = deformar(new T.IcosahedronGeometry(1, 1), .9, i + 3); g.scale(e, e * 1.05, e); o.pieza(g, 'hoja', [0x3b4a2a, 0x2f3d24, 0x55602f, 0x46542c, 0x646a38][i % 5], o.m(Math.cos(a) * r, y, Math.sin(a) * r, a)); } for (let i = 0; i < 5; i++) o.cil('hoja', Math.cos(i * 1.3) * .1, 0, Math.sin(i * 1.3) * .1, .03, .02, .55, 0x4a3b2c, 4, { rz: Math.cos(i * 1.3) * -.5, rx: Math.sin(i * 1.3) * .5 }); });
  hacer('papa', o => { for (let i = 0; i < 5; i++) bola(o, Math.cos(i * 1.3) * .2, .25 + (i % 2) * .12, Math.sin(i * 1.3) * .2, .24, .8, 0x3f6b2c, i); for (let i = 0; i < 4; i++) o.esfera('hoja', Math.cos(i * 2) * .2, .55, Math.sin(i * 2) * .2, .045, 0xd9c8f0, { seg: 5, seg2: 4 }); });
  hacer('piedra', o => { const g = deformar(new T.IcosahedronGeometry(1, 2), .8, 5); g.scale(1, .7, .85); o.pieza(g, 'hoja', 0x7d756c); });
  const res = (o, c1, c2, lana) => { const e = lana ? .62 : 1; o.esfera('hoja', 0, 1.0 * e, 0, .52 * e, c1, { esc: [.85, .85, 1.75] }); if (!lana) o.esfera('hoja', .1, 1.15, -.3, .42, c2, { esc: [.9, .75, 1] }); o.esfera('hoja', 0, 1.32 * e, 1.12 * e, .25 * e, lana ? c2 : c1, { esc: [.8, .9, 1.5] }); o.cil('hoja', 0, .95 * e, .78 * e, .24 * e, .2 * e, .5 * e, c1, 7, { rx: .7 }); for (const [x, z] of [[-.27, .6], [.27, .6], [-.27, -.6], [.27, -.6]]) o.cil('hoja', x * e, 0, z * e, .065 * e, .09 * e, .8 * e, lana ? 0x3a332c : c1, 6); for (const s of [-1, 1]) o.caja('hoja', s * .27 * e, 1.42 * e, 1.0 * e, .2 * e, .05, .1 * e, c2); };
  hacer('vaca', o => res(o, 0xeee8de, 0x1e1a18)); hacer('normando', o => res(o, 0x8a5a38, 0xe8dcc8)); hacer('oveja', o => res(o, 0xe6dfcf, 0x4a4038, true));
  return M;
}
export function crearVegetacion(M, mats, escena) {
  const geo = modelos(mats), capas = {}, m4 = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), s = new T.Vector3(), Y = new T.Vector3(0, 1, 0), G = new T.Group(); G.name = 'vegetacion'; escena.add(G);
  const cap = { eucalipto: 1800, cipres: 1000, arbusto: 2600, frailejon: 1600, frailejonL: 4200, joven: 700, jovenL: 1600, chaparro: 900, pasto: 6500, pajonal: 5000, papa: 2600, piedra: 2200, vaca: 160, normando: 160, oveja: 200 };
  for (const k in cap) { const i = new T.InstancedMesh(geo[k], mats.hoja, cap[k]); i.count = 0; i.frustumCulled = false; i.receiveShadow = true; i.castShadow = !['pasto', 'pajonal', 'papa', 'frailejonL', 'jovenL'].includes(k); G.add(i); capas[k] = i; }
  const poner = (k, x, y, z, e, g, h = e) => { const c = capas[k]; if (c.count >= cap[k]) return; m4.compose(v.set(x, y, z), q.setFromAxisAngle(Y, g), s.set(e, h, e)); c.setMatrixAt(c.count++, m4); };
  let casas = null, uL = [1e9, 0], uC = [1e9, 0], factor = 1;
  const libre = (x, z, m) => !M.enVia(x, z, m) && !M.reservado(x, z, 1) && !M.muros.en(x, z).some(r => Math.hypot(r.x - x, r.z - z) < Math.hypot(r.mx, r.mz) + m) && !M.enLaguna(x, z) && !M.enCharca(x, z);
  const manchon = (x, z) => paso(.35, .65, ruido(x / 40, z / 40));
  function planta(x, z, i, j) { const L = Math.hypot(x - uL[0], z - uL[1]) > 48 ? 'L' : ''; const h = M.altura(x, z), c = azar(i, j, 41); if (h < 3480 + c * 60 || h > 4000 + c * 150 || !libre(x, z, .6)) return; const t = azar(i, j, 42), b = azar(i, j, 43); if (t < .3) poner('joven' + L, x, h - .05, z, .75 + b * .5, c * 40); else poner('frailejon' + L, x, h - .08, z, .8 + b * .35, c * 40, t < .8 ? .55 + b * .5 : 1.2 + b * .5); }
  function lejanas(px, pz) {
    for (const k of ['eucalipto', 'cipres', 'arbusto', 'frailejon', 'frailejonL', 'joven', 'jovenL', 'chaparro', 'piedra', 'vaca', 'normando', 'oveja']) capas[k].count = 0;
    const C = 13, R = Math.round(430 * factor / C), ci = Math.round(px / C), cj = Math.round(pz / C);
    const l = []; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = i * i + j * j; if (d <= R * R) l.push([d, ci + i, cj + j]); } l.sort((a, b) => a[0] - b[0]);
    // de cerca, los frailejones van en manchones: a uno o tres pasos unos de otros
    const cf = 2.6, rf = Math.round(92 * Math.min(1, factor + .15) / cf), fi = Math.round(px / cf), fj = Math.round(pz / cf); if (M.altura(px, pz) > 3380) for (let j = -rf; j <= rf; j++) for (let i = -rf; i <= rf; i++) { if (i * i + j * j > rf * rf) continue; const x = (fi + i + azar(fi + i, fj + j, 31) - .5) * cf, z = (fj + j + azar(fi + i, fj + j, 32) - .5) * cf; if (azar(fi + i, fj + j, 33) < .05 + .55 * manchon(x, z)) planta(x, z, fi + i, fj + j); }
    for (const [d2, i, j] of l) {
      const a = azar(i, j, 1), x = (i + azar(i, j, 2) - .5) * C, z = (j + azar(i, j, 3) - .5) * C, h = M.altura(x, z), centro = Math.hypot(x, z), b = azar(i, j, 4), g = a * 40, bosque = ruido(x / 130, z / 130); if (centro < 700 && a > .12) continue;
      const pend = M.pendiente(x, z, 4), alto = paso(3420, 3600, h + (b - .5) * 120), laderas = paso(.22, .4, pend); let k = null, e = .8 + b * .6;
      const p = azar(i, j, 5);
      if (h > 4080 + p * 260) { if (a < .22) { k = 'piedra'; e = .4 + b * b * 2.4; } }
      else if (alto > p) { if (h < 3860 && (a > .8 && ruido(x / 110 + 5, z / 110) > .6 || a > .95)) { k = 'chaparro'; e = .8 + b * 1.3; } else if (h > 3480 && d2 > 7 && a < .75) { const f = manchon(x, z), n = Math.round(f * 5 * (1 - paso(4000, 4150, h))); for (let w = 0; w < n; w++) planta(x + (azar(i, w, 21) - .5) * C, z + (azar(j, w, 22) - .5) * C, i * 7 + w, j); } else if (a > .91) { k = 'piedra'; e = .3 + b; } }
      else { const dens = .035 + laderas * .4 + paso(.62, .85, bosque) * .25; if (a < dens) k = p > .75 ? 'cipres' : p > .33 && laderas < .5 ? 'eucalipto' : 'arbusto'; else if (a > .985 && pend < .25) { k = ['vaca', 'normando', 'oveja', 'vaca'][Math.floor(b * 4)]; e = .95 + p * .15; } }
      if (k && libre(x, z, k === 'eucalipto' ? 3 : 1.5)) poner(k, x, h - (k === 'piedra' ? .15 * e : .08), z, e, g);
    }
    for (const k in capas) capas[k].instanceMatrix.needsUpdate = true;
  }
  function cercanas(px, pz) {
    for (const k of ['pasto', 'pajonal', 'papa']) capas[k].count = 0;
    const C = .85, R = Math.round(36 * factor / C), ci = Math.round(px / C), cj = Math.round(pz / C);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const d2 = i * i + j * j; if (d2 > R * R) continue; const I = ci + i, J = cj + j, a = azar(I, J, 11); if (a > .85 - .45 * d2 / (R * R)) continue;
      const x = (I + azar(I, J, 12) - .5) * C, z = (J + azar(I, J, 13) - .5) * C, v = M.via(x, z); if ((v && v.d < v.w + (v.v.t === 'residential' || v.v.t === 'tertiary' ? 2 : .5)) || M.reservado(x, z) || M.enLaguna(x, z) || M.enCharca(x, z) || M.muros.en(x, z).some(r => Math.hypot(r.x - x, r.z - z) < Math.max(r.mx, r.mz) + .3)) continue;
      const h = M.altura(x, z), le = 1 - (d2 / (R * R)) ** 2; if (h > 4330) continue; const b = azar(I, J, 14), pj = paso(3440, 3580, h + (b - .5) * 80); if (h > 4080 && b < (h - 4080) / 250) continue;
      if (pj > azar(I, J, 15)) poner('pajonal', x, h - .03, z, (.7 + b * .7) * le, a * 60); else if (ruido(x / 45 + 9, z / 45) > .72 && Math.hypot(x, z) > 800) { if (J % 2 === 0) poner('papa', x, h - .03, J * C, .8 + b * .5, a * 60); } else poner('pasto', x, h - .02, z, (.7 + b * .8) * le, a * 60);
    }
    for (const k of ['pasto', 'pajonal', 'papa']) capas[k].instanceMatrix.needsUpdate = true;
  }
  return { grupo: G, capas, refrescar() { uL = uC = [1e9, 0]; }, set factor(f) { factor = f; uL = uC = [1e9, 0]; }, mover(p, alto, prisa = false) { const lejosSuelo = alto > 90; if (Math.hypot(p.x - uL[0], p.z - uL[1]) > (prisa ? 110 : M.altura(p.x, p.z) > 3420 ? 24 : 45)) { uL = [p.x, p.z]; lejanas(p.x, p.z); } else if (!lejosSuelo && !prisa && Math.hypot(p.x - uC[0], p.z - uC[1]) > 6) { uC = [p.x, p.z]; cercanas(p.x, p.z); } for (const k of ['pasto', 'pajonal', 'papa']) capas[k].visible = !lejosSuelo; } };
}
