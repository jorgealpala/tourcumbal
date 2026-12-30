// Parque principal de Cumbal. El contorno es el de OpenStreetMap (way 1228309978); círculos, jardín, jardineras
// y postes se midieron sobre imagen aérea, y los niveles y colores salen de fotos de 2023 y 2024.
// Coordenadas locales: u crece hacia el oriente (alcaldía) y v hacia el sur. No hay pila en el centro.
import * as T from 'three';
import { Obra } from './obra.js';
import { azar } from './util.js';
import { G6, MAD, letrero, banca, arbolFrondoso, palma, pinoAlto, poligono, murete, cinta } from './piezas.js';

/** Caída natural de la calle, de la iglesia a la alcaldía, respecto al nivel de la plaza baja. */
const CAIDA = [[-140, 1.9], [-116, 1], [-50, 1], [-42, .93], [-30, .6], [-13, -.2], [39, -.25], [57, -.35], [96, -.8]];
export function nivel(u) {
  if (u <= CAIDA[0][0]) return CAIDA[0][1];
  for (let i = 1; i < CAIDA.length; i++) if (u <= CAIDA[i][0]) { const [a, p] = CAIDA[i - 1], [b, q] = CAIDA[i]; return p + (q - p) * (u - a) / (b - a); }
  return CAIDA.at(-1)[1];
}
const ALTO = 1.1, MEDIO = .74, C = { u: -5.3, v: 4.85 }, R = 16.5, RT = 9.5, LINEA = -8; // tres niveles, centro de los círculos y tarima
const BORDE = 39.3, FONDO = 41.2;
const LADRILLO = 0xffffff, NARANJO = 0xe2562c, VERDE = 0x2f5b43, AMARILLO = 0xe5b52e, CEMENTO = 0xa8a49c;

/** Por dónde caminan los vecinos. */
export const PUNTOS = [[10, -4], [14, 12], [20, 20], [10, 23], [-2, 20], [24, 9], [33, 14], [36.8, -4], [36.8, -20], [36.8, -37], [18, -37.6], [2, -37.6], [-13, 20], [-24, 25], [-24, 10], [-16, 2], [-25, -7], [-27, -20], [-31.6, 1], [-34, 31], [-20, 33.2], [-6, 33.2], [22, 33], [36, 30]];

const JARDIN_O = [[-23.8, -34], [-22.4, -20.1], [-18.8, -10.8], ...arco(218, 303), [27.6, -33.4]].map(p => [...p]);
const JARDIN_E = [[9.4, -8.6], [19.5, -1.6], [25.2, 2.5], [31.8, 1.9], [34.2, -7.7], [34.4, -31.8], [31.6, -31.6]];
/** Puntos del círculo grande entre dos rumbos en grados (0 = oriente, crece hacia el sur). */
function arco(a, b, r = R + .5, n = 9) { return Array.from({ length: n }, (_, i) => { const t = (a + (b - a) * i / (n - 1)) * Math.PI / 180; return [C.u + Math.cos(t) * r, C.v + Math.sin(t) * r]; }); }

// ---------- letras YO ♥ CUMBAL ----------
const FORMAS = {
  Y: s => { s.moveTo(0, 1.4); s.lineTo(.36, 1.4); s.lineTo(.55, .98); s.lineTo(.74, 1.4); s.lineTo(1.1, 1.4); s.lineTo(.72, .64); s.lineTo(.72, 0); s.lineTo(.38, 0); s.lineTo(.38, .64); },
  O: s => { s.absarc(.6, .7, .7, 0, Math.PI * 2, false); const h = new T.Path(); h.absarc(.6, .7, .33, 0, Math.PI * 2, true); s.holes.push(h); },
  '♥': s => { s.moveTo(.62, .1); s.bezierCurveTo(.1, .55, -.08, .75, 0, 1.05); s.bezierCurveTo(.08, 1.35, .48, 1.4, .62, 1.08); s.bezierCurveTo(.76, 1.4, 1.16, 1.35, 1.24, 1.05); s.bezierCurveTo(1.32, .75, 1.14, .55, .62, .1); },
  C: s => { s.absarc(.68, .7, .7, .7, Math.PI * 2 - .7, false); s.lineTo(.68 + Math.cos(-.75) * .34, .7 + Math.sin(-.75) * .34); s.absarc(.68, .7, .34, Math.PI * 2 - .75, .75, true); },
  U: s => { s.moveTo(0, 1.4); s.lineTo(.36, 1.4); s.lineTo(.36, .55); s.absarc(.57, .55, .21, Math.PI, Math.PI * 2, false); s.lineTo(.78, 1.4); s.lineTo(1.14, 1.4); s.lineTo(1.14, .55); s.absarc(.57, .55, .57, 0, -Math.PI, true); },
  M: s => { for (const [i, p] of [[0, 0], [0, 1.4], [.38, 1.4], [.7, .8], [1.02, 1.4], [1.4, 1.4], [1.4, 0], [1.06, 0], [1.06, .82], [.7, .2], [.34, .82], [.34, 0]].entries()) s[i ? 'lineTo' : 'moveTo'](...p); },
  B: s => { s.moveTo(0, 0); s.lineTo(0, 1.4); s.lineTo(.6, 1.4); s.bezierCurveTo(1.1, 1.4, 1.1, .82, .8, .74); s.bezierCurveTo(1.22, .66, 1.18, 0, .64, 0); for (const y of [.26, .84]) { const h = new T.Path(); h.moveTo(.34, y); h.lineTo(.6, y); h.bezierCurveTo(.8, y, .8, y + .3, .6, y + .3); h.lineTo(.34, y + .3); s.holes.push(h); } },
  A: s => { s.moveTo(0, 0); s.lineTo(.42, 1.4); s.lineTo(.82, 1.4); s.lineTo(1.24, 0); s.lineTo(.88, 0); s.lineTo(.8, .28); s.lineTo(.44, .28); s.lineTo(.36, 0); const h = new T.Path(); h.moveTo(.52, .55); h.lineTo(.72, .55); h.lineTo(.62, .95); s.holes.push(h); },
  L: s => { for (const [i, p] of [[0, 0], [0, 1.4], [.36, 1.4], [.36, .34], [.95, .34], [.95, 0]].entries()) s[i ? 'lineTo' : 'moveTo'](...p); },
};
function letras(o) {
  // cada letra lleva su propio dibujo: cerros, laguna, espirales y tejidos
  const L = [...'YO♥CUMBAL'], c = document.createElement('canvas'); c.width = 256 * L.length; c.height = 256; const g = c.getContext('2d');
  const P = [['#2e9b8f', '#f2f2ea', '#4d9a3c'], ['#2f7a45', '#a83a2c', '#e9d9a8'], ['#4b8fc4', '#7a4526', '#d8893a'], ['#2c62a8', '#e8a43a', '#d8e6ee'], ['#c23a2c', '#e8a43a', '#8e1f2a'], ['#4d9a3c', '#6fb7dc', '#eef2e6'], ['#a02a3a', '#e6c04a', '#f2e2dc'], ['#d87a2a', '#2f7a45', '#8cc4de'], ['#3a4a8a', '#58a04a', '#b8d8ea']];
  P.forEach(([a, b, d], i) => {
    const x = i * 256; g.save(); g.beginPath(); g.rect(x, 0, 256, 256); g.clip(); g.fillStyle = d; g.fillRect(x, 0, 256, 256);
    if (i % 3 === 0) { g.fillStyle = a; g.beginPath(); g.moveTo(x, 150); g.quadraticCurveTo(x + 70, 60, x + 130, 130); g.quadraticCurveTo(x + 190, 50, x + 256, 140); g.lineTo(x + 256, 256); g.lineTo(x, 256); g.fill(); g.fillStyle = b; g.fillRect(x, 190, 256, 26); }
    else if (i % 3 === 1) { for (let k = 6; k > 0; k--) { g.fillStyle = k % 2 ? a : b; g.beginPath(); g.arc(x + 128 + (6 - k) * 4, 128, k * 28, 0, 7); g.fill(); } }
    else { for (let y = 0; y < 8; y++) for (let k = -1; k < 5; k++) { g.fillStyle = (y + k) % 2 ? a : b; g.beginPath(); g.moveTo(x + k * 64 + (y % 2) * 32, y * 32 + 32); g.lineTo(x + k * 64 + 32 + (y % 2) * 32, y * 32); g.lineTo(x + k * 64 + 64 + (y % 2) * 32, y * 32 + 32); g.fill(); } }
    g.restore();
  });
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  const mt = new T.MeshStandardMaterial({ map: tx, roughness: .6 }), G = new T.Group(), A = [1.1, 1.2, 1.24, 1.25, 1.14, 1.4, 1.1, 1.24, .95], total = A.reduce((s, a) => s + a + .16, -.16);
  let v = C.v + total / 2; const u = C.u + 5.6;
  L.forEach((l, i) => {
    const s = new T.Shape(); FORMAS[l](s); const giro = o.m(u, MEDIO + .02, v, Math.PI / 2);
    o.pieza(new T.ExtrudeGeometry(s, { depth: .3, bevelEnabled: true, bevelSize: .035, bevelThickness: .03, bevelSegments: 1, curveSegments: 14 }), 'estuco', 0xf2f0ea, giro);
    const f = new T.ShapeGeometry(s, 14), uv = f.attributes.uv, p = f.attributes.position; for (let k = 0; k < uv.count; k++) uv.setXY(k, (i + .02 + p.getX(k) / 1.45 * .96) / L.length, p.getY(k) / 1.42); f.translate(0, 0, .345); f.applyMatrix4(giro); G.add(new T.Mesh(f, mt));
    v -= A[i] + .16;
  });
  o.choque(u + .15, C.v, .5, total, MEDIO, MEDIO + 1.4); return G;
}
/** Frente curvo de la tarima, blanco con la cinta amarilla y las banderas pintadas. */
function frente() {
  const c = document.createElement('canvas'); c.width = 4096; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#e9e7e0'; g.fillRect(0, 0, 4096, 128);
  const onda = (x0, x1, cs) => { for (let x = x0; x < x1; x += 4) { const f = Math.min(1, (x - x0) / 160, (x1 - x) / 240), y = 26 + Math.sin(x / 95) * 7 + (1 - f) * 34, h = 82 * f; cs.forEach(([k, a, b]) => { g.fillStyle = k; g.fillRect(x, y + h * a, 4.5, h * (b - a) + .5); }); } };
  onda(820, 2050, [['#e8b81f', 0, .5], ['#1f3a7c', .5, .75], ['#b5232c', .75, 1]]); onda(2420, 3300, [['#b5232c', 0, .34], ['#f2f0ea', .34, .66], ['#2c7a44', .66, 1]]);
  g.fillStyle = '#4f8fb8'; g.fillRect(2160, 28, 120, 82); g.fillStyle = '#4d8a3e'; g.beginPath(); g.moveTo(2160, 78); g.lineTo(2205, 44); g.lineTo(2235, 66); g.lineTo(2256, 50); g.lineTo(2280, 78); g.lineTo(2280, 110); g.lineTo(2160, 110); g.fill(); g.strokeStyle = '#b5232c'; g.lineWidth = 6; g.strokeRect(2160, 28, 120, 82);
  g.fillStyle = '#d9a72a'; g.fillRect(0, 0, 4096, 15); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(70,64,54,${azar(i, 4) * .13})`; g.fillRect(azar(i, 1) * 4096, azar(i, 2) * 128, 2 + azar(i, 3) * 26, 1 + azar(i, 5) * 5); }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  const m = Math.acos((LINEA - C.u) / RT), g2 = new T.CylinderGeometry(RT + .02, RT + .02, MEDIO, 64, 1, true, Math.PI / 2 - m, 2 * m), me = new T.Mesh(g2, new T.MeshStandardMaterial({ map: tx, roughness: .85 }));
  me.position.set(C.u, MEDIO / 2, C.v); me.receiveShadow = true; return me;
}
/** Poste de dos brazos desiguales sobre dado de concreto. */
function poste(o, u, v, y, a) {
  o.cil('estuco', u, y, v, .42, .42, .3, CEMENTO, 8); o.cil('estuco', u, y + .3, v, .24, .24, .3, CEMENTO, 8); o.cil('metal', u, y + .6, v, .075, .06, 3.5, 0x9a8468, 9); o.choque(u, v, .5, .5, y, y + 4);
  for (const [s, l, h] of [[1, 1.7, 2.5], [-1, 1.15, 1.5]]) {
    const K = new T.CatmullRomCurve3([[0, 0], [.22, .55], [.62, .84], [1, 1]].map(([q, k]) => new T.Vector3(s * Math.cos(a) * l * q, y + 4 + h * k * .8, s * -Math.sin(a) * l * q))), e = K.getPoint(1);
    o.pieza(new T.TubeGeometry(K, 9, .04, 6), 'metal', 0x9a8468, o.m(u, 0, v)); o.caja('foco', u + e.x + s * Math.cos(a) * .16, e.y - .05, v + e.z - s * Math.sin(a) * .16, .52, .09, .2, 0xd9d9d4, { ry: a });
  }
}
/** Jardinera de bordes redondos: muro verde y coronamiento de ladrillo naranja. */
function jardinera(o, u, v, w, d, y, s, alto = .62) {
  const r = Math.min(w, d) / 2 * .92, P = []; for (const [sx, sz, t0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= 5; k++) { const t = (t0 + k / 5) * Math.PI / 2; P.push([u + sx * (w / 2 - r) + Math.cos(t) * r, v + sz * (d / 2 - r) + Math.sin(t) * r]); }
  poligono(o, 'hoja', 0x6b5a3c, P.map(([a, b]) => [u + (a - u) * .95, v + (b - v) * .95]), y - .4, y + alto - .1, {}); murete(o, [...P, P[0]], .3, y - .4, alto + .2, 'estuco', VERDE); murete(o, [...P, P[0]], .36, y + alto - .2, .2, 'adoquin', NARANJO); o.choque(u, v, w * .94, d * .94, y - .4, y + alto + .3);
  for (let i = 0; i < 34; i++) { const a = azar(i, s) * 6.28, q = Math.sqrt(azar(s, i)) * .42, e = .16 + azar(i, s, 2) * .22; o.esfera('hoja', u + Math.cos(a) * w * q, y + alto - .06, v + Math.sin(a) * d * q, e, [0x4f7a34, 0x5f8a3c, 0x3f6a30, 0x7a8a44][i % 4], { seg: 6, seg2: 5, esc: [1, .7, 1] }); }
}
/** Ruedo de ladrillo con palma y barandita amarilla. */
function ruedo(o, u, v, y, s) {
  o.cil('adoquin', u, y, v, 2.75, 2.75, .42, NARANJO, 28); o.cil('estuco', u, y + .42, v, 2.8, 2.8, .07, CEMENTO, 28); o.cil('hoja', u, y + .44, v, 2.45, 2.45, .08, 0x5f7a38, 24); o.choque(u, v, 4.6, 4.6, y, y + 1.3);
  for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20; o.caja('metal', u + Math.cos(a) * 2.6, y + .49, v + Math.sin(a) * 2.6, .025, .62, .025, AMARILLO); } for (const h of [.62, 1.05]) o.pieza(new T.TorusGeometry(2.6, .022, 5, 40).rotateX(Math.PI / 2), 'metal', AMARILLO, o.m(u, y + h, v));
  palma(o, u, y + .45, v, 1, s);
}
function juegos(o, u, v, y) {
  // columpios
  for (const s of [-1, 1]) for (const k of [-1, 1]) o.cil('metal', u - 6 + s * 2, y, v + k * .55, .05, .05, 2.75, s < 0 ? 0xc8332c : 0x2a62a8, 7, { rx: -k * .2 }); o.caja('metal', u - 6, y + 2.6, v, 4.3, .08, .08, AMARILLO); for (const s of [-1, 1]) { for (const k of [-.24, .24]) o.caja('metal', u - 6 + s + k, y + .55, v, .015, 2.05, .015, 0x777777); o.caja('madera', u - 6 + s, y + .5, v, .56, .05, .22, 0x3a7a4a); }
  // casita con rodadero
  for (const a of [-.8, .8]) for (const b of [-.8, .8]) o.cil('metal', u + 1 + a, y, v + b, .05, .05, 3, 0x2a62a8, 7); o.caja('madera', u + 1, y + 1.4, v, 1.8, .08, 1.8, 0xc8332c); o.pieza(new T.ConeGeometry(1.5, .9, 4).rotateY(Math.PI / 4), 'pintura', AMARILLO, o.m(u + 1, y + 3.4, v)); o.caja('pintura', u + 3.35, y + .7, v, 3.3, .07, .62, AMARILLO, { rz: -.45 }); for (const s of [-.33, .33]) o.caja('pintura', u + 3.35, y + .74, v + s, 3.3, .2, .05, 0xc8332c, { rz: -.45 }); for (let i = 0; i < 5; i++) o.caja('metal', u - .1 - (4 - i) * .1, y + .22 + i * .27, v, .05, .05, .8, 0x2f8a4a); o.choque(u + 1, v, 2, 2, y, y + 2);
  // sube y baja
  o.cil('metal', u + 1, y, v - 5, .09, .09, .55, 0x777777, 8); o.caja('madera', u + 1, y + .55, v - 5, 3.4, .07, .24, 0x3a8a5a, { rz: .16 });
}
/** Toldo de venta mirando a la plaza. */
function toldo(o, u, v, y, c, t, X, extra) {
  for (const a of [-1.2, 1.2]) for (const b of [-1.5, 1.5]) o.cil('metal', u + a, y, v + b, .035, .035, 2.25, 0xd8d8d8, 6); o.pieza(new T.ConeGeometry(2.5, .85, 4).rotateY(Math.PI / 4).scale(.88, 1, 1.05), 'hoja', c, o.m(u, y + 2.65, v)); o.caja('hoja', u, y + 2.05, v, 3, .22, 3.6, c);
  o.caja('madera', u + .8, y, v, .7, .92, 2.9, MAD, { choca: true }); for (let i = 0; i < 5; i++) o.cil('liso', u + .8, y + .92, v - 1.05 + i * .5, .1, .13, .16, [0xd8b070, 0xb0522a, 0xf0e8d8][i % 3], 9);
  const m = letrero(t, 1.9, .55, '#f4e8cc', '#7c1f2b'); m.position.set(u + 1.17, y + .5, v); m.rotation.y = Math.PI / 2; extra.push([m, o]); X.toldos.push([...o.aMundo(u + 2.2, v), t.replace('\n', ' ')]); X.gente.push([...o.aMundo(u - .3, v), G6 + Math.PI / 2, 'vende']);
}

export function parque(M, mats, y, X, extra) {
  const o = new Obra(mats, M, 0, y, 0, G6), B = BORDE, F = FONDO;
  // ---------- pisos, de la calle de la iglesia a la de la alcaldía ----------
  o.caja('ladrillo', (LINEA - 1 + B) / 2, -.5, 0, B - LINEA + 1, .5, 2 * F, LADRILLO, { piso: true }); // plaza baja
  o.caja('ladrillo', (-30 + LINEA) / 2, -.2, -1.5, LINEA + 30, .2 + MEDIO, 65, LADRILLO, { piso: true }); // terraza
  o.caja('ladrillo', (-B - 30) / 2, 0, 0, B - 30, ALTO, 2 * F, LADRILLO, { piso: true }); // franja de la iglesia
  o.choque(-19, -1.05, 22 - 1.2, 64.5, -.2, MEDIO); // nadie camina por debajo de la terraza
  for (const v of [F - .6, -F + .6]) o.caja('estuco', (LINEA - 1 + B) / 2, -.4, v, B - LINEA + 1, .415, 1.2, CEMENTO); for (const u of [B - .6]) o.caja('estuco', u, -.4, 0, 1.2, .417, 2 * F, CEMENTO); o.caja('estuco', -B + .5, 0, 0, 1, ALTO + .015, 2 * F, CEMENTO);
  cinta(o, 'ladrillo', LADRILLO, -30, LINEA - .9, 31, 36); cinta(o, 'estuco', CEMENTO, -30, LINEA - .9, 36, F + .2); cinta(o, 'ladrillo', LADRILLO, -30, LINEA - .9, -F + 1, -34); cinta(o, 'estuco', CEMENTO, -30, LINEA - .9, -F, -F + 1);
  for (const [a, b, c, d] of [[-B - 5.4, B + 2.6, F, F + 3.5], [-B - 5.4, B + 2.6, -F - 1.1, -F], [-B - 5.4, -B, -F, F], [B, B + 2.6, -F, F]]) cinta(o, 'estuco', CEMENTO, a, b, c, d); // andén hasta el sardinel
  for (const v of [33.5, -37.4]) o.caja('estuco', -29.7, 0, v, .7, .9, v > 0 ? 5 : 7, CEMENTO, { piso: true });
  o.caja('estuco', -19, -.1, 31.05, 22, MEDIO + .16, .32, CEMENTO); // muro que sostiene la terraza junto al andén sur
  // escalones de la plaza a la terraza, a lado y lado de la tarima
  for (const [v0, v1] of [[C.v + 8.4, 31.2], [-12.2, C.v - 8.4]]) for (let i = 0; i < 3; i++) o.caja('ladrillo', LINEA + (3 - i) * .2 - .1, -.05, (v0 + v1) / 2, (3 - i) * .4 + .2, .05 + MEDIO * (i + 1) / 4, v1 - v0, 0xe8cfc4, { piso: true });
  for (let i = 0; i < 1; i++) o.caja('ladrillo', -29.8, MEDIO - .02, .5, .8, (ALTO - MEDIO) / 2 + .02, 18, 0xe8cfc4, { piso: true });
  // tarima y círculos de concreto
  const m = Math.acos((LINEA - C.u) / RT), G = Array.from({ length: 33 }, (_, i) => { const t = -m + 2 * m * i / 32; return [C.u + Math.cos(t) * RT, C.v + Math.sin(t) * RT]; });
  poligono(o, 'ladrillo', LADRILLO, G, -.1, MEDIO, { piso: true, choca: true }); murete(o, G, .32, MEDIO - .02, .035, 'estuco', 0xe0ddd4);
  const anillo = (r0, r1, a, b, h) => o.pieza(new T.RingGeometry(r0, r1, 72, 1, a, b - a).rotateX(-Math.PI / 2), 'estuco', CEMENTO, o.m(C.u, h, C.v)), g = Math.acos((LINEA + 1 - C.u) / R), g2 = Math.acos((LINEA + 1 - C.u) / (RT + 2));
  anillo(R - .7, R + .7, -g, g, .014); anillo(R - .7, R + .7, Math.PI - (Math.PI - g) + .06, Math.PI + (Math.PI - g) - .06, MEDIO + .014); anillo(RT, RT + 1.8, -g2, g2, .013);
  for (const t of [-.42, .3, 1]) { const c = Math.cos(t), s = Math.sin(t), l = 13; o.caja('estuco', C.u + c * (R + l / 2 + .6), -.1, C.v + s * (R + l / 2 + .6), l, .112, 1.1, CEMENTO, { ry: -t }); }
  // ---------- jardín del norte, con el sendero en diagonal ----------
  const H = MEDIO + .07; for (const P of [JARDIN_O, JARDIN_E]) { poligono(o, 'cesped', 0x6f8f3e, P, -.2, H, { piso: true, choca: true }); murete(o, [...P, P[0]], .3, -.25, H + .3, 'estuco', VERDE); murete(o, [...P, P[0]], .36, H + .05, .12, 'pintura', 0xd9ae35); }
  juegos(o, 0, -23, H); for (const [u, v, a, s] of [[13, -26, 12, 1], [18, -22, 13.5, 2], [9.5, -17, 10.5, 3], [22, -29, 12.5, 4]]) pinoAlto(o, u, H, v, a, s);
  for (const [u, v, a, s] of [[14.5, -7.8, 5.4, 11], [21, -13, 6.2, 12], [27, -4, 5.6, 13], [31, -14, 6.4, 14], [26.5, -20, 6.6, 15], [31.5, -24, 5.8, 16], [21, -5, 5, 17], [29.5, -1.5, 4.4, 18], [24.6, -31.4, 4.6, 19]]) arbolFrondoso(o, u, H, v, a, s, 0);
  for (let i = 0; i < 26; i++) { const u = 12 + azar(i, 61) * 20, v = -30 + azar(i, 62) * 30, t = (v + 9) / (-31 + 9), e = 6 + t * 23; if (u < e + 3 || v > -8 + (u - 9) * .5) continue; o.esfera('hoja', u, H + .3, v, .45 + azar(i, 63) * .4, [0x3f6a30, 0x55803a, 0x4a7434][i % 3], { seg: 8, seg2: 6, esc: [1, .8, 1] }); }
  // ---------- jardineras de la calle de la iglesia y del costado sur; palmas ----------
  [[-36.2, -23.5], [-36.2, -13.8], [-36.2, 13], [-36.2, 22.6]].forEach(([u, v], i) => { jardinera(o, u, v, 3.8, 7.6, ALTO, i + 3); arbolFrondoso(o, u, ALTO + .5, v - 1.2, 4.6 + azar(i, 8) * 1.2, i + 30, i === 1 ? 1 : 0); });
  [[-22.3, 8.4], [-12, 9.4], [-2.3, 7.6], [7.3, 9], [17.3, 8], [28, 10.4]].forEach(([u, w], i) => { const h = Math.max(0, nivel(u)); jardinera(o, u, 37.9, w, 3.9, h, i + 13); if (i) for (const k of w > 8 ? [-2.3, 2.4] : [0]) arbolFrondoso(o, u + k, h + .5, 37.9, 4.7 + azar(i, k + 9) * 1.5, i * 3 + k + 50, i % 2 ? 1 : 0); });
  [[28.5, 9.1], [28.5, 19.2], [3.7, 27.6], [16.7, 28]].forEach(([u, v], i) => ruedo(o, u, v, 0, i + 1));
  // ---------- postes, bancas, tótem y letras ----------
  for (const [u, v, a] of [[-31, 13.1, .3], [-31, -9.8, .2], [-25.4, -24.9, 1.2], [-24, -17, 1.1], [-13, 25.7, .2], [17.6, 12.9, .5], [22, 21.5, .1], [33.5, 5, 1.3], [12.6, -4.5, -.4], [36.4, -36.5, .6], [6, -37.6, 0], [36, 31, .4]]) poste(o, u, v, u < -30 ? ALTO : u < LINEA ? MEDIO : 0, a);
  for (const [u, v, ry] of [[9, 20.6, -2.6], [23, 26, 2.8], [35.6, -12, 1.57], [35.6, -26, 1.57]]) bancaEn(o, u, v, 0, ry); for (const [u, v, ry] of [[-13, 29.8, Math.PI], [-20, 29.8, Math.PI], [-26, 29.8, Math.PI], [-20.8, -14, -2.2]]) bancaEn(o, u, v, MEDIO, ry);
  for (const [u, v] of [[C.u + 14, C.v - 7], [C.u + 13, C.v + 9.8]]) { o.cil('estuco', u, 0, v, .34, .34, .28, 0x76726c, 6, { choca: true }); o.cil('estuco', u, .28, v, .18, .18, .26, 0x5f5b56, 6); }
  o.caja('metal', -33, ALTO, 34, .6, 2.6, .24, 0x30343a, { choca: true }); o.caja('pintura', -32.68, ALTO + .5, 34, .04, 1.7, .5, 0xe8ecef); o.caja('metal', -33, ALTO + 2.75, 34, 1.3, .06, .8, 0x24364e, { rx: .15 });
  toldo(o, -33.4, -5.2, ALTO, 0xd0562a, 'CUY ASADO', X, extra); toldo(o, -33.4, 6.6, ALTO, 0x2a62a8, 'AGUAPANELA\nCON QUESO', X, extra); toldo(o, -33.4, 28.6, ALTO, 0xb8324a, 'HERVIDOS', X, extra);
  const L = letras(o), W = o.fin(); W.add(L, frente()); return W;
}
const bancaEn = (o, u, v, y, ry) => banca(Object.assign(Object.create(Object.getPrototypeOf(o)), o, { m: (a, b, c, d, e, f) => o.m(a, b + y, c, d, e, f), choque: (a, b, w, d, y0, y1, r) => o.choque(a, b, w, d, y0 + y, y1 + y, r) }), u, v, ry);
