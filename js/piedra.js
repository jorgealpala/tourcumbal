// Piedra de Bolívar: monumento de mampostería con busto y espada, en medio del cruce de la Calle 22 con la salida a Muellamués.
// Se muestra como en enero de 2014 (panoramas de esa fecha); el busto fue derribado en mayo de 2021. Medidas deducidas, ±10 %.
import * as T from 'three';
import { Obra2, propios, lamina, cuadro, barra, moto, posteLuz, cables } from './cabildo.js';
import { azar, limitar, paso, rect, tablaAzar } from './util.js';
import { follaje } from './piezas.js';

const CX = -80.5, CZ = -256, A22 = -.0984; // centro de la isla y giro de la Calle 22
const CEMENTO = 0x8a8680, CONCRETO = 0x9a968e, OLIVA = 0x5a5340, ORO = 0x8d7741;
// ejes de las dos calles, desde el vértice donde se juntan
const V0 = [-82.7, -250], U = [Math.cos(A22), -Math.sin(A22)], W = [.278, -.9606];
const en22 = (x, f) => [x - U[1] * f, V0[1] + (x - V0[0]) * U[1] / U[0] + U[0] * f]; // x del mundo; f: metros al sur del eje
const enSalida = (s, f) => [V0[0] + W[0] * s - W[1] * f, V0[1] + W[1] * s + W[0] * f]; // s: metros hacia el norte; f: al oriente del eje

// ---------- emplazamiento ----------
let LOTE = null;
export function prepararPiedra(M) {
  const res22 = (a, b, f0, f1) => { const [x, z] = en22((a + b) / 2, (f0 + f1) / 2); M.reservar(x, z, b - a, f1 - f0, A22); };
  const resSal = (s0, s1, f0, f1) => { const [x, z] = enSalida((s0 + s1) / 2, (f0 + f1) / 2); M.reservar(x, z, f1 - f0, s1 - s0, Math.atan2(-W[0], -W[1]) + Math.PI); };
  res22(-102.6, -55.6, 5, 15); res22(-119.4, -92, -18, -5); res22(-71, -40.6, -17, -5); resSal(4, 35.8, -17, -3); M.reservar(-82, -257, 26, 13, 0);
  resSal(8, 45.8, 4, 20); LOTE = M.reservas[M.reservas.length - 1];
}

// ---------- texturas propias ----------
const per = (x, y, n, s) => { const t = tablaAzar(n, s), i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = ((i % n) + n) % n, c = (a + 1) % n, b = ((j % n) + n) % n * n, d = (b + n) % (n * n); return (t[b + a] * (1 - u) + t[b + c] * u) * (1 - v) + (t[d + a] * (1 - u) + t[d + c] * u) * v; };
const LADO_P = 2.4; // metros que cubre la lámina de mampostería
/** Piedra volcánica irregular con pega clara, dibujada como celdas de Voronoi que se repiten sin costura. */
function mamposteria() {
  const n = 768, K = 11, alto = new Float32Array(n * n), C = [[113, 107, 98], [122, 114, 103], [101, 95, 87], [110, 106, 98], [117, 109, 99], [105, 100, 93], [106, 104, 94]], P = [];
  for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) P.push([i + .5 + (azar(i, j, 1) - .5) * .95, j + .5 + (azar(i, j, 2) - .5) * .95, C[Math.floor(azar(i, j, 3) ** 1.3 * C.length)], .9 + azar(i, j, 4) * .2]);
  const lam = lamina(n, n, g => {
    const d = g.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const a = x / n, b = y / n, u = a * K + (per(a * 18, b * 18, 18, 7) - .5) * .34, v = b * K + (per(a * 18, b * 18, 18, 8) - .5) * .34, ci = Math.floor(u), cj = Math.floor(v); let f1 = 9, f2 = 9, q = null;
      for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const p = P[((j % K + K) % K) * K + (i % K + K) % K], w = Math.hypot(u - p[0] - i + (i % K + K) % K, v - p[1] - j + (j % K + K) % K); if (w < f1) { f2 = f1; f1 = w; q = p; } else if (w < f2) f2 = w; }
      const e = (f2 - f1) * LADO_P / K / 2, junta = .003 + per(a * 12, b * 12, 12, 9) * .0105, r = per(a * 96, b * 96, 96, 10), t = per(a * 32, b * 32, 32, 11), z = paso(junta, junta + .006, e), blanca = paso(.38, .66, per(a * 7, b * 7, 7, 12));
      const k = q[3] * (.78 + r * .3 + t * .26) * (.8 + .2 * paso(junta, junta + .035, e)), c = [0, 1, 2].map(i => ([201, 197, 186][i] * blanca + [112, 106, 97][i] * (1 - blanca)) * (.86 + r * .2) * (1 - z) + q[2][i] * k * z);
      d.data.set([c[0], c[1], c[2], 255], (y * n + x) * 4); alto[y * n + x] = z * (6 + 5 * paso(0, .05, e - junta)) + (1 - z) * 5 + r * 2.2 + t * 4 + (q[3] - 1) * 14 * z;
    } g.putImageData(d, 0, 0);
  }, true);
  const rel = lamina(n, n, g => { const d = g.createImageData(n, n), h = (x, y) => alto[((y + n) % n) * n + (x + n) % n]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (h(x - 1, y) - h(x + 1, y)) * .16, b = (h(x, y + 1) - h(x, y - 1)) * .16, l = Math.hypot(a, b, 1); d.data.set([(a / l * .5 + .5) * 255, (b / l * .5 + .5) * 255, (.5 / l + .5) * 255, 255], (y * n + x) * 4); } g.putImageData(d, 0, 0); }, true); rel.colorSpace = T.NoColorSpace;
  return new T.MeshStandardMaterial({ map: lam, normalMap: rel, vertexColors: true, roughness: .95 });
}
const PM = 360, PC = 140, AP = (PM + PC) * 3, HP = 640; // la lámina del fuste: tres caras anchas, cada una con su chaflán
/** Losetas de laja gris azulada, con vetas diagonales y unas pocas ocres. */
function enchape() {
  return new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, map: lamina(AP, HP, g => {
    g.fillStyle = '#7d7c77'; g.fillRect(0, 0, AP, HP); let id = 0; const F = 5, h = HP / F;
    const loseta = (x, y, w) => {
      const s = ++id, oc = y > (F - 1.5) * h ? .5 : azar(s, 1) > .93 ? .7 : .1, v = .91 + azar(s, 2) * .17, B = oc > .6 ? [131, 129, 115] : [129, 134, 135]; g.save(); g.beginPath(); g.rect(x + 2, y + 2, w - 4, h - 4); g.clip(); g.fillStyle = `rgb(${B.map(q => q * v | 0)})`; g.fillRect(x, y, w, h);
      const inc = (azar(s, 3) > .5 ? 1 : -1) * (.5 + azar(s, 4) * .7), n = 5 + azar(s, 5) * 9; g.lineCap = 'round';
      for (let i = 0; i < n; i++) { const c = (i + azar(s, i, 6)) / n * (w + h) - h * .5; g.strokeStyle = azar(s, i, 7) > .3 + oc * .3 ? `rgba(48,54,62,${.12 + azar(s, i, 8) * .4})` : azar(s, i, 17) > oc ? 'rgba(205,208,205,.3)' : 'rgba(160,138,66,.5)'; g.lineWidth = 1 + azar(s, i, 9) * 5; g.beginPath(); g.moveTo(x + c - inc * h * .5, y); g.bezierCurveTo(x + c - inc * h * .1, y + h * .35, x + c + (azar(s, i, 10) - .5) * 40, y + h * .6, x + c + inc * h * .55, y + h); g.stroke(); }
      for (let i = 0; i < 150; i++) { g.fillStyle = azar(s, i, 11) > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; g.fillRect(x + azar(s, i, 12) * w, y + azar(s, i, 13) * h, 2 + azar(s, i, 14) * 7, 1 + azar(s, i, 15) * 4); } g.restore();
    };
    for (let c = 0; c < 3; c++) for (let f = 0; f < F; f++) { const x = c * (PM + PC), n = f > 2 ? 3 : 2, d = [0]; for (let i = 1; i < n; i++) d.push((i + (azar(c, f, i + 20) - .5) * .36) / n); d.push(1); for (let i = 0; i < n; i++) loseta(x + d[i] * PM, f * h, (d[i + 1] - d[i]) * PM); loseta(x + PM, f * h, PC); }
  }) });
}

// ---------- geometría del pedestal ----------
const ESQ = [30, 150, 270].map(a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]); // sureste, suroeste y norte
/** Triángulo de esquinas recortadas: r, del centro a la cara; c, ancho del chaflán. Seis puntos, girando de sureste a suroeste. */
const tri = (r, c) => ESQ.flatMap(([x, z]) => { const R = 2 * r - .866 * c; return [-1, 1].map(s => [x * R - z * s * c / 2, z * R + x * s * c / 2]); });
function malla(P, uv, I) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv || new Float32Array(P.length / 3 * 2), 2)); if (I) g.setIndex(I); g.computeVertexNormals(); return g; }
/** Caras inclinadas entre dos triángulos recortados. uv(i,u,v,x) da la textura de la cara i. */
function tronco(o, mat, color, A, B, y0, y1, uv, nv = 5) {
  const P = [], Q = [], L = (p, q, t) => p + (q - p) * t;
  for (let i = 0; i < 6; i++) { const a0 = A[(i + 1) % 6], b0 = A[i], a1 = B[(i + 1) % 6], b1 = B[i], N = i % 2 ? 4 : 1, F = (u, v) => [L(L(a0[0], b0[0], u), L(a1[0], b1[0], u), v), L(y0, y1, v), L(L(a0[1], b0[1], u), L(a1[1], b1[1], u), v)]; for (let k = 0; k < N; k++) for (let j = 0; j < nv; j++) for (const [p, q] of [[k, j], [k + 1, j], [k + 1, j + 1], [k, j], [k + 1, j + 1], [k, j + 1]]) { P.push(...F(p / N, q / nv)); Q.push(...uv(i, p / N, q / nv, Math.hypot(a0[0] - b0[0], a0[1] - b0[1]))); } }
  o.pieza(malla(P, Q), mat, color);
}
const losa = (o, mat, color, P, y0, y1) => o.pieza(new T.ExtrudeGeometry(new T.Shape(P.map(([x, z]) => new T.Vector2(x, -z))), { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2), mat, color, o.m(0, y0, 0));
/** Franjas que siguen un contorno: para pisar las gradas y chocar con el cuerpo. */
function franjas(P, alto, f) { const zs = P.map(p => p[1]), a = Math.min(...zs), b = Math.max(...zs), n = Math.ceil((b - a) / alto), h = (b - a) / n; for (let i = 0; i < n; i++) { const z = a + (i + .5) * h, X = []; P.forEach((p, k) => { const q = P[(k + 1) % P.length]; if (p[1] > z !== q[1] > z) X.push(p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1])); }); X.sort((p, q) => p - q); for (let k = 0; k + 1 < X.length; k += 2) f((X[k] + X[k + 1]) / 2, z, X[k + 1] - X[k], h); } }
/** Superficie de nu × nv puntos; f(u,v) con u y v entre 0 y 1. Con cierra, el borde se une y la luz no deja costura. */
function superficie(nu, nv, f, cierra = true, inv = false) { const P = [], I = [], m = cierra ? nu : nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i < m; i++) P.push(...f(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * m + i, b = j * m + (i + 1) % m, c = a + m, d = b + m; I.push(...(inv ? [a, b, c, b, d, c] : [a, c, b, b, c, d])); } return malla(P, null, I); }

/** Pilar tosco de esquina: tronco piramidal de piedra, con el remate romo. */
function pilar(o, x, z, giro, s) {
  const n = 28, H = 1.24, g = superficie(n, 12, (u, v) => {
    const a = u * 6.2832, k = Math.min(1, v / .8), t = Math.max(0, (v - .8) / .2), y = -.5 + (H + .5) * (v < .8 ? v / .8 * .93 : .93 + .07 * Math.sin(t * 1.5708)), q = limitar(y / H, 0, 1), r = (.48 - .27 * q ** 1.1) * (t ? Math.cos(t * 1.5) ** .6 : 1), e = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** .62, w = v >= 1 ? .2 : v * 12, b = (azar(Math.round(u * n) % n, Math.round(w), s) - .5) * .075 * (1 - t * .7);
    return [Math.cos(a) * (r * e + b), y + (t > 0 ? b * .5 : 0), Math.sin(a) * (r * e + b)];
  }), q = g.toNonIndexed(), p = q.attributes.position, uv = q.attributes.uv;
  for (let i = 0; i < p.count; i += 3) { const A = [0, 1, 2].map(k => Math.atan2(p.getZ(i + k), p.getX(i + k))), alta = [0, 1, 2].every(k => p.getY(i + k) > H * .93); if (Math.max(...A) - Math.min(...A) > 3) A.forEach((a, k) => { if (a < 0) A[k] += 6.2832; }); for (let k = 0; k < 3; k++) uv.setXY(i + k, alta ? (p.getX(i + k) + s) / LADO_P : (A[k] * .42 + s * .7) / LADO_P, (alta ? p.getZ(i + k) : p.getY(i + k) + s * .37) / LADO_P); }
  o.pieza(q, 'mamposteria', 0xe6e2dc, o.m(x, 0, z, giro)); o.choque(x, z, .8, .8, -.5, .75, giro); o.choque(x, z, .52, .52, .7, H, giro);
}

// ---------- busto ----------
const TORSO = [[0, .285, .185], [.1, .282, .19], [.25, .3, .205], [.4, .335, .22], [.52, .358, .22], [.62, .368, .205], [.7, .335, .175], [.76, .24, .14], [.81, .13, .115], [.84, .1, .1]];
const tabla = (Q, y, k) => { let i = 0; while (i < Q.length - 2 && y > Q[i + 1][0]) i++; const p = Q[Math.max(0, i - 1)], a = Q[i], b = Q[i + 1], q = Q[Math.min(Q.length - 1, i + 2)], t = limitar((y - a[0]) / (b[0] - a[0]), 0, 1), h = b[0] - a[0], m0 = (b[k] - p[k]) / (b[0] - p[0] || 1) * h, m1 = (q[k] - a[k]) / (q[0] - a[0] || 1) * h, t2 = t * t, t3 = t2 * t; return a[k] * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + b[k] * (-2 * t3 + 3 * t2) + m1 * (t3 - t2); };
const PETO = [[.02, .11], [.2, .15], [.4, .215], [.58, .25], [.68, .21], [.74, .12]], EXP = 2.5; // ancho del peto bordado, según la altura
const relieve = (x, y) => .013 * paso(.012, -.004, Math.abs(x) - tabla(PETO, limitar(y, .02, .74), 1)) * paso(.76, .72, y) + .01 * Math.exp(-((Math.abs(x) - .15) ** 2 / .009 + (y - .5) ** 2 / .012));
const pecho = (x, y) => tabla(TORSO, y, 2) * Math.max(0, 1 - (Math.abs(x) / tabla(TORSO, y, 1)) ** EXP) ** (1 / EXP) + relieve(x, y);
/** Marco sobre la tela del pecho: posición, giro y salida, para pegar botones y hojas. */
function sobrePecho(x, y, giro, fuera = 0) { const e = .004, p = new T.Vector3(x, y, pecho(x, y)), n = new T.Vector3(-(pecho(x + e, y) - pecho(x - e, y)) / 2 / e, -(pecho(x, y + e) - pecho(x, y - e)) / 2 / e, 1).normalize(), a = new T.Vector3(Math.cos(giro), Math.sin(giro), 0); a.addScaledVector(n, -a.dot(n)).normalize(); const b = new T.Vector3().crossVectors(n, a); return new T.Matrix4().makeBasis(a, b, n).setPosition(p.addScaledVector(n, fuera)); }
const G = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2) / 2);
const LINEA = [[0, .112], [.35, .122], [.7, .105], [.92, .03], [1.12, -.07], [1.38, -.078], [1.5, .035], [1.8, .04], [2.05, -.1], [3.2, -.125]]; // nacimiento del pelo según el ángulo desde la frente
const nace = a => { let i = 0; while (i < LINEA.length - 2 && a > LINEA[i + 1][0]) i++; const [p, q] = [LINEA[i], LINEA[i + 1]]; return p[1] + (q[1] - p[1]) * limitar((a - p[0]) / (q[0] - p[0]), 0, 1); };
/** Punto de la cabeza: t, ángulo desde la nariz; f, elevación. Cara larga, frente alta, nariz recta y quijada angosta. */
function cabeza(t, f) {
  const R = Math.cos(f) ** .78, y = .205 * Math.sin(f), k = limitar((-.02 - y) / .185, 0, 1); let x = .15 * R * Math.sin(t), z = .172 * R * Math.cos(t); x *= 1 - .24 * k ** 1.3; if (z < 0) z *= 1 - .5 * paso(.1, .9, k); else z *= 1 - .05 * k;
  const pelo = paso(-.004, .012, y - nace(Math.abs(t))), n = Math.hypot(x, y, z) || 1, e = pelo * (.013 + (azar(Math.round(t * 14), Math.round(f * 14), 3) - .5) * .006);
  if (z > 0) { const X = Math.abs(x), v = paso(0, .09, z); z += v * (.012 * G(x, y, 0, .02, .015, .03) + .025 * G(x, y, 0, -.01, .0115, .02) + .034 * G(x, y, 0, -.034, .013, .011) + .009 * G(X, y, .021, -.038, .009, .008) + .012 * G(X, y, .05, .05, .032, .01) - .019 * G(X, y, .05, .021, .023, .015) - .008 * G(X, y, .02, .02, .008, .014) + .008 * G(X, y, .078, -.022, .028, .022) - .006 * G(X, y, .06, -.075, .022, .028) + .017 * G(x, y, 0, -.0755, .024, .006) - .015 * G(x, y, 0, -.086, .029, .004) + .018 * G(x, y, 0, -.097, .021, .007) - .01 * G(x, y, 0, -.116, .03, .008) + .016 * G(x, y, 0, -.145, .03, .02) - .003 * G(x, y, 0, -.06, .006, .009)); }
  return [x + x / n * e, y + y / n * e, z + z / n * e, pelo];
}
function busto(o, x, y, z, giro) {
  const base = o.m(x, y, z, giro).multiply(new T.Matrix4().makeScale(1.02, 1.06, 1.02)), CAB = () => new T.Matrix4().makeTranslation(0, 1.085, .012).multiply(new T.Matrix4().makeScale(1.08, 1.16, 1.08)), K = (g, c = ORO, m = null) => { if (m) g.applyMatrix4(m); o.pieza(g, 'busto', c, base); }, sombra = f => { const l = o.l.busto, g = l[l.length - 1], p = g.attributes.position, c = g.attributes.color, inv = base.clone().invert(), v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(inv); const s = f(v); c.setXYZ(i, c.getX(i) * s, c.getY(i) * s, c.getZ(i) * s); } };
  // casaca hasta la cintura, con el peto levantado
  K(superficie(52, 28, (u, v) => { const a = u * 6.2832, h = v * .84, w = tabla(TORSO, h, 1), d = tabla(TORSO, h, 2), c = Math.cos(a), s = Math.sin(a), X = w * Math.sign(c) * Math.abs(c) ** (2 / EXP), Z = d * Math.sign(s) * Math.abs(s) ** (2 / EXP); return [X, h, s > 0 ? Z + relieve(X, h) * Math.min(1, s * 3) : Z * (1 + .05 * Math.exp(-((h - .5) ** 2) / .02))]; })); sombra(v => .8 + .22 * paso(0, .5, v.y)); K(new T.BoxGeometry(.5, .03, .33), 0x74602f, new T.Matrix4().makeTranslation(0, -.005, 0));
  for (const l of [-1, 1]) {
    // brazo cortado y charretera con flecos
    K(new T.SphereGeometry(1, 16, 12), ORO, new T.Matrix4().makeTranslation(l * .335, .63, 0).multiply(new T.Matrix4().makeScale(.082, .1, .108)));
    K(superficie(78, 6, (u, v) => { const a = u * 6.2832, j = [0, 2, 4, 4.6, 5.6, 7.4, 9][Math.round(v * 6)], r = j < 4 ? j / 4 : 1.02 + (j - 4) * .012, c = Math.max(0, j - 4.5) / 4.5, on = c > 0 ? 1 + .035 * Math.cos(a * 26) : 1; return [l * .338 + Math.cos(a) * .125 * r * on, .757 + .03 * (1 - Math.min(1, r) ** 2) - (j > 4 ? .016 : 0) - c * .1 - Math.cos(a) * l * .03 * Math.min(1, r), Math.sin(a) * .132 * r * on]; }, true, false)); sombra(v => 1.04 - .34 * paso(.715, .645, v.y)); K(new T.TorusGeometry(1, .075, 4, 28).rotateX(Math.PI / 2).scale(.13, .1, .136), 0x968048, new T.Matrix4().makeTranslation(l * .338, .75, 0).multiply(new T.Matrix4().makeRotationZ(-l * .235)));
    // orla del peto y ramas bordadas
    const hilo = (P, r) => K(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(([a, b]) => new T.Vector3(l * a, b, pecho(a, b) + r * .4))), P.length * 3, r, 4), 0x968048), hoja = (a, b, g, e = 1) => K(new T.SphereGeometry(1, 5, 3).scale(.03 * e, .0125 * e, .009), 0x968048, sobrePecho(l * a, b, l > 0 ? g : Math.PI - g, .003));
    hilo(PETO.slice(0, 5).map(([b, a]) => [a - .004, b]), .008); hilo([[.21, .68], [.15, .72], [.1, .755]], .008);
    const R1 = [[.025, .06], [.075, .1], [.095, .18], [.07, .26], [.1, .33], [.15, .37]], R2 = [[.035, .4], [.09, .43], [.15, .48], [.135, .56], [.17, .63]]; hilo(R1, .0055); hilo(R2, .0055);
    for (const [a, b, g] of [[.06, .055, .1], [.105, .115, .5], [.055, .135, 2.3], [.125, .19, .4], [.06, .2, 2.5], [.105, .25, .6], [.04, .285, 2.6], [.13, .315, -.2], [.07, .345, 2.1], [.175, .385, .5], [.08, .405, -.1], [.075, .465, 2.2], [.135, .44, -.2], [.185, .475, .3], [.115, .52, 2.5], [.17, .55, .4], [.1, .59, 2.4], [.2, .61, .3], [.15, .665, 1.9]]) hoja(a, b, g, .85 + azar(a * 999, b * 999) * .4);
    for (let i = 0; i < 8; i++) K(new T.SphereGeometry(.0125, 6, 4), 0x99834b, sobrePecho(l * .024, .07 + i * .082, 0, .004));
    // oreja y ojo
    const cab = CAB(); K(new T.SphereGeometry(1, 10, 8).scale(.014, .036, .022), 0x846e3b, cab.clone().multiply(new T.Matrix4().makeTranslation(l * .152, -.004, -.012)));
    K(new T.SphereGeometry(.0165, 12, 8).scale(1.15, .8, .8), 0x8f7942, cab.clone().multiply(new T.Matrix4().makeTranslation(l * .049, .0195, .1385)));
    for (const [b, q] of [[.0305, .006], [.0085, .004]]) K(new T.TubeGeometry(new T.CatmullRomCurve3([[.027, .019, .137], [.038, b, .147], [.05, b + (b > .02 ? .003 : -.002), .149], [.062, b - .001, .143], [.073, .017, .13]].map(([p, e, r]) => new T.Vector3(l * p, e, r))), 10, q * .75, 5), 0x846e3b, cab);
    // cuello alto de la casaca, abierto adelante
    K(superficie(14, 5, (u, v) => { const a = .2 + u * 2.95, j = v * 5, f = j < 2 ? j / 2 : j < 3 ? 1 : (5 - j) / 2, r = (j < 2.5 ? .122 : .106) + f * .012, h = .775 + f * (.115 + .05 * paso(.2, .9, a) - .035 * paso(1.4, 2.6, a)); return [l * Math.sin(a) * r * 1.04, h, Math.cos(a) * r - .012]; }, false, l < 0)); hilo([[.052, .775]].concat([[.07, .74], [.045, .7], [.02, .66]]), .009);
  }
  K(new T.CylinderGeometry(.082, .098, .22, 20, 1), 0x806b3b, new T.Matrix4().makeTranslation(0, .87, .0)); K(new T.SphereGeometry(1, 12, 8).scale(.026, .032, .012), 0x99834b, sobrePecho(0, .54, 0, .004));
  // cabeza: más puntos en la cara que en la nuca
  const cab = CAB(); K(superficie(54, 46, (u, v) => { const a = u * 6.2832 - Math.PI, t = a - .68 * Math.sin(a), F = (v - .5) * 3.13, p = cabeza(t, limitar(F - .29 * (Math.sin(2 * F + .5) + .48), -1.565, 1.565)); return p.slice(0, 3); }, true, true), ORO, cab); sombra(v => { const Y = (v.y - 1.085) / 1.16, X = Math.abs(v.x) / 1.08; return v.z > .06 ? 1 - .26 * G(X, Y, .048, .024, .024, .014) - .5 * G(X, Y, 0, -.086, .027, .0045) - .12 * G(X, Y, 0, -.114, .03, .008) - .34 * G(X, Y, .008, -.048, .01, .005) : 1 - .14 * paso(-.02, -.16, Y); });
  for (const l of [-1, 1]) K(new T.TubeGeometry(new T.CatmullRomCurve3([[.018, .043, .163], [.04, .053, .166], [.062, .052, .155], [.082, .04, .133]].map(([a, b, c]) => new T.Vector3(l * a, b, c))), 8, .0055, 5), 0x74602f, cab);
  // pelo corto rizado y patillas
  for (let i = 0; i < 450; i++) { // mechones cortos, montados unos sobre otros y peinados hacia adelante
    const f = Math.asin(1 - 2 * (i + .5) / 450), t = ((i * 2.39996) % 6.2832) - Math.PI, p = cabeza(t, f); if (p[3] < .6) continue; const n = new T.Vector3(p[0] / .15, p[1] / .205, p[2] / .172).normalize(), d = new T.Vector3(-n.x * .3 + (azar(i, 6) - .5) * 1.5, -.55 - n.y * .2 + (azar(i, 7) - .5) * 1.1, n.y > .5 ? 1 : .35); d.addScaledVector(n, -d.dot(n)).normalize(); const w = new T.Vector3().crossVectors(n, d), e = (.0162 + azar(i, 5) * .005) * (p[1] < -.02 ? .8 : 1);
    K(new T.SphereGeometry(1, 5, 3).scale(e * 1.85, e * .68, e * .5), [0x88723e, 0x806b3a, ORO][i % 3], cab.clone().multiply(new T.Matrix4().makeBasis(d, w, n).setPosition(p[0], p[1], p[2])));
  }
}
/** Sable clavado en el costado sur, con la empuñadura arriba y la punta metida en un aro. */
function sable(o, y) {
  const s = Math.sin(.8), c = Math.cos(.8), mt = new T.Matrix4().makeBasis(new T.Vector3(0, c, -s), new T.Vector3(0, s, c), new T.Vector3(1, 0, 0)).setPosition(.02, y - .2, .3).scale(new T.Vector3(.95, .79, 1)), H = 0x5a5650, K = (g, col = H, m = 'fierro') => o.pieza(g, m, col, mt), tubo = (P, r) => K(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(p[0], p[1], 0))), 20, r, 7));
  { const S = new T.Shape(); S.moveTo(-.012, 0); S.lineTo(.03, .06); S.lineTo(.052, 1.1); S.lineTo(-.046, 1.1); S.lineTo(-.036, .08); K(new T.ExtrudeGeometry(S, { depth: .022, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 1 }).translate(0, 0, -.011)); }
  K(new T.BoxGeometry(.17, .07, .07).translate(0, 1.13, 0)); K(new T.CylinderGeometry(.034, .04, .38, 10).translate(0, 1.33, 0), 0x4c4842); for (let i = 0; i < 6; i++) K(new T.TorusGeometry(.038, .007, 5, 10).rotateX(Math.PI / 2).translate(0, 1.2 + i * .055, 0)); K(new T.BoxGeometry(.12, .075, .075).translate(.01, 1.55, 0));
  tubo([[.03, 1.57], [.11, 1.56], [.175, 1.48], [.19, 1.36], [.165, 1.24], [.09, 1.16], [.05, 1.14]], .02); tubo([[-.06, 1.13], [-.11, 1.12], [-.135, 1.05], [-.12, .98]], .02);
  for (const [k, q] of [[0, 0], [.03, .05]]) o.pieza(new T.TorusGeometry(1, .09, 5, 24).scale(.15, .26, .16), 'fierro', 0xa8a8a4, o.m(.03 + k, y - .13 - q, .5, -.75 + q, .1, q * 2));
}
function placa(o, A, B, y0, y1, Gr) { // sobre la cara noreste, algo a la derecha
  const L = A[0], R = A[5], l = B[0], r = B[5], P = (u, h) => { const t = (h - y0) / (y1 - y0), a = [L[0] + (l[0] - L[0]) * t, L[1] + (l[1] - L[1]) * t], b = [R[0] + (r[0] - R[0]) * t, R[1] + (r[1] - R[1]) * t]; return new T.Vector3(a[0] + (b[0] - a[0]) * u, h, a[1] + (b[1] - a[1]) * u); };
  const p = P(.55, 1.6), dx = P(1, 1.56).sub(P(0, 1.56)).normalize(), dy = P(.6, 1.8).sub(P(.6, 1.3)); dy.addScaledVector(dx, -dy.dot(dx)).normalize(); const n = new T.Vector3().crossVectors(dx, dy), mt = new T.Matrix4().makeBasis(dx, dy, n).setPosition(p).scale(new T.Vector3(.86, .86, 1)), K = (x, y, z, w, h, d, m, c) => o.pieza(new T.BoxGeometry(w, h, d).translate(x, y, z), m, c, mt);
  K(0, 0, 0, .78, .84, .07, 'concreto', 0x8a857b); for (const s of [-1, 1]) { K(s * .29, 0, .045, .035, .68, .035, 'liso', 0xa08b4a); K(0, s * .325, .045, .615, .035, .035, 'liso', 0xa08b4a); }
  const c = cuadro((g, w, h) => { g.fillStyle = '#2b2d2e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = azar(i, 1) > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.2)'; g.fillRect(azar(i, 2) * w, azar(i, 3) * h, 1 + azar(i, 4) * 9, 1 + azar(i, 5) * 4); } g.fillStyle = '#e9e7df'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['PASO EL', 'LIBERTADOR', '1826 OBRE 11', '1829 MZO 12'].forEach((t, f) => { const D = [...t], paso = w * [.105, .088, .0755, .083][f]; D.forEach((q, i) => { g.save(); g.translate(w / 2 + (i - (D.length - 1) / 2) * paso, h * (.15 + f * .235) + (azar(f, i, 6) - .5) * h * .028); g.rotate((azar(f, i, 7) - .5) * .16); const e = .9 + azar(f, i, 8) * .2; g.scale(paso / (h * .13) * .92, e); g.font = `600 ${h * .205}px "Comic Sans MS", "Segoe Print", Arial, sans-serif`; g.fillText(q, 0, 0, h * .15); g.restore(); }); }); }, .56, .63, 448);
  c.applyMatrix4(mt.clone().multiply(new T.Matrix4().makeTranslation(0, 0, .052))); Gr.push(c);
}

// ---------- casas del cruce ----------
/** Casa en hilera. xa y xb, sus linderos; V, los vanos {t,x,y,w,h,c} medidos desde xa. El origen de altura es la obra. */
function casa(o, xa, xb, alto, V, { mat = 'concreto', color = CONCRETO, prof = 9, anden = 1.2, pretil = 1, varillas = 0, teja = 0 } = {}) {
  const w = xb - xa, xc = (xa + xb) / 2, al = (x, z) => o.M.altura(...o.aMundo(x, z)) - o.y, y0 = Math.max(al(xa, .5), al(xb, .5)) + .16, yb = Math.min(al(xa, 1), al(xb, 1), al(xa, -prof), al(xb, -prof)) - .4, C = (m, x, y, z, a, h, d, c, q) => o.caja(m, xa + x, y0 + y, z, a, h, d, c, q);
  o.muro(mat, xc, y0, -.15, w, alto, .3, color, V.map(v => ({ x: xa + v.x + v.w / 2 - xc, y: v.y, w: v.w, h: v.h, arco: false }))); o.caja(mat, xc, y0, -prof / 2 - .15, w, alto, prof - .3, color); o.caja('concreto', xc, yb, -prof / 2, w, y0 - yb, prof, 0x8d8980); o.choque(xc, -prof / 2, w, prof, yb, y0 + alto + 1.2);
  if (anden) o.caja('concreto', xc, yb, anden / 2, w, y0 - yb - .02, anden, 0xa39f96, { piso: true });
  for (const v of V) {
    const x = v.x + v.w / 2, c = v.c ?? OLIVA, sub = new T.Color(c).multiplyScalar(.72).getHex(), z = -.2;
    if (v.t === 'cortina') { C('metal', x, v.y, z - .04, v.w, v.h, .04, sub); const n = Math.round(v.h / .1); for (let i = 0; i < n; i++) C('metal', x, v.y + (i + .12) * v.h / n, z, v.w - .06, v.h / n * .74, .05, c); }
    else if (v.t === 'porton' || v.t === 'puerta') { const n = v.n || (v.t === 'porton' ? 4 : 1), a = v.w / n; C('metal', x, v.y, z - .05, v.w, v.h, .04, sub); for (let i = 0; i < n; i++) { const X = v.x + (i + .5) * a; C('metal', X, v.y + .04, z - .01, a - .05, v.h - .08, .05, c); for (const [h, e] of v.t === 'porton' ? [[.12, .34], [.5, .2], [.74, .2]] : [[.08, .36], [.5, .44]]) for (let k = 0; k < (v.t === 'porton' ? 4 : 2); k++) { const m = v.t === 'porton' ? 4 : 2; C('metal', X + ((k + .5) / m - .5) * (a - .16), v.y + v.h * h, z + .025, (a - .16) / m - .04, v.h * e, .03, sub); } } }
    else { C('metal', x, v.y, z - .05, v.w, v.h, .03, 0x2c2a28); C(v.t === 'ventana' ? 'vidrio' : 'cristal', x, v.y + .04, z, v.w - .08, v.h - .08, .03, 0x46525a); const n = Math.max(2, Math.round(v.w / (v.t === 'vitrina' ? .8 : .22))); for (let i = 0; i <= n; i++) C('metal', v.x + .03 + i * (v.w - .06) / n, v.y, z + .05, i % n ? .02 : .05, v.h, .03, c); for (const h of [0, .5, .96]) C('metal', x, v.y + h * v.h, z + .05, v.w, .035, .03, c); if (v.y > .3) C('concreto', x, v.y - .07, .03, v.w + .14, .07, .14, 0xa8a49b); }
  }
  if (teja) return y0; o.caja('concreto', xc, y0 + alto, -prof / 2 + .12, w + .02, .16, prof + .25, 0x8f8b83);
  if (pretil) { for (const [x, z, a, d] of [[xc, .13, w, .16], [xc, -prof + .1, w, .16], [xa + .08, -prof / 2, .16, prof - .2], [xb - .08, -prof / 2, .16, prof - .2]]) o.caja(mat, x, y0 + alto + .16, z, a, pretil, d, color); }
  for (let i = 0; i < varillas; i++) { const x = .3 + (w - .6) * i / Math.max(1, varillas - 1); C('concreto', x, alto + .16, -.35, .26, pretil * .8, .26, 0x8f8b83); for (const [a, b] of [[-.08, -.08], [.08, -.08], [.08, .08], [-.08, .08]]) C('metal', x + a, alto + .16 + pretil * .8, -.35 + b, .018, .55 + azar(i, a * 99, b * 99) * .5, .018, 0x5b4238); } return y0;
}
function frenteSur(M, m) {
  const [x, z] = en22(-83, 5.15), o = new Obra2(m, M, x, M.altura(x, z), z, A22 + Math.PI), L = X => (x - X) / U[0]; // la x local crece hacia el occidente
  casa(o, L(-72.3), L(-81.3), 2.45, [{ t: 'porton', x: .08, y: .02, w: 2.3, h: 2.15 }, { t: 'cortina', x: 2.42, y: .78, w: 1.15, h: 1.4 }, { t: 'puerta', x: 3.93, y: .02, w: .92, h: 2.15, c: 0x4e4638 }, { t: 'vitrina', x: 5.2, y: .9, w: 1.1, h: 1.25 }, { t: 'cortina', x: 6.42, y: .02, w: 1.2, h: 2.15 }, { t: 'cortina', x: 7.68, y: .8, w: 1.12, h: 1.38 }], { pretil: 1, varillas: 4 });
  casa(o, L(-81.35), L(-91), 2.75, [{ t: 'ventana', x: .9, y: .85, w: 1.4, h: 1.25 }, { t: 'puerta', x: 4.55, y: .02, w: .95, h: 2.1, c: 0x6d8398 }, { t: 'porton', x: 6.05, y: .02, w: 3.05, h: 2.2, n: 3, c: 0x6d5a3c }], { pretil: .75, varillas: 3, color: 0x97938b });
  const yc = casa(o, L(-91.05), L(-95.6), 2.6, [{ t: 'ventana', x: 1.9, y: .95, w: 1.05, h: 1.1, c: 0x4a3a30 }, { t: 'puerta', x: 3.55, y: .02, w: .75, h: 2.05, c: 0x8b8d88 }], { mat: 'estuco', color: 0xcdb896, pretil: 0 }), xc = L(-91.05), wc = L(-95.6) - xc, ROJO = 0x8a3a30;
  o.muro('estuco', xc + wc / 2, yc + 2.76, -.15, wc, 2.5, .3, 0xcdb896, [[.25, .95, .9, 1.05], [1.95, .02, .85, 2.1], [3.45, .95, .95, 1.05]].map(([a, b, c, d]) => ({ x: a + c / 2 - wc / 2, y: b, w: c, h: d, arco: false }))); o.caja('visto', xc + wc / 2, yc + 2.76, -4.65, wc, 2.5, 8.7, 0xb4b0a8); o.choque(xc + wc / 2, -4.5, wc, 9, yc + 2.5, yc + 6.4);
  for (const [a, b, c, d] of [[.25, .95, .9, 1.05], [3.45, .95, .95, 1.05]]) { o.caja('vidrio', xc + a + c / 2, yc + 2.76 + b, -.2, c, d, .04, 0x46525a); for (const q of [0, .32, .64, .95]) o.caja('metal', xc + a + c / 2, yc + 2.76 + b + q * d, -.15, c, .06, .05, ROJO); for (const q of [.03, c / 2, c - .03]) o.caja('metal', xc + a + q, yc + 2.76 + b, -.15, .06, d, .05, ROJO); } o.caja('madera', xc + 2.375, yc + 2.78, -.2, .85, 2.08, .06, ROJO); for (const q of [.25, 1.15]) o.caja('madera', xc + 2.375, yc + 2.78 + q, -.16, .6, .75, .04, 0x74302a);
  o.caja('concreto', xc + wc / 2, yc + 5.26, -4.35, wc + .04, .16, 9.35, 0x8f8b83); for (const h of [0, .5]) o.caja('estuco', xc + wc / 2, yc + 5.42 + h, .1, wc, .13, .16, 0xc4b08e); for (let i = 0; i < 4; i++) o.caja('estuco', xc + .1 + i * (wc - .2) / 3, yc + 5.55, .1, .18, .37, .16, 0xc4b08e); for (let i = 0; i < 18; i++) if (i % 6) for (const r of [-.7, .7]) o.caja('estuco', xc + .1 + i * (wc - .2) / 18, yc + 5.54, .1, .05, .4, .06, 0xb8a482, { rz: r });
  const yg = casa(o, L(-95.65), L(-102.2), 2.6, [{ t: 'puerta', x: .3, y: .02, w: 1.15, h: 2.1, n: 2, c: 0x8a4a2e }, { t: 'vitrina', x: 3.5, y: .02, w: 1.6, h: 2.1, c: 0x5a4030 }], { pretil: 0, color: 0xb0927a }), xg = L(-95.65), wg = L(-102.2) - xg;
  o.muro('concreto', xg + wg / 2, yg + 2.76, -.15, wg, 2.5, .3, 0xa29f99, [[.8, .85, 1.9, 1.3], [4.1, .5, 1.3, 1.8]].map(([a, b, c, d]) => ({ x: a + c / 2 - wg / 2, y: b, w: c, h: d, arco: false }))); o.caja('concreto', xg + wg / 2, yg + 2.76, -4.65, wg, 2.5, 8.7, 0x9a968e); o.choque(xg + wg / 2, -4.5, wg, 9, yg + 2.5, yg + 6); o.caja('cristal', xg + 1.75, yg + 3.61, -.2, 1.9, 1.3, .04, 0x3f4b52); o.caja('liso', xg + 4.75, yg + 3.26, -.18, 1.3, 1.8, .04, 0x71824a); o.caja('concreto', xg + wg / 2, yg + 5.26, -4.4, wg, .18, 9.3, 0x8f8b83);
  casa(o, L(-64.1), L(-72.25), 2.5, [{ t: 'puerta', x: .6, y: .02, w: .95, h: 2.1 }, { t: 'cortina', x: 2.1, y: .02, w: 2.3, h: 2.15 }, { t: 'ventana', x: 5.4, y: .9, w: 1.5, h: 1.2, c: 0x4a4438 }], { pretil: .9, varillas: 3, color: 0xa09c94 });
  casa(o, L(-55.3), L(-64.05), 2.6, [{ t: 'cortina', x: .7, y: .02, w: 2.2, h: 2.15, c: 0x6a6555 }, { t: 'puerta', x: 3.7, y: .02, w: .95, h: 2.1, c: 0x5a4a3a }, { t: 'ventana', x: 5.6, y: .9, w: 1.6, h: 1.2, c: 0x4a4438 }], { pretil: .85, varillas: 4, color: 0x94908a });
  { const X = L(-85.6), Z = .75; moto(o, X, M.apoyo(...o.aMundo(X, Z), o.y + 1, 1) - o.y, Z, 1.5, 0x7a2024); } return o.fin();
}
const ensanchar = (P, e) => P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], n = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[1] - q[1]) / l, -(r[0] - q[0]) / l]; }, u = n(a, p), v = n(p, b), k = 1 + u[0] * v[0] + u[1] * v[1]; return [p[0] + (u[0] + v[0]) / k * e, p[1] + (u[1] + v[1]) / k * e]; });
/** Casa-tienda celeste de la esquina noroeste: fachada larga a la salida y testero a la Calle 22. */
function esquinaCeleste(M, m, Gs) {
  const S = [-89.85, -264.07], g1 = 1.047, o = new Obra2(m, M, S[0], M.altura(...S), S[1], g1), AZ = 0x9cc4dc, VI = 0x8e2433, P = [[0, 0], [13.2, 0], [11, -5.06], [-2.23, -5.06]].reverse(), al = (x, z) => M.altura(...o.aMundo(x, z)) - o.y, hs = P.map(p => al(...p)), y0 = Math.max(...hs) + .12, yb = Math.min(...hs) - .4, area = (() => { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % 4]; a += p[0] * q[1] - q[0] * p[1]; }); return a; })(), E = e => ensanchar(P, area > 0 ? e : -e);
  losa(o, 'estuco', AZ, P, y0, y0 + 2.75); losa(o, 'estuco', VI, E(.03), y0 - .02, y0 + 1.08); losa(o, 'concreto', 0xa39f96, E(1.15), yb, y0 - .02); franjas(E(1.15), .5, (x, z, w, h) => o.piso(x, z, w, h + .02, y0 - .02)); losa(o, 'estuco', VI, E(.42), y0 + 2.75, y0 + 2.87); losa(o, 'estuco', AZ, E(.08), y0 + 2.87, y0 + 3.42); losa(o, 'concreto', 0xb9b6ae, E(.13), y0 + 3.42, y0 + 3.49); franjas(P, .7, (x, z, w, h) => o.choque(x, z, w - .3, h, yb, y0 + 3.4)); 
  const cara = (q, V, largo) => { // lo pegado a cada fachada
    for (const h of [.27, .54, .81]) q.caja('liso', largo / 2, y0 + h, .034, largo, .012, .008, 0x6e1a27);
    for (const v of V) { const x = v.x + v.w / 2, puerta = v.y < .1, c = puerta ? VI : 0x5c2b30; q.caja('madera', x, y0 + v.y - (puerta ? 0 : .06), .04, v.w + .2, v.h + (puerta ? .1 : .14), .06, c); if (puerta) { q.caja('metal', x, y0 + v.y, .06, v.w, v.h, .05, 0x4a4a38); for (let i = 0; i < 2; i++) for (const [a, b] of [[.1, .5], [.7, .5], [1.3, .6]]) q.caja('metal', v.x + (i + .5) * v.w / 2, y0 + a, .09, v.w / 2 - .14, b, .025, 0x3b3b2c); } else { q.caja('vidrio', x, y0 + v.y, .06, v.w, v.h, .05, 0x3c444a); const n = Math.round(v.w / .42); for (let i = 1; i < n; i++) q.caja('metal', v.x + i * v.w / n, y0 + v.y, .09, .035, v.h, .02, 0x2c2a2a); if (v.reja) for (let i = 1; i < 9; i++) q.caja('metal', x, y0 + v.y + i * v.h / 9, .1, v.w, .014, .014, 0xd8d6ce); } }
  };
  cara(o, [{ x: .45, y: .02, w: 1.15, h: 2.1 }, { x: 3.5, y: 1.2, w: 1.5, h: .95 }, { x: 5.9, y: 1.2, w: 1.3, h: .95 }, { x: 11.8, y: .02, w: .95, h: 2.1 }], 13.2);
  const F = o.aMundo(-2.23, -5.06), o2 = new Obra2(m, M, F[0], o.y, F[1], Math.atan2(F[1] - S[1], S[0] - F[0])); cara(o2, [{ x: 1.15, y: 1.15, w: 1.2, h: 1, reja: true }], 5.53);
  const t = cuadro((g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#1d2226'; g.font = `700 ${h * .105}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';[...'INTERNET'].forEach((c, i) => g.fillText(c, w / 2, h * (i + .5) / 8)); }, .2, 1.45, 64, { transparent: true, depthWrite: false }); t.position.set(2.05, y0 + 1.85, .02); const G1 = o.fin(); G1.add(t); Gs.push(G1, o2.fin());
}
function lomaArena(o, x, y, z, r, h, s) { const g = superficie(22, 6, (u, v) => { const a = u * 6.2832, q = (1 - v) * r * (1 + (azar(Math.round(u * 22) % 22, 1, s) - .5) * .3); return [Math.cos(a) * q, -.12 + (h + .12) * (1 - (1 - v) ** 1.35) + (v > 0 && v < 1 ? (azar(Math.round(u * 22) % 22, Math.round(v * 6), s) - .5) * .06 : 0), Math.sin(a) * q]; }); o.pieza(g, 'liso', 0xa39a8c, o.m(x, y, z)); o.choque(x, z, r * 1.1, r * 1.1, y - .3, y + h * .8); }
/** Tapia encalada con teja vieja, al occidente de la esquina, y casa de bloque sin pañetar al norte. */
function vecinasNorte(M, m, Gs = []) {
  const obra = (x, f) => { const [a, b] = en22(x, f); return new Obra2(m, M, a, M.altura(a, b), b, A22); };
  // teja vieja a cuatro aguas; r, cuánto entra la cumbrera en cada testero
  const tejado = (o, b, a, zf, zt, h0, h1, r) => { const zc = (zf + zt) / 2, A = [b, h0, zf], B = [a, h0, zf], C = [a, h0, zt], D = [b, h0, zt], E = [a - r, h1, zc], F = [b + r, h1, zc], P = [A, B, E, A, E, F, C, D, F, C, F, E, B, C, E, D, A, F]; o.pieza(malla(P.flat()), 'teja', 0x7a5a48); o.pieza(malla(P.map(([x, y, z]) => [x, y - .07, z]).reverse().flat()), 'madera', 0x5a4636); };
  const o = obra(-111.4, -9), y0 = casa(o, -7.2, 6.8, 2.35, [{ t: 'ventana', x: 1.3, y: .85, w: 1, h: 1.1, c: 0x6a4a34 }, { t: 'ventana', x: 4.6, y: .85, w: 1, h: 1.1, c: 0x6a4a34 }, { t: 'puerta', x: 8.4, y: .02, w: 1.05, h: 1.95, c: 0x6a4a34 }, { t: 'ventana', x: 11.3, y: .85, w: 1.1, h: 1.1, c: 0xd9d7cf }], { mat: 'estuco', color: 0xdad8d0, prof: 7, anden: .8, teja: 1 });
  tejado(o, -7.8, 7.4, .6, -7.6, y0 + 2.28, y0 + 3.9, 3.2);
  const c = obra(-98.25, -11), yc = casa(c, -1.65, 1.65, 2.2, [], { mat: 'estuco', color: 0xe2e0d9, prof: 3.6, anden: 0, teja: 1 }); tejado(c, -2, 2, .4, -4, yc + 2.14, yc + 2.95, 1.2);
  for (let i = 0; i < 3; i++) { const X = 7.6 + i * 1.6, [a, b] = o.aMundo(X, -1.6); o.caja('visto', X, M.altura(a, b) - o.y - .35, -1.6, 1.62, 2.1 + azar(i, 8) * .12, .25, i % 2 ? 0x8c7f6e : 0x83776a, { choca: true }); } // tapia del solar
  for (const [a, b, r, h, k] of [[-101.4, -260.7, 1.7, 1.05, 4], [-98.9, -259.5, 1.45, .8, 9]]) { const [X, Z] = [a, b], g = new Obra2(m, M, X, M.altura(X, Z), Z, 0); lomaArena(g, 0, 0, 0, r, h, k); Gs.push(g.fin()); }
  const n = new Obra2(m, M, -82.85, M.altura(-82.85, -276.4), -276.4, 1.12); casa(n, .1, 9.9, 2.6, [{ t: 'puerta', x: .8, y: .02, w: .95, h: 2.05, c: 0x5a5048 }, { t: 'ventana', x: 3.2, y: .95, w: 1.7, h: 1.05, c: 0x3c3a38 }, { t: 'ventana', x: 6.8, y: .95, w: 1.7, h: 1.05, c: 0x3c3a38 }], { mat: 'visto', color: 0xa8a49b, prof: 5, pretil: .4, anden: .9, varillas: 3 });
  // calle hacia el oriente: casa gris con antepecho de ladrillo, muro de bloque y casa de dos pisos sin pañetar
  const l = obra(-63, -7.6), yl = casa(l, -4.5, 4.5, 2.6, [{ t: 'ventana', x: 1, y: .85, w: 1.5, h: 1.3, c: 0x5b6f82 }, { t: 'puerta', x: 3.4, y: .02, w: .95, h: 2.1, c: 0x4a4540 }, { t: 'cortina', x: 5.6, y: .02, w: 2.2, h: 2.2, c: 0x77746c }], { prof: 8, pretil: 0, anden: 1, color: 0xa29e95 });
  for (const [x, z, w, d] of [[0, .3, 9.1, .16], [-4.47, -3.8, .16, 8.04], [4.47, -3.8, .16, 8.04], [0, -7.9, 8.78, .16]]) l.caja('visto', x, yl + 2.77, z, w, 1, d, 0xa5674a); l.caja('concreto', 0, yl + 2.55, .19, 9.1, .2, .38, 0x9a968e);
  for (let i = 0; i < 4; i++) { const X = 5.42 + i * 1.8, [a, b] = l.aMundo(X, -.2); l.caja('visto', X, M.altura(a, b) - l.y - .35, -.2, 1.82, 2.6, .18, i % 2 ? 0xaaa69c : 0xa39f95, { choca: true }); }
  const d = obra(-46.2, -7.6), W = 10.3, yd = casa(d, -W / 2, W / 2, 2.6, [{ t: 'porton', x: 4.4, y: .02, w: 2.4, h: 2.3, n: 3, c: 0x8a4a3a }, { t: 'puerta', x: 7.7, y: .02, w: .95, h: 2.1, c: 0x7a4436 }], { prof: 9, pretil: 0, anden: 1.1, color: 0xaaa69c }), V2 = [[1, .9, 1.4, 1.15], [4.5, .9, 1.7, 1.2], [7.5, .9, 1.7, 1.2]];
  d.muro('concreto', 0, yd + 2.76, .65, W, 2.6, .3, 0xa8a49a, V2.map(([a, b, w, h]) => ({ x: a + w / 2 - W / 2, y: b, w, h, arco: false }))); d.caja('concreto', 0, yd + 2.76, -4.25, W, 2.6, 9.5, 0xa29e95); d.caja('concreto', 0, yd + 5.36, -4.1, W + .06, .18, 9.9, 0x8f8b83); d.choque(0, -4.1, W, 9.8, yd + 2.7, yd + 5.6);
  for (const [a, b, w, h] of V2) { d.caja('cristal', a + w / 2 - W / 2, yd + 2.76 + b, .56, w, h, .04, 0x46525a); for (const q of [.03, w / 2, w - .03]) d.caja('metal', a + q - W / 2, yd + 2.76 + b, .61, .06, h, .05, 0x7a4436); }
  return [...Gs, o.fin(), c.fin(), n.fin(), l.fin(), d.fin()];
}
/** Lote de pasto del noreste: muro bajo, matorral y la hilera de eucaliptos de la salida. */
function lote(M, m) {
  const o = new Obra2(m, M, -70, M.altura(-70, -268), -268, 0), al = (x, z) => M.altura(x, z) - o.y, tramo = (A, B) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(l / 1.6), ry = -Math.atan2(B[1] - A[1], B[0] - A[0]); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t; o.caja('visto', x + 70, al(x, z) - .35, z + 268, l / n + .02, 1.3 + azar(i, 3) * .1, .22, i % 3 ? 0xbcae98 : 0xafa28e, { ry, choca: true }); } };
  tramo([-73.1, -261.6], [-67.4, -258.4]); tramo([-73.1, -261.6], [-70.4, -271.4]);
  const mata = (x, z, r, h, s, n = 130) => { follaje(o, [0, 1, 2].map(i => [x + 70 + Math.cos(i * 2.1 + s) * r * .5, al(x, z) + h * (.4 + .1 * (i % 2)), z + 268 + Math.sin(i * 2.1 + s) * r * .5, r * .75, h * .55]), n, .2, [0x4d6a34, 0x5b7a3c, 0x3f5a2e, 0x6d8246], s); o.choque(x + 70, z + 268, r, r, al(x, z) - .3, al(x, z) + h * .7); };
  mata(-69.2, -257.9, 1.1, 1.5, 3); mata(-68.8, -260.6, 1.4, 2.1, 5, 160); mata(-68.4, -273.5, 1.1, 1.4, 7); mata(-66.8, -278, 1.4, 1.8, 11, 160); mata(-65.7, -282.6, 1.2, 1.5, 13); mata(-70.6, -264.5, .8, .9, 17, 90); mata(-68.2, -262.3, .9, 1, 19, 90);
  const eucalipto = (x, z, h, s) => { const X = x + 70, Z = z + 268, y = al(x, z), ax = (azar(s, 1) - .5) * 1.2, C = []; barra(o, 'madera', 0x8a7a66, [X, y - .4, Z], [X + ax, y + h * .9, Z], .15, 7); for (let i = 0; i < 7; i++) { const t = i / 6, a = i * 2.4 + s, q = (1 - t * .75) * h * .085; C.push([X + ax * (.35 + t * .6) + Math.cos(a) * q, y + h * (.36 + t * .57), Z + Math.sin(a) * q, h * (.1 - t * .04), h * .1]); } follaje(o, C, 240, .5, [0x4d6844, 0x5c7850, 0x415c3b, 0x71875c], s); o.choque(X, Z, .5, .5, y - 1, y + 6); };
  [[21, 11.5, 12, 3], [25, 9.4, 14, 5], [28.6, 12.6, 11, 8], [31.5, 9.2, 15, 12], [35, 11.6, 13, 14], [38.4, 9.3, 14.5, 21], [42, 12, 12, 23], [24, 16.5, 12.5, 27], [33, 16, 13.5, 31]].forEach(([a, b, h, s]) => eucalipto(...enSalida(a, b), h, s));
  [[-121, -276, 12, 41], [-114, -278, 13.5, 43], [-107, -280, 12, 47], [-101, -285, 14, 51], [-95.5, -289, 13, 53], [-90.5, -294, 14.5, 59]].forEach(a => eucalipto(...a)); return o.fin(); // arboleda de atrás de la casa celeste
}
/** Recebo del cruce, que en 2014 estaba sin pavimentar: llena lo que las cintas de las calles dejan libre. */
function recebo(M, m) {
  const P0 = [[-94, -251.3], [-90.6, -259.8], [-88.9, -262.1], [-82.4, -273.4], [-77.2, -284.6], [-73.4, -286], [-68, -286.4], [-71.3, -274.6], [-74.3, -263.4], [-73.6, -260.6], [-67.2, -257.2], [-62, -252.2], [-62, -248.2]], P = P0.flatMap((a, i) => { const b = P0[(i + 1) % P0.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.3)); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n + (k ? (azar(i, k, 5) - .5) * .7 : 0), a[1] + (b[1] - a[1]) * k / n + (k ? (azar(i, k, 6) - .5) * .7 : 0)]); }), o = new Obra2(m, M, CX, M.altura(CX, CZ), CZ, 0), corta = (Q, e, k, s) => { const R = []; Q.forEach((a, i) => { const b = Q[(i + 1) % Q.length], u = (a[e] - k) * s, v = (b[e] - k) * s; if (u >= 0) R.push(a); if (u * v < 0) { const t = u / (u - v); R.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return R; }, L = 3, T3 = [];
  for (let x = -96; x < -60; x += L) for (let z = -288; z < -246; z += L) { let Q = corta(corta(corta(corta(P, 0, x, 1), 0, x + L, -1), 1, z, 1), 1, z + L, -1); Q = Q.filter((p, i) => Math.hypot(p[0] - Q[(i + 1) % Q.length][0], p[1] - Q[(i + 1) % Q.length][1]) > 1e-4); if (Q.length < 3) continue; const V = Q.map(p => new T.Vector2(...p)); for (const t of T.ShapeUtils.triangulateShape(V, [])) { const [a, b, c] = t.map(i => Q[i]), cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(cr) < 1e-5) continue; for (const p of cr < 0 ? [a, b, c] : [a, c, b]) T3.push(p); } }
  const g = malla(T3.flatMap(([x, z]) => [x - CX, M.altura(x, z) - o.y + .1, z - CZ]), T3.flatMap(([x, z]) => [x / 5, z / 5])); o.pieza(g, 'recebo', 0xffffff); const q = o.fin(false); q.children[0].renderOrder = 2; return q;
}
function redElectrica(M, m) {
  const o = new Obra2(m, M, CX, M.altura(CX, CZ), CZ, 0), P = (x, z, ry, alto) => { const y = M.altura(x, z) - o.y; return posteLuz(o, x - CX, y, z - CZ, ry, alto); }, luz = (x, z, h, dx, dz) => { const y = M.altura(x, z) - o.y; barra(o, 'metal', 0x6a6a68, [x - CX, y + h, z - CZ], [x - CX + dx, y + h + .25, z - CZ + dz], .025); o.caja('metal', x - CX + dx * 1.15, y + h + .2, z - CZ + dz * 1.15, .22, .12, .42, 0x77797a, { ry: Math.atan2(dx, dz) }); o.caja('foco', x - CX + dx * 1.15, y + h + .17, z - CZ + dz * 1.15, .15, .035, .3, 0xfff2d8, { ry: Math.atan2(dx, dz) }); };
  const NO = [-87.3, -262.7], SO = en22(-90, 4.45), NE = enSalida(17, 5), LE = enSalida(55, -4.7), a = P(...NO, .3, 9.6), b = P(...SO, .15, 9), c = P(...NE, -1.2, 9), d = P(...LE, -1.3, 9), y = M.altura(...NO) - o.y;
  o.cil('liso', NO[0] - CX, y - .1, NO[1] - CZ, .184, .163, 2.6, 0x8fb6cc, 10); for (const h of [8.1, 7.45]) for (const k of [-.09, .09]) o.caja('madera', NO[0] - CX, y + h, NO[1] - CZ + k, 1.9, .1, .08, 0x5a4c3e, { ry: h > 8 ? .3 : -.5 }); for (const [h, g] of [[8.2, .3], [7.55, -.5]]) for (const k of [-.8, -.45, .45, .8]) o.cil('liso', NO[0] - CX + k * Math.cos(g), y + h, NO[1] - CZ - k * Math.sin(g), .035, .03, .13, 0x3b2a24, 6);
  luz(...NO, 6.6, 1.1, .7); luz(...SO, 7.6, .4, -1.2); const baja = (Q, h) => Q.map(p => [p[0], p[1] - h, p[2]]);
  cables(o, a, b, .45); cables(o, a, c, .5); cables(o, c, d, .9); const E = en22(-52, 4.45), e = P(...E, .15, 9); cables(o, b, e, 1); cables(o, baja(a, 1.1).slice(0, 2), baja(e, .6).slice(0, 2), 1.1); return o.fin();
}

// ---------- montaje ----------
export function* piedra(M, mats, y, X, extra) {
  const M1 = mamposteria(); yield;
  const pr = propios(mats), m = { ...pr, mamposteria: M1, enchape: enchape(), busto: new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: .04, side: T.DoubleSide }), fierro: new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: .25 }), recebo: new T.MeshStandardMaterial({ map: mats.tx.estuco, color: 0x9b978d, vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }) };
  const i = M.reservas.indexOf(LOTE); if (i >= 0) M.reservas.splice(i, 1); // las casas ya se repartieron: ahora el lote puede criar pasto
  const o = new Obra2(m, M, CX, M.altura(CX, CZ) + .13, CZ, 0), Gr = [];
  // tres gradas por cara; la del medio, blanqueada
  [[1.72, .8, -.7, .235, CEMENTO], [1.47, .7, .1, .47, 0xb8b4aa], [1.23, .62, .3, .7, CEMENTO]].forEach(([r, c, y0, y1, k]) => { const P = tri(r, c); losa(o, 'concreto', k, P, y0, y1); franjas(P, .22, (x, z, w, h) => o.piso(x, z, w, h + .02, y1)); });
  ESQ.forEach(([x, z], k) => pilar(o, x * 2.6, z * 2.6, -Math.atan2(z, x) + (k - 1) * .06, 11 + k * 7));
  const A = tri(1.03, .62), B = tri(.76, .5); tronco(o, 'mamposteria', 0xf2eee8, A, B, .66, 2.45, (i, u, v, w) => [(u * w + i * .83) / LADO_P, (.7 + v * 1.76 + i * .31) / LADO_P]); losa(o, 'concreto', 0x7f7b74, tri(.785, .51), 2.45, 2.51); placa(o, A, B, .66, 2.45, Gr);
  const F0 = tri(.64, .45), F1 = tri(.38, .28); tronco(o, 'enchape', 0xffffff, F0, F1, 2.51, 4.45, (i, u, v) => { const c = i >> 1, p = c * (PM + PC); return [(i % 2 ? p + 1 + u * (PM - 2) : p + PM + 1 + u * (PC - 2)) / AP, v]; }, 10); tronco(o, 'concreto', 0xa3a7a8, F1, tri(.365, .27), 4.45, 4.88, (i, u, v, w) => [u * w / 3, v / 3], 1); losa(o, 'concreto', 0x9da0a0, tri(.375, .275), 4.87, 4.9);
  franjas(A, .28, (x, z, w, h) => o.choque(x, z, w, h, .3, 6.2)); busto(o, 0, 4.9, 0, Math.PI / 2); sable(o, 4.9); const mon = o.fin(); Gr.forEach(c => mon.add(c));
  const N = [Math.cos(-Math.PI / 6), Math.sin(-Math.PI / 6)]; X.placa = [CX + N[0] * 2.25, CZ + N[1] * 2.25, Math.atan2(-N[0], N[1])];
  yield; const Gs = [mon, recebo(M, m), frenteSur(M, m)]; yield; Gs.push(...vecinasNorte(M, m)); yield; Gs.push(lote(M, m), redElectrica(M, m)); esquinaCeleste(M, m, Gs); return Gs;
}
