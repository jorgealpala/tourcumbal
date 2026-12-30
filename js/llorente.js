// Institución Educativa José Antonio Llorente: manzana completa entre las calles 20 y 21 y las carreras 7 y 8.
// Fachadas de panoramas de abril de 2024; cubiertas y patios, de imagen aérea. Lo que no se ve desde la calle va liso.
// Origen local en la esquina SO: x crece al oriente por la Calle 20 y z al sur; la Calle 21 queda en z = -81.
import * as T from 'three';
import { azar, rect, aMundo, aLocal } from './util.js';
import { Obra2, propios, cuadro, lamina, barra, curva, moto, posteLuz, cables } from './cabildo.js';

const SO = { x: 253, z: -34.5 }, GIRO = -.0987, Q = Math.PI / 2, ANCHO = 80.25;
const VER = 0xbab87c, CRE = 0xe6d1ab, ZOC = 0xaca66e, MAR = 0xd8d8d4, VID = 0x3c4144, ASB = 0xa3a3a0, REV = 0xb5a690, CON = 0xb6b2aa, AND = 0xa8a095;
const marco = rect(SO.x, SO.z, 0, 0, GIRO), L = (x, z) => aLocal(marco, x, z);

export function prepararLlorente(M, y) { M.reservar(...aMundo(marco, 41.4, -33), 88, 100, GIRO); } // con andenes y separador, para que no les nazca pasto

// ---------- constructor ----------
const PROPIAS = { onda: [1.4, 1.8], trans: [1.4, 1.8], lona: [1.4, 1.8], reja: [1, 1], orna: [1, 1], romb: [.6, .6], barro: [6, 6] };
class Manzana extends Obra2 {
  /** Las láminas propias se proyectan en metros; en las cubiertas la onda sigue la caída. */
  pieza(g, mat, color, mtx) {
    const e = PROPIAS[mat]; if (!e) return super.pieza(g, mat, color, mtx); if (g.index) g = g.toNonIndexed(); if (mtx) g.applyMatrix4(mtx);
    const p = g.attributes.position, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c).normalize(); const t = Math.abs(b.x) > Math.abs(b.z), pared = Math.abs(b.y) < .3; for (let k = i; k < i + 3; k++) { uv[k * 2] = (t ? p.getZ(k) : p.getX(k)) / e[0]; uv[k * 2 + 1] = (pared ? p.getY(k) : t ? p.getX(k) : p.getZ(k)) / e[1]; } }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return super.pieza(g, mat, color);
  }
  h(x, z) { return this.M.altura(...this.aMundo(x, z)) - this.y; }
}
const cuatro = (a, b, c, d) => [a, b, c, a, c, d], PLA = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
function tris(o, mat, col, P) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(P.length * 2, 2)); g.computeVertexNormals(); o.pieza(g, mat, col); }
/** Piso acostado sobre el terreno, con canto. P: esquinas NO, NE, SE, SO. */
function faja(o, mat, col, P, alza, { piso = true, canto = .3, paso = 3 } = {}) {
  const [A, B, C, D] = P, nx = Math.max(1, Math.ceil(Math.max(B[0] - A[0], C[0] - D[0]) / paso)), nz = Math.max(1, Math.ceil(Math.max(D[1] - A[1], C[1] - B[1]) / paso)), V = [];
  const W = (i, j, e = alza) => { const s = i / nx, t = j / nz, x = (A[0] * (1 - s) + B[0] * s) * (1 - t) + (D[0] * (1 - s) + C[0] * s) * t, z = (A[1] * (1 - s) + B[1] * s) * (1 - t) + (D[1] * (1 - s) + C[1] * s) * t; return [x, o.h(x, z) + e, z]; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = W(i, j), b = W(i + 1, j), c = W(i + 1, j + 1), d = W(i, j + 1); V.push(...cuatro(d, c, b, a)); if (piso) o.piso((a[0] + b[0] + c[0] + d[0]) / 4, (a[2] + c[2] + b[2] + d[2]) / 4, Math.max(b[0], c[0]) - Math.min(a[0], d[0]) + .02, Math.max(d[2], c[2]) - Math.min(a[2], b[2]) + .02, (a[1] + b[1] + c[1] + d[1]) / 4); }
  if (canto) { const e = alza - canto; for (let i = 0; i < nx; i++) V.push(...cuatro(W(i + 1, 0), W(i, 0), W(i, 0, e), W(i + 1, 0, e)).reverse(), ...cuatro(W(i, nz), W(i + 1, nz), W(i + 1, nz, e), W(i, nz, e)).reverse()); for (let j = 0; j < nz; j++) V.push(...cuatro(W(0, j), W(0, j + 1), W(0, j + 1, e), W(0, j, e)).reverse(), ...cuatro(W(nx, j + 1), W(nx, j), W(nx, j, e), W(nx, j + 1, e)).reverse()); }
  tris(o, mat, col, V);
}
/** Bordillo o viga que sigue la caída del suelo, de a hasta b. */
function tendido(o, mat, col, a, b, alza, alto, ancho, n = 1) { for (let i = 0; i < n; i++) { const P = k => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], [x, z] = P(i), [u, v] = P(i + 1), y0 = o.h(x, z), y1 = o.h(u, v), dx = u - x, dz = v - z, l = Math.hypot(dx, dz); o.pieza(new T.BoxGeometry(l + .02, alto, ancho), mat, typeof col === 'function' ? col(i) : col, new T.Matrix4().makeBasis(new T.Vector3(dx, y1 - y0, dz).normalize(), new T.Vector3(0, 1, 0), new T.Vector3(-dz / l, 0, dx / l)).setPosition((x + u) / 2, (y0 + y1) / 2 + alza - alto / 2, (z + v) / 2)); } }
/** Lámina inclinada: ya y yb son las cotas al norte y al sur (eje z) o a oeste y oriente (eje x). */
function plancha(o, mat, col, x0, x1, z0, z1, ya, yb, eje = 'z', g = .06) { const P = (x, z, e) => { const t = eje === 'z' ? (z - z0) / (z1 - z0) : (x - x0) / (x1 - x0); return [x, ya + (yb - ya) * t + e, z]; }, a = P(x0, z0, g), b = P(x1, z0, g), c = P(x1, z1, g), d = P(x0, z1, g), A = P(x0, z0, 0), B = P(x1, z0, 0), C = P(x1, z1, 0), D = P(x0, z1, 0); tris(o, mat, col, [...cuatro(d, c, b, a), ...cuatro(A, B, C, D), ...cuatro(D, C, c, d), ...cuatro(C, B, b, c), ...cuatro(B, A, a, b), ...cuatro(A, D, d, a)]); }
/** Dos aguas; k es la posición de la cumbrera a lo ancho. */
function dosAguas(o, x0, x1, z0, z1, y0, y1, eje, k = null, yb = y0, col = ASB) { if (eje === 'z') { k ??= (x0 + x1) / 2; plancha(o, 'onda', col, x0, k, z0, z1, y0, y1, 'x'); plancha(o, 'onda', col, k, x1, z0, z1, y1, yb, 'x'); } else { k ??= (z0 + z1) / 2; plancha(o, 'onda', col, x0, x1, z0, k, y0, y1); plancha(o, 'onda', col, x0, x1, k, z1, y1, yb); } }
/** Copas de árbol y matas: ramilletes de hojas en lámina calada alrededor de un núcleo oscuro. */
function ramaje(o, copas, n, tam, tonos, s) {
  const v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(); tonos.forEach((col, t) => {
    const P = [], N = [], U = []; for (let i = t; i < n; i += tonos.length) { const [cx, cy, cz, rx, ry] = copas[i % copas.length], h = azar(i, s, 1) * 6.283, k = azar(i, s, 2) * 2 - 1, q = Math.sqrt(1 - k * k), r = .8 + azar(i, s, 3) * .25; v.set(Math.cos(h) * q, k, Math.sin(h) * q); const x = cx + v.x * rx * r, y = cy + v.y * ry * r, z = cz + v.z * rx * r;
      a.set(azar(i, s, 4) - .5, azar(i, s, 5) - .5, azar(i, s, 6) - .5).cross(v).normalize(); b.crossVectors(v, a).addScaledVector(v, (azar(i, s, 7) - .5) * 1.4).normalize(); const e = tam * (.75 + azar(i, s, 8) * .5) / 2; v.y += .4; v.normalize(); for (const [f, g] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(x + (a.x * f + b.x * g) * e, y + (a.y * f + b.y * g) * e, z + (a.z * f + b.z * g) * e); N.push(v.x, v.y, v.z); U.push((f + 1) / 2, (g + 1) / 2); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); o.pieza(g, 'mata', col); });
  for (const [x, y, z, rx, ry] of copas) o.esfera('hoja', x, y, z, 1, new T.Color(tonos[0]).multiplyScalar(.45).getHex(), { seg: 8, seg2: 6, esc: [rx * .5, ry * .5, rx * .5] });
}
function arco(w, r, y, n = 6) { const a = w / 2, R = (a * a + r * r) / (2 * r), t = r >= a ? Q : Math.asin(a / R); return Array.from({ length: n + 1 }, (_, i) => { const k = -t + 2 * t * i / n; return [Math.sin(k) * R, y - R + Math.cos(k) * R]; }); }
/** Una cara de edificio: s corre a lo largo, f sale hacia afuera, y es el nivel del andén de referencia. */
class Cara {
  constructor(o, G, ry, x, z, sg = 1) { Object.assign(this, { o, G, ry, x, z, sg, y: 0 }); }
  pos(s, f) { const c = Math.cos(this.ry), n = Math.sin(this.ry), k = s * this.sg; return [this.x + k * c + f * n, this.z - k * n + f * c]; }
  h(s, f = .3) { return this.o.h(...this.pos(s, f)); }
  K(mat, s, y, f, a, h, g, col, e = {}) { const [x, z] = this.pos(s, f); this.o.caja(mat, x, this.y + y, z, a, h, g, col, { ry: this.ry, ...e }); return this; }
  /** Varilla de ventana: sólo las caras que se ven desde la calle. */
  vara(mat, s, y, f, a, h, g, col) { const b = new T.BoxGeometry(a, h, g), i = [...b.index.array], [x, z] = this.pos(s, f); b.setIndex(h > a ? [...i.slice(0, 12), ...i.slice(24, 30)] : i.slice(12, 30)); this.o.pieza(b, mat, col, this.o.m(x, this.y + y + h / 2, z, this.ry)); }
  plano(mat, s, y, f, a, h, col) { const [x, z] = this.pos(s, f); this.o.pieza(new T.PlaneGeometry(a, h), mat, col, this.o.m(x, this.y + y + h / 2, z, this.ry)); }
  forma(mat, s, f, S, esp, col) { const [x, z] = this.pos(s, f); this.o.pieza(new T.ExtrudeGeometry(S, { depth: esp, bevelEnabled: false, curveSegments: 6 }), mat, col, this.o.m(x, this.y, z, this.ry)); }
  /** Muro de a..b con su cara en f. alto: número o perfil [[s,y]…]. Vano: [centro, ancho, y, alto, flecha del arco]. */
  pared(mat, a, b, y0, alto, col, vanos = [], { f = 0, esp = .3 } = {}) {
    const m = (a + b) / 2, P = Array.isArray(alto) ? alto : [[a, alto], [b, alto]], S = new T.Shape([[a, y0], ...P, [b, y0]].map(([s, y]) => new T.Vector2(this.sg * (s - m), y)));
    for (const [s, v, y, h, r = 0] of vanos) { const p = new T.Path(), c = this.sg * (s - m), k = v / 2; p.moveTo(c - k, y); if (r) for (const [X, Y] of arco(v, r, y + h, 10)) p.lineTo(c + X, Y); else { p.lineTo(c - k, y + h); p.lineTo(c + k, y + h); } p.lineTo(c + k, y); p.lineTo(c - k, y); S.holes.push(p); }
    this.forma(mat, m, f - esp, S, esp, col); return this;
  }
  /** Ventana: vidrio, marco, hojas, fila de montantes, reja de lámina y alféizar. */
  ventana(s, y, w, h, { f = 0, hojas = 4, mont = 0, reja = null, alf = true, tapa = 0, r = 0, tapaCol = 0xe9ebe8 } = {}) {
    const K = (...a) => this.vara(...a), F = f - .15, noche = azar(Math.round(s * 9), Math.round(y * 7), this.sg + 5) > .88 ? 'vidrio' : 'cristal';
    if (r) { const S = new T.Shape([[-w / 2, y], [w / 2, y], ...arco(w, r, y + h, 10).reverse()].map(p => new T.Vector2(...p))); this.forma('cristal', s, f - .24, S, .03, VID); const A = arco(w, r, y + h, 10), B = arco(w - .1, r - .05, y + h - .05, 10), R = new T.Shape([...A, ...B.reverse()].map(p => new T.Vector2(...p))); this.forma('liso', s, f - .17, R, .05, MAR); K('liso', s, y + h - r, F, w, .05, .05, MAR); K('liso', s, y, F, .05, h, .05, MAR); for (const k of [-1, 1]) K('liso', s + k * (w / 2 - .025), y, F, .05, h - r, .05, MAR); }
    else {
      this.plano(noche, s, y, f - .21, w, h, VID); for (const k of [-1, 1]) K('liso', s + k * (w / 2 - .025), y, F, .05, h, .05, MAR); for (const k of [0, h - .05]) K('liso', s, y + k, F, w, .05, .05, MAR); for (let i = 1; i < hojas; i++) K('liso', s - w / 2 + w * i / hojas, y, F, .045, h, .05, MAR); if (mont) K('liso', s, y + h * (1 - mont), F, w, .04, .05, MAR);
      if (tapa) for (let i = 0; i < hojas; i++) if (azar(i, Math.round(s * 5), 9) > .25) this.plano('liso', s - w / 2 + w * (i + .5) / hojas, y + .05, f - .195, w / hojas - .04, h * tapa, tapaCol);
    }
    if (reja) this.plano(reja, s, y, f - .03, w, h, 0xe6e6e2); if (alf) this.K('estuco', s, y - .09, f + .03, w + .14, .09, .14, CRE); return this;
  }
  rotulo(fn, s, y, w, h, f, px = 512, e = {}) { const m = fn.isMesh ? fn : cuadro(fn, w, h, px, e), [x, z] = this.pos(s, f); m.position.set(x, this.y + y + h / 2, z); m.rotation.y = this.ry; this.G.push(m); return m; }
}
const pilares = (c, S, y0, y1, w = .45, f = .04, g = .4) => { for (const s of S) c.K('estuco', s, y0, f - g / 2 + .03, w, y1 - y0, g, CRE); };
const texto = (g, t, x, y, px, col, max = 1e4, peso = 700, fam = 'Bricolage, sans-serif') => { g.font = `${peso} ${px}px ${fam}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; const w = g.measureText(t).width; g.save(); g.translate(x, y); if (w > max) g.scale(max / w, 1); g.fillText(t, 0, 0); g.restore(); };

// ---------- láminas pintadas ----------
/** Escudo simplificado: volcán, estrella y libro abierto. */
function escudo(g, x, y, e) {
  g.save(); g.translate(x, y); g.beginPath(); g.moveTo(-e, -e); g.lineTo(e, -e); g.lineTo(e, e * .35); g.quadraticCurveTo(e * .9, e * 1.05, 0, e * 1.3); g.quadraticCurveTo(-e * .9, e * 1.05, -e, e * .35); g.closePath(); g.fillStyle = '#f4f2ea'; g.fill(); g.save(); g.clip();
  g.fillStyle = '#8cc8e4'; g.beginPath(); g.moveTo(-e, -e); g.lineTo(e, -e); g.lineTo(-e, e); g.fill(); g.fillStyle = '#4d8a48'; g.beginPath(); g.moveTo(-e, 0); g.lineTo(-e * .35, -e * .5); g.lineTo(e * .3, -e * .28); g.lineTo(-e, e); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-e * .6, -e * .3); g.lineTo(-e * .35, -e * .52); g.lineTo(-e * .1, -e * .34); g.fill(); g.fillStyle = '#d9b03a'; g.fillRect(-e * .05, e * .22, e * .36, e * .4); g.fillRect(e * .35, e * .22, e * .36, e * .4); g.fillStyle = '#ecc832'; g.fillRect(-e, -e, 2 * e, e * .26); g.restore(); g.lineWidth = e * .1; g.strokeStyle = '#1d1d1b'; g.stroke(); g.restore();
}
function pendon(g, w, h) {
  g.fillStyle = '#1f5a48'; g.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; g.fillStyle = 'rgba(60,150,140,.28)'; g.beginPath(); g.moveTo(w / 2, h * .45); g.lineTo(w / 2 + Math.cos(a) * w, h * .45 + Math.sin(a) * w); g.lineTo(w / 2 + Math.cos(a + .17) * w, h * .45 + Math.sin(a + .17) * w); g.fill(); }
  texto(g, 'INSTITUCION EDUCATIVA', w / 2, h * .07, h * .062, '#fff', w * .8); texto(g, '¨JOSÉ ANTONIO LLORENTE¨', w / 2, h * .145, h * .076, '#fff', w * .92, 800);
  for (const k of [-1, 1]) for (let i = 0; i < 9; i++) { const a = .5 + i * .24, x = w / 2 + k * Math.sin(a) * w * .31, y = h * .37 + Math.cos(a) * h * .2; g.fillStyle = i % 2 ? '#9cc860' : '#7db048'; g.save(); g.translate(x, y); g.rotate(-k * (a - .9)); g.beginPath(); g.ellipse(0, 0, h * .042, h * .018, 0, 0, 7); g.fill(); g.restore(); }
  texto(g, '55', w / 2, h * .345, h * .25, '#e4e9ec', w * .5, 800); g.fillStyle = '#d5ac3c'; g.fillRect(w * .24, h * .485, w * .52, h * .075); texto(g, 'Aniversario', w / 2, h * .523, h * .062, '#3c2c08'); escudo(g, w / 2, h * .645, h * .055); texto(g, '1967 - 2022', w / 2, h * .765, h * .062, '#fff'); texto(g, 'Construimos presente para un mejor futuro !', w / 2, h * .835, h * .055, '#f0cf5a', w * .94);
  g.fillStyle = '#10110f'; g.fillRect(0, h * .885, w, h * .1); for (let i = 0; i < 8; i++) { const a = g.createLinearGradient(0, h * .9, 0, h * .97); a.addColorStop(0, ['#9cc0d4', '#c8d8dc', '#a8b8a0', '#b8cce0'][i % 4]); a.addColorStop(1, ['#5a7a44', '#8a7a5c', '#4c6a8a', '#8a5a4a'][i % 4]); g.fillStyle = a; g.fillRect(w * (i + .08) / 8, h * .9, w * .105, h * .07); }
}
/** Mural de la esquina SE: versión propia y simplificada de sus motivos. */
function mural(g, w, h) {
  const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#e8b447'); d.addColorStop(1, '#d99a3c'); g.fillStyle = d; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,240,205,.55)'; g.beginPath(); g.ellipse(w * azar(i, 1), h * (.08 + azar(i, 2) * .26), w * .07, h * .03, 0, 0, 7); g.fill(); }
  for (const [c, y, a, k] of [['#3e6a44', .52, .1, 3], ['#2c5236', .64, .06, 5]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 24; i++) g.lineTo(w * i / 24, h * (y - Math.abs(Math.sin(i * .42 + k)) * a)); g.lineTo(w, h); g.fill(); }
  const el = (x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }, X = w * .5, Y = h * .36;
  for (const k of [-1, 1]) { const x = X + k * w * .3; for (let i = 0; i < 5; i++) el(x + k * w * .035 * i, Y + h * (.09 - i * .035), w * .075, h * .03, i % 2 ? '#2f6da8' : '#4a90c4', -k * (.25 + i * .18)); el(x - k * w * .02, Y, h * .085, h * .085, '#3a78b0'); el(x - k * w * .02, Y - h * .01, h * .05, h * .05, '#f1ead8'); el(x - k * w * .02, Y - h * .01, h * .03, h * .03, k < 0 ? '#c23a34' : '#2a55a0'); }
  g.fillStyle = '#d9a52c'; g.beginPath(); for (let i = 0; i <= 10; i++) { const a = Math.PI + i * Math.PI / 10; g.lineTo(X + Math.cos(a) * w * (i % 2 ? .15 : .19), Y - h * .08 + Math.sin(a) * h * (i % 2 ? .16 : .25)); } g.fill(); el(X, Y + h * .03, w * .13, h * .24, '#8cc4dc'); g.fillStyle = '#e4b438'; g.fillRect(X - w * .125, Y - h * .13, w * .25, h * .045); el(X, Y - h * .11, w * .022, h * .035, '#2c58a8');
  for (const k of [-1, 1]) { el(X + k * w * .055, Y + h * .01, w * .036, h * .045, '#20506a'); el(X + k * w * .055, Y + h * .01, w * .025, h * .032, '#e8842c'); el(X + k * w * .055, Y + h * .01, w * .008, h * .02, '#1c1c1c'); } g.fillStyle = '#5a9ab8'; g.beginPath(); g.moveTo(X, Y + h * .02); g.lineTo(X - w * .022, Y + h * .13); g.lineTo(X + w * .022, Y + h * .13); g.fill(); el(X, Y + h * .185, w * .045, h * .018, '#c8503c');
  for (const x of [.13, .87]) { g.fillStyle = '#5c4a34'; g.fillRect(w * x - w * .016, h * .6, w * .032, h * .24); for (let i = 0; i < 13; i++) { const a = -Math.PI * i / 12; el(w * x + Math.cos(a) * w * .045, h * .59 + Math.sin(a) * h * .06, w * .042, h * .016, i % 2 ? '#8cb088' : '#a9c89c', a); } }
  for (let i = 0; i < 9; i++) el(X + Math.cos(i * .7) * w * .06, h * .83 + Math.sin(i * .7) * h * .025, w * .018, h * .02, '#8a8c8e'); for (const [a, c] of [[.045, '#d8502c'], [.03, '#f0902c'], [.015, '#f8d858']]) { g.fillStyle = c; g.beginPath(); g.moveTo(X - w * a, h * .83); g.quadraticCurveTo(X - w * a, h * .76, X, h * (.83 - a * 4)); g.quadraticCurveTo(X + w * a, h * .76, X + w * a, h * .83); g.fill(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#c8923c' : '#dcab54'; g.fillRect(w * (.68 + i * .02), h * .68, w * .018, h * (.17 - i * .018)); } g.fillStyle = '#d0662c'; g.beginPath(); g.moveTo(w * .2, h * .72); g.quadraticCurveTo(w * .28, h * .9, w * .36, h * .72); g.fill();
  const y = h * .885; g.fillStyle = '#c23a34'; g.fillRect(0, y, w, h * .09); for (let i = 0; i < 16; i++) { const x = w * (i + .5) / 16; g.fillStyle = '#e2b640'; g.beginPath(); g.moveTo(x, y + h * .008); g.lineTo(x + w * .02, y + h * .045); g.lineTo(x, y + h * .082); g.lineTo(x - w * .02, y + h * .045); g.fill(); }
  g.strokeStyle = '#4a4f9a'; g.lineWidth = h * .055; g.strokeRect(h * .027, h * .027, w - h * .054, h - h * .054); for (let i = 0; i < 34; i++) { const t = i / 34, [x, q] = t < .4 ? [w * t / .4, h * .027] : t < .7 ? [w - h * .027, h * (t - .4) / .3] : [h * .027, h * (t - .7) / .3]; texto(g, '★', x, q, h * .034, '#f2f2ee'); }
  g.fillStyle = '#f2f1ec'; g.fillRect(w * .23, h * .6, w * .2, h * .265); g.strokeStyle = '#8a8880'; g.lineWidth = 2; g.strokeRect(w * .23, h * .6, w * .2, h * .265); ['SIENTO EN MIS VENAS', 'LA MAGIA ANCESTRAL', 'DEL PARAMO FRIO', 'LAS AGUAS CAYENDO', 'DEL CHILES Y EL CUMBAL', '100 AÑOS', 'CUMBAL-2023'].forEach((t, i) => texto(g, t, w * .33, h * (.624 + i * .036), h * .03, '#26262a', w * .185));
}
const placaBus = (g, w, h) => { g.fillStyle = '#f3f3f0'; g.fillRect(0, 0, w, h); escudo(g, w * .06, h * .45, h * .27); texto(g, 'INSTITUCION EDUCATIVA JOSE ANTONIO LLORENTE', w * .47, h * .33, h * .26, '#1c7a48', w * .68, 800); texto(g, 'Municipio de Cumbal', w * .47, h * .68, h * .24, '#1c7a48', w * .4); g.fillStyle = '#0e8a50'; g.fillRect(w * .86, h * .38, w * .12, h * .22); g.strokeStyle = '#b9b9b0'; g.lineWidth = 2; g.strokeRect(w * .86, h * .16, w * .12, h * .66); };

// ---------- frentes ----------
const A = { hojas: 4, mont: .24 }, YB = { reja: 'reja' };
function frenteSur(o, G, c, yA, yB) {
  const P = [.2, 4.4, 8.5, 12.7, 16.9, 21, 25.2, 29.3, 33.5, 37.65, 41.8, 46, 50.1, 54.3, 58.4, 62.6, 66.8, 70.9], cen = i => (P[i] + P[i + 1]) / 2;
  for (const [i0, i1, f, y] of [[0, 6, .4, yA], [6, 17, 0, yB]]) {
    c.y = y; const a = i0 ? P[i0] : 0, b = P[i1], V = []; for (let i = i0; i < i1; i++) { V.push(i === 8 ? [35.6, 3.8, .12, 3.08] : [cen(i), 3, 1.65, 1.5], [cen(i), 3, 5, 1.4]); }
    c.pared('estuco', a, b, -1.6, 6.6, VER, V, { f }); for (let i = i0; i < i1; i++) { if (i !== 8) c.ventana(cen(i), 1.65, 3, 1.5, { f, ...A, reja: 'reja', alf: false }); c.ventana(cen(i), 5, 3, 1.4, { f, ...A, alf: false }); }
    if (i0) { c.K('estuco', (a + 33.7) / 2, 3.2, f, 33.7 - a, .35, .1, CRE); c.K('estuco', (37.5 + b) / 2, 3.2, f, b - 37.5, .35, .1, CRE); c.K('estuco', 35.6, 3.2, f, 3.8, .35, .1, CRE); } else c.K('estuco', (a + b) / 2, 3.2, f, b - a, .35, .1, CRE);
    c.K('estuco', (a + b) / 2, 6.6, f - .05, b - a + (i0 ? 0 : .1), .4, .72, CRE); pilares(c, P.slice(i0 ? i0 + 1 : 0, i1 + (i0 ? 1 : 0)), -1.6, 6.6, .45, f + .06); if (!i0) c.K('estuco', 25.1, -1.6, .2, .5, 8.2, .52, CRE);
    for (let s = a + 1.4; s < b; s += 3.6) c.K('metal', s, 7, f - .2, .02, .5 + azar(s * 7 | 0, 3) * .25, .02, 0x6a4a38);
  }
  c.y = yB; // rótulo de bulto: varias láminas iguales hacen el espesor de la letra
  const letra = (t, w, h, s, y) => { for (const [f, col] of [[.05, '#5d5238'], [.075, '#75684a'], [.1, '#a8946c']]) c.rotulo((g, W, H) => { g.clearRect(0, 0, W, H); texto(g, t, W / 2, H * .54, H * 1.05, col, W * .98, 800, 'Georgia, serif'); }, s, y, w, h, f, 768, { transparent: true, alphaTest: .25 }); };
  letra('INSTITUCION EDUCATIVA', 4.3, .23, 35.65, 4.12); letra('JOSE ANTONIO LLORENTE', 5.1, .32, 35.55, 3.7);
  c.rotulo(pendon, 35.95, 4.4, 1.9, 1.85, .13, 640, { side: T.DoubleSide }); c.K('metal', 35.95, 6.25, .1, 1.96, .03, .03, 0x8a8c8c); c.rotulo((g, w, h) => { g.fillStyle = '#a9d2e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a7c98'; for (let i = 1; i < 6; i++) g.fillRect(w * .15, h * i / 6, w * .7, h * .04); }, 37.75, 1.75, .3, .4, .14, 64);
  c.rotulo((g, w, h) => { g.fillStyle = '#efeeea'; g.fillRect(0, 0, w, h); g.fillStyle = '#50504e'; g.fillRect(w * .3, h * .6, w * .4, h * .25); }, 33.45, 1.8, .18, .28, .14, 32);
  // flores de papel en los vidrios bajos del oriente y cortinas verdes en los del occidente
  for (let i = 10; i < 17; i++) for (let k = 0; k < 6; k++) { const s = cen(i) - 1.3 + k * .5 + azar(i, k) * .15, y = 1.78 + azar(i, k, 3) * .35; c.plano('liso', s, y, -.19, .16, .16, [0xe8c23a, 0xd8566a, 0xf0f0ea, 0xe08a34, 0x7a9ad0][(i + k) % 5]); c.plano('liso', s, 1.68, -.193, .4, .12 + azar(k, i) * .1, 0x5a9a4a); }
  c.y = yA; for (const i of [1, 2]) for (const k of [-1.05, -.35, .4, 1.1]) c.plano('liso', cen(i) + k, 1.7, .4 - .195, .42, 1.1, k > 0 ? 0x4c7a50 : 0x5a8a5c);
  // antena parabólica
  { const [x, z] = c.pos(11.6, -2.2), y = yA + 7.3; o.cil('metal', x, y - .4, z, .06, .06, 1.1, 0x8a8c8c, 6); const m = o.m(x, y + 1.6, z, .5, -.9); o.pieza(new T.SphereGeometry(1.7, 16, 4, 0, 7, 0, .62).translate(0, -1.7, 0).rotateX(Math.PI), 'hoja', 0x9a9c9a, m); for (let i = 0; i < 3; i++) { const a = i * 2.09, p = new T.Vector3(Math.cos(a) * .95, .3, Math.sin(a) * .95).applyMatrix4(m), q = new T.Vector3(0, 1.1, 0).applyMatrix4(m); barra(o, 'metal', 0x8a8c8c, p.toArray(), q.toArray(), .015, 3); } }
  // hastial del ala oriental, con el mural
  c.y = yB; const B = ANCHO; c.pared('estuco', 70.9, B, -1.8, [[70.9, 6.75], [74.8, 7.8], [B, 6.5]], VER, [[72.75, 2.3, 1.7, 1.45], [72.75, 2.3, 5.1, .9]]); c.ventana(72.75, 1.7, 2.3, 1.45, { hojas: 3, reja: 'orna', alf: false }); c.ventana(72.75, 5.1, 2.3, .9, { hojas: 4, mont: .4, alf: false }); c.K('estuco', (70.9 + B) / 2, 3.2, 0, B - 70.9, .35, .1, CRE); pilares(c, [B - .2], -1.8, 6.5, .42);
  { const s = 77.45, w = 5, y0 = c.h(77.4) + .2 - yB; c.K('estuco', s, y0, .02, w, 3.15 - y0, .06, 0x4a4f9a); c.rotulo(mural, s, y0 + .02, w - .04, 3.12 - y0, .06, 1024); }
}
function zaguan(o, G, c, yB) { // paso abierto de la calle al patio
  c.y = yB; const F = .68, K = 0xf4f3ee, e = c.h(35.6) + .2 - yB; for (const [i, y] of [[0, e + .15], [1, e + .3]]) c.K('romb', 35.6, -1.4, -.18 - i * .36, 3.8, y + 1.4, .36, 0xffffff, { piso: true }); c.K('romb', 35.6, -1.4, -4.5, 3.8, F + 1.4, 7.56, 0xffffff, { piso: true });
  for (const k of [-1, 1]) { const s = 35.6 + k * 2.02; c.K('estuco', s, -1.6, -4.15, .24, 4.8, 7.7, VER); } c.K('estuco', 35.6, 3.2, -4.15, 4.1, .14, 7.7, 0xe4e0d4);
  // puerta metálica blanca de dos hojas, abierta hacia adentro, con montante de vidrio
  for (const k of [-1, 1]) { const s = 35.6 + k * 1.82; o.choque(35.6 + k * 1.72, -3.55, .36, 1.5, -1, 4); c.K('metal', s, F, -2.9, .14, 2.52, .12, K); c.K('metal', 35.6 + k * 1.6, F + .03, -3.6, .05, 2, 1.32, K); for (let i = 0; i < 9; i++) if (i !== 4) c.K('metal', 35.6 + k * 1.565, F + .05, -3.02 - i * .145, .025, 1.95, .05, 0xdededa); c.K('cristal', 35.6 + k * 1.56, F + .2, -3.6, .02, 1.6, .13, VID); }
  c.K('metal', 35.6, F + 2.05, -2.9, 3.7, .08, .1, K); c.K('claro', 35.6, F + 2.13, -2.9, 3.6, .38, .03, 0x9ab0b4); for (const s of [34.7, 35.6, 36.5]) c.K('metal', s, F + 2.1, -2.9, .05, .42, .06, K);
}
function frenteOeste(o, G, c, yA, yW) {
  c.y = yA; c.pared('estuco', -.4, 7.8, -1.6, [[-.4, 6.62], [3.75, 7.8], [7.8, 6.6]], VER, [[2.9, 2, 1.65, 1.5], [2.9, 2, 5, 1.4]], { f: .02 }); c.ventana(2.9, 1.65, 2, 1.5, { f: .02, hojas: 3, reja: 'orna', alf: false }); c.ventana(2.9, 5, 2, 1.4, { f: .02, hojas: 3, mont: .3, alf: false }); c.K('estuco', 3.75, 3.2, .02, 8, .35, .1, CRE); c.K('estuco', 3.75, 6.25, .02, 8, .25, .1, CRE); pilares(c, [-.2, 5.8], -1.6, 6.3, .42, .08);
  c.K('metal', 7.45, 1.2, .12, .35, .5, .18, 0x8c8e8c); c.K('metal', 7.3, -.6, .08, .07, 7, .07, 0x8a8a80); c.rotulo((g, w, h) => { g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#222'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#5a5a58'; g.fillRect(w * .16, h * .4, w * .68, h * .2); }, .75, 3.62, .62, .2, .06, 128);
  c.y = yW; const P = [11.5, 16.9, 22.2, 27.5, 32.9, 38.3, 43.6, 48.9, 54.3], V = [[9.65, 2.2, .8, 1.9], [9.65, 2.2, 4.05, 1.75], [56.3, 3.7, .32, 2.62], [56.3, 2.7, 4.05, 1.75], [60.2, 2.35, 4.05, 1.75]]; for (let i = 0; i < 8; i++) { const s = (P[i] + P[i + 1]) / 2; V.push([s, 3.95, .8, 1.9], [s, 3.95, 4.05, 1.75]); }
  c.pared('estuco', 7.8, 62, -1.6, 6.7, VER, V); c.ventana(9.65, .8, 2.2, 1.9, { hojas: 3, mont: .2, reja: 'reja' }); c.ventana(9.65, 4.05, 2.2, 1.75, { hojas: 3, mont: .28 }); c.ventana(56.3, 4.05, 2.7, 1.75, { hojas: 4, mont: .28 }); c.plano('liso', 56.3, 4.1, -.2, 2.6, 1.2, 0xb4b6b8); c.ventana(60.2, 4.05, 2.35, 1.75, { hojas: 4, mont: .28 });
  for (let i = 0; i < 8; i++) { const s = (P[i] + P[i + 1]) / 2; c.ventana(s, .8, 3.95, 1.9, { hojas: 5, mont: .22, reja: 'reja', tapa: [2, 5, 7].includes(i) ? .52 : 0 }); c.ventana(s, 4.05, 3.95, 1.75, { hojas: 5, mont: .28 }); if (i % 3 === 1) c.K('cristal', s + .78, 5.35, .02, .72, .42, .03, VID, { rx: -.45 }); }
  pilares(c, [...P, 58.35, 61.8], -1.6, 5.85, .4, .07); c.K('estuco', 34.9, 5.86, .02, 54.2, .06, .1, CRE); c.K('estuco', 34.9, 6.68, -.1, 54.2, .05, .36, 0x9c9a62); c.K('estuco', 7.9, 5.8, -.15, .3, .95, .3, VER);
  // segunda entrada: porche hundido con puerta plegable blanca
  const e = c.h(56.3) + .17 - yW, K = 0xf0efea; c.K('losa', 56.3, -1.2, -1.25, 3.72, e + 1.24, 2.5, 0xe6e2d8, { piso: true }); for (const k of [-1, 1]) c.K('estuco', 56.3 + k * 1.95, -1.2, -1.4, .2, 4.3, 2.3, VER); c.K('estuco', 56.3, 2.94, -1.4, 3.9, .15, 2.3, 0xe4e0d4); c.K('estuco', 56.3, -1.2, -2.6, 4, 4.3, .15, VER);
  for (let i = 0; i < 4; i++) { const s = 56.3 - 1.35 + i * .9; c.K('metal', s, e + .05, -2.49, .86, 2.2, .05, K); c.K('cristal', s, e + .35, -2.455, .13, 1.6, .02, VID); for (const k of [-.36, -.24, .24, .36]) c.K('metal', s + k, e + .08, -2.455, .03, 2.12, .025, 0xd6d6d2); }
}
/** Muro bajo de las alas de una planta: zócalo rugoso, línea crema y antepecho escalonado. */
function bajo(c, a, b, y1, linea, V, saltos, zoc = .85) {
  c.pared('estuco', a, b, -1.4, linea, VER, V.map(([s, w]) => [s, w, y1, 1])); for (const [s, w] of V) { c.ventana(s, y1, w, 1, { hojas: 2, reja: 'orna', alf: false }); }
  c.K('estuco', (a + b) / 2, -1.4, .0, b - a, zoc + 1.4, .07, ZOC); c.K('estuco', (a + b) / 2, linea, .0, b - a, .15, .24, CRE); for (const [p, q, h] of saltos) { c.K('estuco', (p + q) / 2, linea + .15, -.15, q - p, h - linea - .15, .28, VER); c.K('estuco', (p + q) / 2, h, -.15, q - p + .04, .09, .4, CRE); }
}
function alaBaja(o, G, w, n, y0, y1, y2) {
  w.y = y0; bajo(w, 62, 78.9, 1.45, 2.8, [[63.7, .9], [67.8, 2.2], [72.3, 2.2], [76.8, 2.2]], [[62, 64.5, 3.48], [64.5, 66.6, 3.56], [66.6, 72.3, 3.82], [72.3, 78.9, 3.65]]); pilares(w, [65.6, 74.7], -1.4, 2.8, .42, .1);
  n.y = y0; bajo(n, 1.5, 13.8, 1.45, 2.8, [[3.1, 2.3], [7.4, 2], [11.95, 1.9]], [[1.5, 4.45, 3.65], [4.45, 8.9, 3.8], [8.9, 13.8, 3.6]], .85); pilares(n, [8.7], -1.4, 2.8, .4, .1);
  // señal de sentido vial con su patrocinador y placa de la calle, en la Carrera 8 junto a la esquina
  w.rotulo((g, W, H) => { g.fillStyle = '#eceae4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#1b1b1b'; g.lineWidth = W * .02; g.strokeRect(W * .05, H * .08, W * .9, H * .58); g.fillStyle = '#1b1b1b'; g.fillRect(W * .2, H * .28, W * .52, H * .18); g.beginPath(); g.moveTo(W * .7, H * .17); g.lineTo(W * .87, H * .37); g.lineTo(W * .7, H * .57); g.fill(); g.fillRect(0, H * .72, W * .66, H * .28); g.fillStyle = '#d8a868'; g.fillRect(W * .66, H * .72, W * .34, H * .28); texto(g, 'MORASURCO', W * .33, H * .87, H * .2, '#e8d8b0', W * .6); texto(g, 'Café Puro', W * .83, H * .86, H * .13, '#3a2a18', W * .3); }, 77.95, 3.06, .82, .5, .04, 256);
  w.rotulo((g, W, H) => { g.fillStyle = '#8c8f62'; g.fillRect(0, 0, W, H); g.strokeStyle = '#6c6f4c'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4); texto(g, 'CARRERA 8', W / 2, H * .54, H * .7, '#c9c8a4', W * .88); }, 78.5, 2.5, .36, .14, .03, 128);
  n.y = y1; bajo(n, 13.8, 33.8, 1.9, 3.35, [[15.4, 2], [18.85, 1.9], [23.65, 2.1], [27.1, 2], [32.45, 1.5]], [[13.8, 16.7, 4.15], [16.7, 21.7, 4.4], [21.7, 26.2, 4.15], [26.2, 29, 4.35], [29, 33.8, 4.15]], 1.4); pilares(n, [21.7, 25.5, 28.7, 31.2], -1.4, 3.35, .42, .1); pilares(n, [15.6], -1.4, 1.88, .55, .1);
  n.y = y2; bajo(n, 33.8, 50.3, 1.9, 3.35, [[35.55, 1.9], [40.2, 2], [47.6, 2]], [[33.8, 37.2, 4.6], [37.2, 44.4, 4.15], [44.4, 50.3, 4.3]], 1.05); pilares(n, [33.8, 37, 41.6, 46, 50.1], -1.4, 3.35, .42, .1);
  for (const [s, f] of [[64, 0], [69.6, 0], [76, 0]]) { const [x, z] = w.pos(s, .2); o.cil('liso', x, y0 + 2.95, z, .05, .05, .55, 0xb9b8b2, 6, { rz: Q, ry: w.ry + Q }); }
  // esquina NO redondeada
  const C = (m, col, r, a, b, r0 = 1.2) => curva(o, m, col, 1.5, -78.9, r0, r, Math.PI, Math.PI * 1.5, y0 + a, y0 + b, 8); C('estuco', VER, 1.5, -1.4, 2.8); C('estuco', ZOC, 1.535, -1.4, .85, 1.4); C('estuco', CRE, 1.62, 2.8, 2.95); C('estuco', VER, 1.49, 2.95, 3.65); C('estuco', CRE, 1.55, 3.65, 3.74, 1.15);
}
function frenteNorte(o, G, c, yT, yN) {
  c.y = yT; c.K('estuco', 52.9, -1.4, -.15, 5.2, 4.7, .3, VER);
  c.y = yN; const P = [55.7, 61.8, 66.9, 69.2, 71.6, 74.3, 79.9], B = [[58, 1.7], [62.9, 1.7], [65.6, 1.6], [70.2, 1.7], [73.3, 1.7], [78, 1.7]], H = [[58.9, 2.8], [63.1, 2.1], [77.05, 2.7]];
  c.pared('estuco', 55.5, 80.1, -1.6, 6.7, VER, [...B.map(([s, w]) => [s, w, 2.2, .52]), ...H.map(([s, w]) => [s, w, 4.55, 1.4])]); for (const [s, w] of B) { c.ventana(s, 2.2, w, .52, { hojas: 3, mont: .5, alf: false }); for (let i = 1; i < 12; i++) if (i % 4) c.vara('liso', s - w / 2 + w * i / 12, 2.2, -.13, .018, .52, .02, MAR); } for (const [s, w] of H) c.ventana(s, 4.55, w, 1.4, { hojas: 5, mont: .3, alf: false });
  for (const [a, b] of [[55.5, 66.9], [69.2, 80.1]]) c.K('estuco', (a + b) / 2, 2.8, 0, b - a, .38, .08, CRE); pilares(c, P, -1.6, 6.7, .4, .06); c.K('estuco', 67.8, 6.7, -.12, 24.6, .06, .4, 0x9c9a62);
}
function frenteEste(o, G, c, yE, yT, yN) {
  const T0 = [[0, 7.2, 1], [7.2, 14.4, 0], [14.4, 21.6, 1], [21.6, 28.8, 0], [28.8, 35.8, 1], [35.8, 39.9, 2], [39.9, 47.2, 0], [47.2, 54.3, 1], [54.3, 59.8, 0], [59.8, 65.5, 1]]; c.y = yE;
  T0.forEach(([a, b, t], i) => {
    const f = t === 1 ? 0 : -.5, m = (a + b) / 2, H = t === 1 ? 6.2 : 5.95, w = i > 7 ? 3.2 : t === 1 ? 5.1 : 4.85;
    if (t === 2) { c.pared('estuco', a, b, -1.6, H, VER, [[m - 1.02, 1.75, 3.62, 1.95, .87], [m + 1.02, 1.75, 3.62, 1.95, .87]], { f }); for (const k of [-1, 1]) c.ventana(m + k * 1.02, 3.62, 1.75, 1.95, { f, r: .87, alf: false }); }
    else { c.pared('estuco', a, b, -1.6, H, VER, [[m, w, 1.3, 1.85], [m, w, 4.5, 1.25]], { f }); const n = i > 7 ? 4 : 5 + i % 2; c.ventana(m, 1.3, w, 1.85, { f, hojas: n, mont: .24, reja: 'reja', tapa: [0, 4, 9].includes(i) ? .3 : 0 }); c.ventana(m, 4.5, w, 1.25, { f, hojas: n, mont: .3, reja: i === 0 || i === 4 ? null : 'reja', tapa: [2, 4, 6].includes(i) ? .5 : 0, tapaCol: i === 6 ? 0xb4d4dc : 0xe9ebe8 }); if (i < 2) for (let k = 0; k < 7; k++) c.plano('liso', m - w / 2 + (k + .5) * w / 7, 1.45, f - .19, .3, .3, [0xe8c23a, 0xd8566a, 0x5a9ad0, 0xe08a34][k % 4]); }
    c.K('estuco', m, 3.2, t === 1 ? 0 : f / 2, b - a, .35, t === 1 ? .1 : .62, CRE); c.K('estuco', m, H, f - .12, b - a, .09, .42, 0x9c9a62); c.K('estuco', m, H - .3, -.95, b - a, .3, .3, VER);
  });
  T0.forEach(([a, b, t]) => { if (t === 1) for (const s of [a + .185, b - .185]) c.K('estuco', s, -1.6, -.26, .4, 7.8, .66, CRE); }); c.K('estuco', 39.9, -1.6, -.52, .3, 7.5, .14, CRE);
  c.K('metal', 43, 2.75, -.25, .28, 1.05, .28, 0x8a8e90); c.K('metal', 43, 3.8, -.25, .4, .06, .4, 0x7a7e80); c.K('concreto', 46.4, c.h(46.4) - yE, -.3, .42, .62, .28, 0x8c8c88);
  // portón vehicular de chapa, con su puerta peatonal
  c.y = yT; const q = c.h(67.5) + .12 - yT; for (const s of [65.65, 69.6]) c.K('estuco', s, -1.4, -.2, .6, 5.35, .5, CRE); c.K('liso', 67.6, q, -.22, 3.35, 3.55, .05, 0x8e7f5e); for (let i = 0; i <= 26; i++) c.K('liso', 65.98 + i * .125, q, -.185, .055, 3.55, .03, 0x7f7152); for (let i = 0; i <= 3; i++) c.K('liso', 67.6, q + .03 + i * 1.15, -.15, 3.35, .07, .06, 0x6e6146); for (let i = 0; i <= 4; i++) c.K('liso', 65.96 + i * .82, q, -.15, .07, 3.55, .06, 0x6e6146);
  // tapia con teja de asbesto
  c.K('estuco', 72.55, -1.4, -.15, 5.3, 4.85, .3, VER); c.K('estuco', 72.55, 3.1, .0, 5.3, .35, .08, CRE); { const [x, z] = c.pos(72.55, -.35); plancha(o, 'onda', 0x8a7a70, x - .8, x + .5, z - 2.65, z + 2.65, yT + 3.7, yT + 3.5, 'x'); }
  // hastial del bloque nororiental
  c.y = yN; c.pared('estuco', 75.2, 81.7, -1.6, [[75.2, 6.75], [78.45, 7.8], [81.7, 6.75]], VER, [[78.45, 3.2, 4.85, 1.6]]); c.ventana(78.45, 4.85, 3.2, 1.6, { hojas: 5, mont: .3 }); c.K('estuco', 78.45, 3.1, 0, 6.5, .35, .1, CRE); pilares(c, [75.385, 81.515], -1.6, 6.75, .4, .06); c.plano('liso', 79.55, 5.15, -.13, .22, .3, 0xc8383a); c.plano('liso', 79.6, 5.05, -.128, .3, .14, 0x3f78b8);
}

// ---------- cuerpos, patios y cubiertas ----------
const choca = (o, x0, x1, z0, z1, y1 = 7) => o.choque((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, -4, y1);
/** Cara hacia el patio: no se ve desde la calle, así que va lisa, con el ritmo de pilastras y ventanas sencillas. */
function interna(o, G, ry, x, z, a, b, y, H, sin = []) { const c = new Cara(o, G, ry, x, z), n = Math.round((b - a) / 5.2), d = (b - a) / n, V = []; c.y = y; for (let i = 0; i < n; i++) { const s = a + (i + .5) * d; if (sin.some(([p, q]) => s + 1.3 > p && s - 1.3 < q)) continue; V.push([s, 2.4, 1.5, 1.3]); if (H > 5) V.push([s, 2.4, 4.7, 1.3]); } const T1 = []; let p = a; for (const [u, v] of sin) { T1.push([p, u]); p = v; c.pared('estuco', u, v, 3.2, H, VER, [], { esp: .24 }); } T1.push([p, b]); for (const [u, v] of T1) c.pared('estuco', u, v, -2, H, VER, V.filter(q => q[0] > u && q[0] < v), { esp: .24 }); for (const [s, w, q, h] of V) c.ventana(s, q, w, h, { hojas: 2, alf: false }); if (H > 5) c.K('estuco', (a + b) / 2, 3.2, 0, b - a, .3, .08, CRE); return c; }
function cuerpos(o, G, y) {
  const { yA, yB, yE, yW, y0, y1, y2, yT, yN } = y, E = ANCHO;
  // ala sur en dos niveles y ala oriental
  dosAguas(o, .05, 25.4, -8, .1, yA + 6.45, yA + 7.7, 'x', -3.75); dosAguas(o, 25.4, 74.5, -8, -.3, yB + 6.5, yB + 7.6, 'x', -4); { const c = new Cara(o, G, Q, 25.4, 0); c.y = yA; c.pared('estuco', .1, 8, 5, [[.1, 6.4], [3.75, 7.65], [8, 6.4]], REV, [], { esp: .15 }); }
  plancha(o, 'onda', ASB, 71, 74.8, -65.7, .15, yB + 6.55, yB + 7.76, 'x'); plancha(o, 'onda', ASB, 74.8, E + .02, -.9, .15, yB + 7.76, yB + 6.46, 'x'); plancha(o, 'onda', ASB, 74.8, E - .95, -65.7, -.9, yB + 7.76, yE + 6.3, 'x');
  interna(o, G, Math.PI, 0, -8, -71, -8.6, yB, 6.5, [[-37.6, -33.6]]); interna(o, G, -Q, 71, 0, -65.5, -8, yE, 6.75);
  choca(o, 0, 33.7, -8, 0); choca(o, 37.5, E, -8, 0); choca(o, 71, E, -65.5, -8); { const c = new Cara(o, G, 0, 12.6, 0); c.y = yA; o.choque(12.6, .2, 25.2, .4, -4, 7); }
  { const c = new Cara(o, G, Math.PI, 0, -65.5, -1); c.y = yE; c.pared('estuco', 71, E, -1.6, [[71, 6.7], [74.8, 7.95], [E, 6.3]], VER); c.K('estuco', 75.6, 3.2, 0, 9.2, .3, .08, CRE); c.K('estuco', 75.6, 6, 0, 9.2, .22, .08, CRE); for (const s of [71.2, 78, E - .2]) c.K('estuco', s, 3.2, 0, .35, 2.8, .1, CRE); c.K('metal', 77, 6.4, .3, .4, .25, .3, 0x9a9c9c); }
  // ala occidental: su testero norte está en revoque sin pintar
  dosAguas(o, .3, 8.5, -62, -7.9, yW + 6.2, yW + 7.55, 'z', 4.3); interna(o, G, Q, 8.5, 0, 8, 62, yW, 6.25); choca(o, 0, 8.5, -54.4, -8); choca(o, 2.5, 8.5, -58.2, -54.4); choca(o, 0, 8.5, -62, -58.2); { const c = new Cara(o, G, Math.PI, 0, -62.02, -1); c.y = yW; c.pared('estuco', 0, 8.6, -1.6, [[0, 6.7], [.3, 6.4], [4.3, 7.68], [8.6, 6.3]], 0xcdbda6); }
  // alas de una planta
  dosAguas(o, .35, 9, -72, -62.05, y0 + 3, y0 + 3.75, 'z'); dosAguas(o, .6, 13.8, -80, -71.5, y0 + 2.95, y0 + 3.7, 'x'); dosAguas(o, 13.8, 33.8, -80.4, -71.8, y1 + 3.4, y1 + 4.35, 'x'); dosAguas(o, 33.8, 50.3, -80.6, -71.8, y2 + 3.45, y2 + 4.4, 'x');
  for (const [x0, x1, z, yy] of [[3, 7, -76.6, y0 + 3.5], [20, 23, -78, y1 + 3.85], [38, 41.5, -78, y2 + 3.9]]) { const g = x0 < 10; if (g) o.caja('onda', (x0 + x1) / 2, yy + .16, z, .9, .04, 2, 0xc9c9c4, { rx: -.17 }); else o.caja('onda', (x0 + x1) / 2, yy + .06, z, x1 - x0, .04, 1.6, 0xc9c9c4, { rx: -.22 }); }
  interna(o, G, Q, 9, 0, 62, 71.8, y0, 3.2); for (const [a, b, yy] of [[9, 13.8, y0], [13.8, 33.8, y1], [33.8, 50.3, y2]]) interna(o, G, 0, 0, -71.8, a, b, yy, 3.45); choca(o, 0, 9, -79.4, -62, 5); o.choque(.97, -79.43, 1.5, 1.5, -4, 5, Math.PI / 4); for (const [a, b, z] of [[.9, 17, -80.65], [17, 34, -80.95], [34, 50.3, -81.25]]) choca(o, a, b, z, -71.8, 5);
  { const c = new Cara(o, G, Q, 50.3, 0); c.y = y2; c.pared('estuco', 71.8, 81.1, -1.6, [[71.8, 3.4], [76.2, 4.4], [81.1, 3.4]], VER); const d = new Cara(o, G, Q, 33.8, 0); d.y = y1; d.pared('estuco', 71.8, 80.6, 2, [[71.8, 3.35], [76.1, 4.3], [80.6, 3.35]], VER, [], { esp: .2 }); }
  // tramo con alero de asbesto y bloque nororiental
  plancha(o, 'onda', 0x9a948c, 50.3, 55.5, -81.7, -76.5, yT + 3.3, yT + 3.75); interna(o, G, 0, 0, -76.6, 50.3, 55.5, yT, 3.4); choca(o, 50.3, 55.5, -81.5, -76.6, 4.5);
  const zn = -75.2; for (const [a, b] of [[55.3, 63.6], [67.4, E - .3]]) dosAguas(o, a, b, -81.5, zn + .1, yN + 6.6, yN + 7.7, 'x', -78.4); o.caja('concreto', 65.5, yN + 6.3, -78.35, 3.8, .12, 6.2, 0x9a9892); for (const [x, k] of [[63.6, 1], [67.4, -1], [55.5, -1]]) { const c = new Cara(o, G, k * Q, x, 0, k); c.y = yN; c.pared('estuco', 75.2, 81.4, 5, [[75.2, 6.55], [78.4, 7.65], [81.4, 6.55]], REV, [], { esp: .15 }); } o.cil('concreto', 66.4, yN + 6.4, -78, .5, .5, 1, 0x9a9892, 10); o.cil('liso', 66.4, yN + 7.4, -78, .62, .7, 1.35, 0x2f66a8, 14); o.cil('liso', 66.4, yN + 8.75, -78, .7, .25, .2, 0x2a5c98, 14); for (const x of [63.2, 69.7]) o.esfera('claro', x, yN + 7.2, -78, 1, 0xd8d2bc, { seg: 14, seg2: 6, media: true, esc: [1.1, 1.25, 1.1] }); // arcos claros que asoman a los lados del tanque
  interna(o, G, 0, 0, zn, 55.5, E - .3, yN, 6.55); { const c = new Cara(o, G, -Q, 55.5, 0); c.y = yN; c.pared('estuco', -81.4, -75.2, -1.6, 6.55, VER); } choca(o, 55.5, 67, -81.6, zn); choca(o, 67, E, -81.8, zn); choca(o, 79.95, E, -75.2, -69.3, 3.5); choca(o, 79.95, E, -69.3, -65.5, 3.5);
}
function patios(o, G) {
  const P = (mat, col, x0, x1, z0, z1, a, e = {}) => faja(o, mat, col, PLA(x0, x1, z0, z1), a, { piso: false, canto: 0, paso: 4, ...e }); P('borde', 0xa8a49c, 8.5, 71, -72, -8, .06); P('borde', 0xa8a49c, 50.3, 80, -76.6, -65.5, .061); P('borde', 0xc6c6c0, 39, 69, -72, -55.5, .09); for (let i = 0; i < 8; i++) P('borde', i % 2 ? 0xb9b5ad : 0xc3bfb6, 46.7 + i * 2.5, 49.2 + i * 2.5, -41, -10.2, .09); P('adoquin', 0xb8b6b2, 38.2, 45.2, -27.7, -13.7, .1);
  // cancha de baloncesto: líneas y aros
  const B = 0xf0efe8, ln = (x0, x1, z0, z1) => P('borde', B, x0, x1, z0, z1, .105); for (const x of [40.4, 53.6, 66.8]) ln(x - .04, x + .04, -70.8, -56.4); for (const z of [-70.8, -56.4]) ln(40.4, 66.8, z - .04, z + .04);
  for (const k of [-1, 1]) { const x = 53.65 + k * 12.1, V = [], f = (r, a) => { const X = x - k * Math.cos(a) * r, Z = -63.6 + Math.sin(a) * r; return [X, o.h(X, Z) + .115, Z]; }; for (let i = 0; i < 14; i++) { const a = -Q + i * Math.PI / 14, b = a + Math.PI / 14, q = cuatro(f(6.2, a), f(6.2, b), f(6.12, b), f(6.12, a)); V.push(...(k < 0 ? q.reverse() : q)); } tris(o, 'borde', B, V);
    const p = 53.65 + k * 14, y = o.h(p, -63.6); o.caja('metal', p, y - .3, -63.6, .16, 3.4, .16, 0x5a6470, { choca: true }); o.caja('metal', p - k * .5, y + 3, -63.6, 1, .1, .1, 0x5a6470); o.caja('liso', p - k * 1, y + 2.75, -63.6, .05, 1.05, 1.8, 0xeeeeea); o.pieza(new T.TorusGeometry(.23, .02, 5, 14).rotateX(Q), 'metal', 0xd0602c, o.m(p - k * 1.27, y + 3.05, -63.6)); }
  // bloque central y su cuerpo norte
  { const y = o.h(32.6, -41) + .1; for (const [ry, x, z, a, b, H] of [[Q, 37.1, 0, 17, 65, 6.3], [-Q, 28.1, 0, -65, -17, 6.3]]) interna(o, G, ry, x, z, a, b, y, H); for (const [ry, z, sg] of [[0, -17, 1], [Math.PI, -65, -1]]) { const c = new Cara(o, G, ry, 0, z, sg); c.y = y; c.pared('estuco', 28.1, 37.1, -2, [[28.1, 6.3], [32.6, 7.5], [37.1, 6.3]], VER); c.K('estuco', 32.6, 3.2, 0, 9, .3, .08, CRE); } dosAguas(o, 27.9, 37.3, -65.2, -16.8, y + 6.3, y + 7.55, 'z'); choca(o, 28.1, 37.1, -65, -17);
    const z = -68, u = o.h(33.4, z) + .1; o.caja('estuco', 33.4, u - 1, z + .1, 8, 4.1, 5.6, VER); plancha(o, 'onda', ASB, 29.2, 37.6, -71, -65.05, u + 3.1, u + 3.5); choca(o, 29.4, 37.4, -70.8, -65, 5);
    const s = o.h(35.5, -16.6); for (let i = 0; i < 3; i++) { o.caja('estuco', 34.3 + i * 1.1, s - .1, -16.75, .22, .85, .4, 0xf2f2ee); o.caja('liso', 34.3 + i * 1.1, s + .72, -16.7, .62, .18, .5, 0xf6f6f4); } o.choque(35.4, -16.7, 3, .5, s - 1, s + .9); }
  // enlace techado tras el zaguán y marquesina blanca
  { const y = o.h(36.5, -11.5), F = o.yF; o.caja('losa', 35.6, y - .5, -8.75, 4.1, F - y + .28, 1.05, 0xe0d8c8, { piso: true }); for (const x of [31.8, 41.2]) for (const z of [-9.2, -13.9]) o.caja('estuco', x, y - .8, z, .3, 4, .3, CRE, { choca: true }); plancha(o, 'onda', ASB, 31.3, 41.7, -14.3, -8.02, y + 3.2, y + 3.55); const v = o.h(33.6, -15.9); plancha(o, 'liso', 0xeeeeea, 30.6, 36.6, -17, -14.9, v + 2.95, v + 2.85); }
  // módulos de cubierta verde y cuerpos blancos: uso desconocido, volúmenes neutros
  for (const [x0, x1, z0, z1, H, c, t] of [[43, 51, -54.4, -42, 2.9, 0xd6d2c6, 0x8fa684], [55, 65.9, -55, -43.2, 2.9, 0xd6d2c6, 0x8fa684], [38.8, 41.8, -53.2, -45, 2.5, 0xe4e3de, 0xeeeeea], [37.4, 45.9, -40.8, -35.8, 2.7, 0xd6d2c6, 0xd2cec4], [37.3, 41, -35.8, -28.2, 2.7, 0xd6d2c6, 0xd2cec4], [60.9, 64.9, -26.8, -22.8, 2.4, 0xb9a48c, 0x8a6f55], [61.3, 65.3, -16.8, -12.8, 2.4, 0xb9a48c, 0x8a6f55]]) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, y = o.h(cx, cz); if (t === 0x8a6f55) { for (const a of [-1, 1]) for (const b of [-1, 1]) o.caja('madera', cx + a * (w / 2 - .2), y - .5, cz + b * (d / 2 - .2), .14, H + .5, .14, 0x7a6248, { choca: true }); plancha(o, 'onda', t, x0, x1, z0, z1, y + H, y + H + .3); } else { o.caja('estuco', cx, y - .8, cz, w, H + .8, d, c, { choca: true }); o.caja('liso', cx, y + H, cz, w + .3, .14, d + .3, t); } }
  { const y = o.h(47, -48) + 3.04; o.caja('liso', 47, y, -48.2, 8.3, .02, .5, 0x3f6fb0); o.caja('estuco', 53, o.h(53, -48.5) + 2.6, -48.5, 4.4, .14, 3, 0xa9a9a4); for (const z of [-49.3, -47.6]) o.caja('estuco', 53, o.h(53, -48.5) + 2.74, z, .9, .7, .9, 0xeeeeea); }
}
/** Cubierta curva de la cancha occidental: cerchas de celosía crema y lámina, con franja translúcida al oriente. */
function boveda(o) {
  const x0 = 8.9, x1 = 27.5, cx = (x0 + x1) / 2, w = x1 - x0, y = o.h(cx, -41) + 5.3, C = 0xcfc6ae, n = 10, A = arco(w, 1.7, 1.7, n), B = arco(w + .8, 1.75, 1.86, n); 
  const zs = Array.from({ length: 10 }, (_, i) => -72.6 + i * 6.9); for (const z of zs) { for (const x of [x0 + .25, x1 - .25]) { const b = o.h(x, z) - .4; o.caja('metal', x, b, z, .2, y - b, .2, C); o.choque(x, z, .3, .3, b, y); } for (let i = 0; i < n; i++) { const p = [cx + A[i][0], y + A[i][1], z], q = [cx + A[i + 1][0], y + A[i + 1][1], z], u = [p[0], p[1] - .5, z], v = [q[0], q[1] - .5, z]; barra(o, 'metal', C, p, q, .05, 4); barra(o, 'metal', C, u, v, .045, 4); barra(o, 'metal', C, i % 2 ? p : u, i % 2 ? v : q, .025, 3); } }
  for (let z = -72.9; z < -42; z += 2.3) for (let i = 0; i < n; i++) barra(o, 'metal', C, [cx + B[i][0], y + B[i][1] - .06, z], [cx + B[i + 1][0], y + B[i + 1][1] - .06, z], .03, 3); // costillas del tramo norte
  for (let i = 1; i < n; i += 2) o.caja('metal', cx + A[i][0], y + A[i][1] + .02, -41.6, .08, .1, 62.4, C);
  const lam = (mat, col, a, b, z0, z1) => { const V = []; for (let i = a; i < b; i++) V.push(...cuatro([cx + B[i][0], y + B[i][1], z1], [cx + B[i + 1][0], y + B[i + 1][1], z1], [cx + B[i + 1][0], y + B[i + 1][1], z0], [cx + B[i][0], y + B[i][1], z0])); tris(o, mat, col, V); }; for (const [z0, z1] of [[-73, -41.8], [-41.3, -10.2]]) { lam('lona', 0x9e948f, 0, 7, z0, z1); lam('trans', 0xe6e2d4, 7, 8, z0, z1); lam('lona', 0x9e948f, 8, n, z0, z1); }
}

// ---------- calle ----------
function calles(o, G) {
  const E = ANCHO, H = 0xb3aea4; // calzadas de la Calle 20 donde están de verdad, con su separador
  faja(o, 'borde', H, PLA(-2.4, 85.2, 3.1, 8.4), .175, { canto: .2 }); faja(o, 'borde', H, PLA(85.2, 92.4, -83.4, 17), .17, { canto: .1 }); faja(o, 'borde', H, PLA(74, 92.4, -90.4, -83.4), .17, { canto: .1 }); faja(o, 'borde', AND, PLA(74, 85.2, -83.4, -82.6), .16, { canto: .1 }); faja(o, 'borde', H, PLA(-9.2, -2.3, -.4, 17), .17, { canto: .1 }); faja(o, 'borde', H, PLA(81.1, 85.2, 8.3, 17), .17, { canto: .1 }); faja(o, 'borde', H, PLA(-2.3, .1, 8.3, 17), .17, { canto: .1 }); faja(o, 'borde', H, PLA(-.6, 82, 11.9, 17), .175, { canto: .2 });
  faja(o, 'barro', 0xb9b6b8, PLA(-9.1, -2.15, -90.2, -.4), .165, { canto: .1 }); faja(o, 'barro', 0xb9b6b8, PLA(-2.4, 74, -90.2, -83.4), .165, { canto: .1 });
  // andenes: el de la Calle 20 lleva doble escalón junto al ala occidental
  faja(o, 'borde', AND, [[-2.3, 0], [E + 5.2, 0], [E + 5.2, 3.1], [-2.3, 3.1]], .3, { canto: .5 }); faja(o, 'borde', AND, PLA(-.4, 25, .3, 2.05), .44, { canto: .3 }); tendido(o, 'borde', 0xc0bbb0, [-2.3, 3.05], [E + 5.2, 3.05], .315, .3, .16, 16);
  faja(o, 'borde', 0xb39c7e, PLA(-2.2, .05, -80.6, 0), .22, { canto: .4 }); faja(o, 'borde', 0xb4ada2, PLA(E, E + 2.1, -82.2, 0), .3, { canto: .4 }); faja(o, 'borde', AND, PLA(E + 2.1, E + 5.2, -83.4, 0), .2, { canto: .4 }); tendido(o, 'borde', 0xc0bbb0, [E + 5.15, 0], [E + 5.15, -83.4], .215, .3, .16, 16);
  faja(o, 'borde', 0xb39c7e, PLA(.05, 1.6, -80.35, -78.8), .21, { canto: 0 }); faja(o, 'borde', 0xb39c7e, [[-2.2, -81.5], [E, -83], [E, -81.6], [-2.2, -80.3]], .22, { canto: .4 }); faja(o, 'barro', 0xb8b89c, [[-2.4, -83.5], [74, -83.5], [74, -82.8], [-2.4, -81.4]], .13, { canto: 0, piso: false });
  for (let i = 0; i < 90; i++) { const w = i % 2, t = azar(i, 1), x = w ? t * 73 : -2.35 - azar(i, 2) * .35, z = w ? -82.7 - azar(i, 2) * .6 : -4 - t * 76, y = o.h(x, z) + .1, e = .28 + azar(i, 3) * .3; for (const k of [0, 1.6]) o.pieza(new T.PlaneGeometry(e * 1.6, e), 'mata', [0x7c9a48, 0x8ea456, 0x688840][i % 3], o.m(x, y + e * .4, z, i + k)); }
  // separador, cortado por el paso peatonal
  for (const [a, b] of [[0, 36.7], [38.7, 81.2]]) { const n = Math.round((b - a) / 1.6), col = i => [0xc2b45a, 0x6a7a5c, 0xb0a88c][i % 3]; for (const z of [8.4, 11.9]) tendido(o, 'borde', col, [a, z], [b, z], .38, .36, .18, n); for (const x of [a, b]) tendido(o, 'borde', 0xb0a88c, [x, 8.4], [x, 11.9], .38, .36, .18, 1); }
  for (const [a, b, m, c] of [[0, 36.7, 'pasto', 0x8aa052], [38.7, 63, 'pasto', 0x8aa052], [63, 81.2, 'barro', 0x9c9484]]) faja(o, m, c, PLA(a, b, 8.4, 11.9), .34, { canto: .3 }); // el extremo oriental es un arriate de tierra con matas
  for (let i = 0; i < 22; i++) { const x = 63.6 + i * .78 + azar(i, 1) * .6, z = 8.95 + azar(i, 2) * 2.4, e = .14 + azar(i, 3) * .22; ramaje(o, [[x, o.h(x, z) + .34 + e * .75, z, e, e * .8]], 12, e * 1.5, i % 5 === 2 ? [0x6e4c50, 0x7a5c58] : [0x5a7a3c, 0x7a9a50], i + 60); }
  // resalto de franjas en la calzada norte
  for (let i = 0; i < 8; i++) faja(o, 'borde', i % 2 ? 0x6e6b64 : 0xdca93c, PLA(77.45, 77.85, 3.35 + i * .61, 3.96 + i * .61), .22, { canto: .05 });
  faja(o, 'borde', AND, PLA(36.7, 38.7, 8.4, 11.9), .2); for (const [z0, z1] of [[3.4, 8.2], [12.1, 16.8]]) for (let z = z0; z < z1 - .3; z += .95) faja(o, 'borde', 0xe9e7df, PLA(35.8, 39.6, z, z + .45), .195, { piso: false, canto: 0 });
  { const x = 47.5, z = 5.8, m = cuadro((g, w, h) => { g.clearRect(0, 0, w, h); texto(g, 'ZONA', w / 2, h * .28, h * .5, 'rgba(236,234,226,.85)', w * .9, 800); texto(g, 'ESCOLAR', w / 2, h * .76, h * .5, 'rgba(236,234,226,.85)', w * .96, 800); }, 3.8, 3, 256, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }); m.position.set(x, o.h(x, z) + .19, z); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(...(() => { const X = new T.Vector3(0, o.h(x, z - 1) - o.h(x, z + 1), -2).normalize(), Z = new T.Vector3(-(o.h(x + 1, z) - o.h(x - 1, z)) / 2, 1, 0).normalize(); return [X, Z.clone().cross(X), Z]; })())); G.push(m); }
  faja(o, 'borde', 0xc0bcb2, PLA(E, E + 5.1, -69.4, -65.8), .305, { canto: 0 });
  // árboles del separador
  const mor = [0x7a5c70, 0x8c6880, 0x664e66, 0x94788a], ver = [0x4c6a34, 0x5a7c3c, 0x6c8c48];
  const arbol = (x, z, alto, r, col, s, tr = 1) => { const y = o.h(x, z) + .3; for (let i = 0; i < tr; i++) { const a = i * 2.1 + s; barra(o, 'madera', 0x6a5a50, [x + Math.cos(a) * .12 * (tr - 1), y - .3, z + Math.sin(a) * .12 * (tr - 1)], [x + Math.cos(a) * r * .3, y + alto * .55, z + Math.sin(a) * r * .3], .09, 6); } o.choque(x, z, .4, .4, y - 1, y + 2); const c = [[x, y + alto * .74, z, r * .75, alto * .26]]; for (let i = 0; i < 4; i++) { const a = i * Q + s; c.push([x + Math.cos(a) * r * .5, y + alto * (.52 + azar(i, s) * .1), z + Math.sin(a) * r * .5, r * .56, alto * .2]); } ramaje(o, c, alto > 5 ? 300 : 240, alto > 5 ? 1.1 : .85, col, s); };
  [[273.6, -21.8], [277.7, -22], [281, -21.5], [284, -21], [294, -20.2], [298, -19.9], [301, -19.5], [304.7, -19], [311.8, -18.5]].forEach(([x, z], i) => { const [u] = L(x, z); arbol(u, 10.15 + (azar(i, 4) - .5) * .5, 3.5 + azar(i, 2), 1.55 + azar(i, 3) * .3, mor, i + 1); }); arbol(L(308.8, -19)[0], 10.2, 7, 2.5, ver, 31, 4); arbol(L(316.6, -18)[0], 10.1, 4.6, 1.7, ver, 37);
  for (const [x, z, h] of [[L(290.8, -19.5)[0] + .9, 10.3, 2], [70.1, 9.6, 2.1], [78.4, 9.7, 1.7], [76.7, 11, 1.5]]) { const y = o.h(x, z) + .3; ramaje(o, [[x, y + h * .28, z, .2, h * .28], [x, y + h * .52, z, .15, h * .28], [x, y + h * .78, z, .08, h * .26]], 60, .3, [0x4c6a3a, 0x5d7c46], x | 0); if (h === 2) { for (const k of [-.35, .35]) o.caja('madera', x + k, y - .1, z + .2, .05, 1.3, .05, 0xa88a58); o.caja('liso', x, y + .75, z + .2, .74, .07, .06, 0xd8b83a); o.caja('liso', x, y + .25, z + .2, .74, .07, .06, 0xd8b83a); } }
  // farolas de dos brazos
  for (const x of [15.6, 55, 80.4]) { const z = 10.15, y = o.h(x, z) + .3; o.cil('concreto', x, y - .4, z, .16, .09, 9.2, 0xc4c1ba, 9, { choca: true }); for (const k of [-1, 1]) { barra(o, 'metal', 0x8a8c8c, [x, y + 8.5, z], [x, y + 8.95, z + k * 1.7], .035, 5); o.caja('foco', x, y + 8.88, z + k * 1.85, .26, .1, .5, 0xdadad2); } }
  // postes y cables
  const p = (x, z, ry) => { const y = o.h(x, z) + .2; o.cil('liso', x, y + 1.75, z, .162, .16, .22, 0x3a3a38, 9); return posteLuz(o, x, y, z, ry, 7.4); };
  const s = [[9.3, 1.9], [37.95, 1.5], [72.2, 1.7]].map(([x, z]) => p(x, z, Q)), e = [1.6, -39.6, -78.7].map(z => p(E + 2.6, z, 0)); for (const l of [s, e]) for (let i = 0; i < 2; i++) { cables(o, l[i], l[i + 1], .5); if (l === s) cables(o, l[i].map(([a, b, c]) => [a, b - 1.6, c]), l[i + 1].map(([a, b, c]) => [a, b - 1.6, c]), .7); } cables(o, s[2], e[0], .3);
  { const [x, y, z] = s[1][1]; o.caja('liso', x, y - 2.3, z, .3, .4, .3, 0x26282a); o.pieza(new T.TorusGeometry(.24, .05, 5, 14), 'liso', 0x1c1c1c, o.m(x, y - 2.9, z + .2)); }
  const rombo = (x, z, ry, col) => { const y = o.h(x, z) + .2; o.cil('metal', x, y - .2, z, .03, .03, 2.7, 0x9a9c9c, 6); o.choque(x, z, .15, .15, y - 1, y + 2.4); const m = cuadro((g, w) => { g.fillStyle = col; g.fillRect(0, 0, w, w); g.strokeStyle = '#1b1b1b'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, w - 12); g.translate(w / 2, w / 2); g.rotate(Q / 2); g.fillStyle = '#1b1b1b'; for (const [a, k] of [[-.13, 1], [.14, .8]]) { g.beginPath(); g.arc(w * a, -w * .22 * k, w * .055, 0, 7); g.fill(); g.fillRect(w * a - w * .05, -w * .15 * k, w * .1, w * .2 * k); for (const q of [-.04, .02]) g.fillRect(w * (a + q), w * .02, w * .03, w * .2 * k); } }, .6, .6, 128, { side: T.DoubleSide }); m.position.set(x + Math.sin(ry) * .05, y + 2.3, z + Math.cos(ry) * .05); m.rotation.set(0, ry, Q / 2, 'YXZ'); G.push(m); }; rombo(49.5, 2.7, Q, '#c8d832'); rombo(E + 2.6, -38.9, 0, '#e0a62e');
  for (const [x, z] of [[E + 6.2, -.5], [E + 5.8, -76.9]]) { const y = o.h(x, z); o.caja('metal', x, y + .02, z, .9, .19, 1.5, 0x3a3c3e); for (let i = 0; i < 6; i++) o.caja('metal', x, y + .2, z - .6 + i * .24, .82, .04, .07, 0x6c6e70); }
  // motos ante la puerta y carros en la Carrera 8
  for (const [x, a, c] of [[29, .3, 0x2456a0], [30.6, .5, 0x3f8a3a], [32.3, -.2, 0x24458a], [40.4, .4, 0x2a2c30], [43.4, -.3, 0x3a3c40]]) moto(o, x, o.h(x, 4) + .18, 4, a, c);
  for (const [z, c, l, k] of [[-6.5, 0x6c6e72, 4.3, 1.08], [-12.6, 0xe8e8e6, 4.2, 1.04], [-18.6, 0xb8482c, 4, 1], [-24.6, 0xe4e4e2, 4.1, 1], [-31, 0x7a1f34, 4, .98]]) coche(o, -3.6, z, Q, c, l, k); autobus(o, G, 86.75, -4.2, Q);
  carrito(o, -.6, 3.9, 0xe8b83a, .2); carrito(o, 6.2, 3.9, 0x4aa04a, 0); carrito(o, 11.4, 3.9, 0xe8b83a, 0); { const x = 8.9, z = 3.8, y = o.h(x, z) + .17; o.cil('metal', x, y, z, .025, .025, 2.2, 0xd0d0cc, 6); for (let i = 0; i < 8; i++) { const a = i * Q / 2, f = t => [x + Math.cos(t) * 1.3, y + 1.95, z + Math.sin(t) * 1.3]; tris(o, 'hoja', i % 2 ? 0xe8c23a : 0xc83a40, [f(a + Q / 2), f(a), [x, y + 2.4, z]].reverse()); } o.choque(x, z, .3, .3, y - 1, y + 2); }
}
/** Carro de perfil recortado; ry = π/2 mira al norte. */
function coche(o, x, z, ry, col, largo, k) {
  const y = o.h(x, z) + .16, W = 1.74, a = largo / 2, E = (p, w, mat, c) => { const g = new T.ExtrudeGeometry(new T.Shape(p.map(([u, v]) => new T.Vector2(u * a, v * k))), { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); o.pieza(g, mat, c, o.m(x, y, z, ry)); }, K = (mat, u, v, f, w, h, d, c) => o.caja(mat, x + u * Math.cos(ry) + f * Math.sin(ry), y + v, z - u * Math.sin(ry) + f * Math.cos(ry), w, h, d, c, { ry });
  E([[-1, .32], [1, .32], [1, .78], [.94, .92], [.42, 1.0], [-.98, 1.0]], W, 'pintura', col); E([[.42, 1.0], [.16, 1.58], [-.86, 1.58], [-.97, 1.0]], W - .1, 'cristal', 0x2b3338); K('pintura', -.35 * a, 1.58 * k, 0, 1.06 * a, .06, W - .08, col);
  for (const f of [-1, 1]) { for (const u of [-.3, -.92]) K('pintura', u * a, k, f * (W / 2 - .045), .1, .58 * k, .05, col); for (const u of [-.62, .62]) { const X = x + u * a * Math.cos(ry) + f * (W / 2 - .1) * Math.sin(ry), Z = z - u * a * Math.sin(ry) + f * (W / 2 - .1) * Math.cos(ry); o.pieza(new T.CylinderGeometry(.33, .33, .22, 12).rotateX(Q), 'liso', 0x18181a, o.m(X, y + .33, Z, ry)); o.pieza(new T.CylinderGeometry(.18, .18, .24, 8).rotateX(Q), 'metal', 0xb0b3b5, o.m(X, y + .33, Z, ry)); } K('liso', a - .01, .7 * k, f * .62, .06, .14, .3, 0xe6e8e6); K('liso', -a, .72 * k, f * .7, .05, .16, .2, 0xa02020); }
  for (const u of [a, -a]) K('liso', u, .36, 0, .1, .2, W, 0x2a2a2c); o.choque(x, z, largo, W, y - .5, y + 1.6 * k, ry);
}
/** Bus escolar blanco; con ry = 0 mira al occidente y con π/2, al sur. */
function autobus(o, G, x, z, ry) {
  const y = o.h(x, z) + .18, W = 2.4, B = 0xf0f0ed, S = new T.Shape([[-4.4, .45], [4.4, .45], [4.4, 3], [-3.9, 3], [-4.3, 2.2], [-4.55, 1.2], [-4.5, .45]].map(p => new T.Vector2(...p))), g = new T.ExtrudeGeometry(S, { depth: W, bevelEnabled: false }); g.translate(0, 0, -W / 2); const C = Math.cos(ry) * 4, D = Math.sin(ry) * 4, rz = Math.atan2(o.h(x + C, z - D) - o.h(x - C, z + D), 8), m = new T.Matrix4().makeRotationY(ry).multiply(new T.Matrix4().makeRotationZ(rz)).setPosition(x, y, z), K = (mat, u, v, f, w, h, d, c, r = 0) => o.pieza(new T.BoxGeometry(w, h, d), mat, c, m.clone().multiply(o.m(u, v + h / 2, f, 0, 0, r))); o.pieza(g, 'pintura', B, m);
  for (const f of [-1, 1]) { K('cristal', .35, 1.62, f * W / 2, 7.4, .95, .03, 0x2b3338); for (let i = 0; i <= 6; i++) K('pintura', -3.35 + i * 1.23, 1.6, f * (W / 2 + .005), .09, 1, .04, 0x3a3c3e); for (const u of [-3, 2.6]) { o.pieza(new T.CylinderGeometry(.46, .46, .3, 14).rotateX(Q), 'liso', 0x18181a, m.clone().multiply(o.m(u, .46, f * (W / 2 - .12)))); o.pieza(new T.CylinderGeometry(.24, .24, .32, 8).rotateX(Q), 'metal', 0xb0b3b5, m.clone().multiply(o.m(u, .46, f * (W / 2 - .12)))); } K('liso', -4.52, .78, f * .85, .08, .2, .36, 0xe8eae8); K('liso', 4.4, .9, f * 1, .05, .3, .2, 0xa02020); }
  K('cristal', -4.36, 1.3, 0, .1, 1.35, 2.1, 0x2b3338, -.32); K('liso', -4.5, .45, 0, .12, .28, W, 0xd8d8d4); K('cristal', 4.41, 1.7, 0, .03, .8, 1.9, 0x2b3338);
  const pl = cuadro(placaBus, 5, .55, 640); for (const f of [1, -1]) { const q = f > 0 ? pl : pl.clone(); q.applyMatrix4(m.clone().multiply(o.m(0, 1.2, f * (W / 2 + .012), f > 0 ? 0 : Math.PI))); G.push(q); } const es = cuadro((g, w, h) => { g.fillStyle = '#20262a'; g.fillRect(0, 0, w, h); texto(g, 'ESCOLAR', w / 2, h * .55, h * .85, '#f2f2ee', w * .95, 800); }, 1.3, .22, 128); es.applyMatrix4(m.clone().multiply(o.m(-4.17, 2.62, 0, -Q, -.32))); G.push(es);
  o.choque(x, z, 9, W, y - .5, y + 3, ry);
}
/** Carrito de comida de la esquina SO, con toldo. */
function carrito(o, x, z, toldo, ry) {
  const y = o.h(x, z) + .18, V = 0x4c9a34; o.caja('pintura', x, y + .35, z, 1.2, .55, .7, V, { ry }); o.caja('metal', x, y + .9, z, 1.26, .05, .76, 0xc8ccce, { ry }); o.caja('claro', x, y + .95, z, 1.1, .45, .6, 0xc4d4d8, { ry }); for (const a of [-1, 1]) { for (const b of [-1, 1]) o.caja('metal', x + a * .56, y + .9, z + b * .32, .03, 1.05, .03, 0xb8bcbe); o.pieza(new T.CylinderGeometry(.24, .24, .06, 12).rotateX(Q), 'liso', 0x202022, o.m(x + a * .36, y + .24, z + .36, ry)); o.pieza(new T.CylinderGeometry(.13, .13, .08, 8).rotateX(Q), 'pintura', 0xe0b83a, o.m(x + a * .36, y + .24, z + .36, ry)); }
  o.techo('hoja', x, y + 1.95, z, 1, 1.5, .2, toldo, { ry: ry + Q }); o.caja('liso', x, y + .97, z, .8, .2, .3, 0xd8903a, { ry }); o.choque(x, z, 1.3, .8, y - .5, y + 1.9, ry);
}

export function llorente(M, mats, y, X, extra) {
  const pr = propios(mats), onda = lamina(128, 128, (g, w, h) => { for (let x = 0; x < w; x++) { const v = 214 + Math.cos(x / w * 16 * Math.PI) * 34; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, h); } for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(40,38,34,${azar(i, 4) * .1})`; g.fillRect(azar(i, 1) * w, azar(i, 2) * h, 1 + azar(i, 3) * 3, 4 + azar(i, 5) * 22); } g.fillStyle = 'rgba(30,28,26,.4)'; g.fillRect(0, 0, w, 2); }, true);
  // rejas en lámina: barrotes con travesaños al tresbolillo, y la geométrica de cuadros, rombos y círculos
  const reja = lamina(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 6, h); for (let k = 0; k < 2; k++) g.fillRect(i * 32, (k * 128 + (i % 2) * 64 + 20) % h, 32, 6); } }, true);
  const orna = lamina(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 5; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * 128, y = j * 128; g.strokeRect(x, y, 128, 128); if ((i + j) % 2) for (const r of [62, 42, 20]) { g.beginPath(); g.moveTo(x + 64, y + 64 - r); g.lineTo(x + 64 + r, y + 64); g.lineTo(x + 64, y + 64 + r); g.lineTo(x + 64 - r, y + 64); g.closePath(); g.stroke(); } else { for (const r of [54, 30]) { g.beginPath(); g.arc(x + 64, y + 64, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(x + 64, y); g.lineTo(x + 64, y + 128); g.moveTo(x, y + 64); g.lineTo(x + 128, y + 64); g.stroke(); } } }, true);
  const romb = lamina(128, 128, (g, w, h) => { g.fillStyle = '#d9cdb4'; g.fillRect(0, 0, w, h); g.fillStyle = '#c98a6b'; g.beginPath(); g.moveTo(w / 2, 3); g.lineTo(w - 3, h / 2); g.lineTo(w / 2, h - 3); g.lineTo(3, h / 2); g.fill(); g.strokeStyle = 'rgba(90,70,56,.5)'; g.lineWidth = 2; g.stroke(); }, true);
  const barro = lamina(256, 256, (g, w, h) => { g.fillStyle = '#a3947f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const r = 12 + azar(i, 3) * 26, x = r + azar(i, 1) * (w - 2 * r), q = r + azar(i, 2) * (h - 2 * r), d = g.createRadialGradient(x, q, 0, x, q, r); d.addColorStop(0, azar(i, 4) > .5 ? 'rgba(190,176,152,.35)' : 'rgba(92,80,64,.3)'); d.addColorStop(1, 'rgba(130,116,96,0)'); g.fillStyle = d; g.fillRect(x - r, q - r, 2 * r, 2 * r); } for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${azar(i, 5) > .5 ? '214,200,176' : '62,52,40'},${azar(i, 9) * .4})`; const s = 1 + azar(i, 7) * 2; g.fillRect(azar(i, 1) * w, azar(i, 2) * h, s, s); } }, true);
  const mata = lamina(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 120; i++) { const a = azar(i, 1) * 6.283, q = Math.sqrt(azar(i, 2)) * 54, v = 150 + azar(i, 3) * 105; g.save(); g.translate(64 + Math.cos(a) * q, 64 + Math.sin(a) * q); g.rotate(azar(i, 4) * 6.283); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(0, 0, 8.5, 3.4, 0, 0, 7); g.fill(); g.restore(); } });
  const suelo = lamina(256, 256, (g, w, h) => { g.fillStyle = '#e2e0db'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const r = 14 + azar(i, 3) * 40, x = r + azar(i, 1) * (w - 2 * r), y = r + azar(i, 2) * (h - 2 * r), d = g.createRadialGradient(x, y, 0, x, y, r), v = azar(i, 4) > .5 ? 255 : 110; d.addColorStop(0, `rgba(${v},${v},${v},.13)`); d.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 3500; i++) { g.fillStyle = `rgba(${azar(i, 5) > .5 ? '255,255,255' : '30,28,24'},${azar(i, 9) * .12})`; g.fillRect(azar(i, 1) * w, azar(i, 2) * h, 1.5, 1.5); } g.fillStyle = 'rgba(60,56,50,.35)'; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); }, true);
  const std = (map, e = {}) => new T.MeshStandardMaterial({ map, vertexColors: true, roughness: .85, ...e }), calado = { transparent: true, depthWrite: false, roughness: .6 };
  const mt = { ...pr, borde: Object.assign(pr.borde.clone(), { map: suelo }), mata: std(mata, { side: T.DoubleSide, alphaTest: .4, roughness: 1 }), onda: std(onda), lona: std(onda, { roughness: .7, side: T.DoubleSide, transparent: true, opacity: .9 }), trans: std(onda, { roughness: .5, transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false }), reja: std(reja, calado), orna: std(orna, calado), romb: std(romb, { roughness: .55 }), barro: std(barro, { roughness: 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }) };
  const o = new Manzana(mt, M, SO.x, M.altura(SO.x, SO.z), SO.z, GIRO), G = [], N1 = [79.9, -1.4], d = Math.atan2(1.4, 80.1);
  const s = new Cara(o, G, 0, 0, 0), w = new Cara(o, G, -Q, 0, 0, -1), n = new Cara(o, G, Math.PI + d, 0, -80.4, -1), e = new Cara(o, G, Q, ANCHO, 0);
  // niveles: el terreno cae unos 2 m hacia el oriente y cada cuerpo se asienta en el suyo
  const yA = o.h(12.6, .5) + .3, yB = o.h(46, .5) + .3, yE = yB - .25, yW = yA + .5, y0 = o.h(2, -79) + .1, y1 = y0 - .55, y2 = o.h(42, -81) + .2, yT = o.h(ANCHO, -71) + .3, yN = o.h(70, -82) + .1, yU = o.h(53, -82) + .2; o.yF = yB + .68;
  frenteSur(o, G, s, yA, yB); zaguan(o, G, s, yB); frenteOeste(o, G, w, yA, yW); alaBaja(o, G, w, n, y0, y1, y2); frenteNorte(o, G, n, yU, yN); frenteEste(o, G, e, yE, yT, yN);
  cuerpos(o, G, { yA, yB, yE, yW, y0, y1, y2, yT: yU, yN }); patios(o, G); boveda(o); calles(o, G);
  const g = o.fin(); for (const m of g.children) if (['lona', 'trans', 'reja', 'orna', 'claro'].includes(m.name)) { m.castShadow = false; m.renderOrder = 3; } for (const m of G) g.add(m); g.name = 'llorente';
  X.metas.llorente = [...o.aMundo(35.6, 1.4), 3]; return g;
}
