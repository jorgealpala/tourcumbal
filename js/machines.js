// Piedra de los Machines, en la vereda Tasmag: una peña de andesita en lo alto de una antigua cantera, unos 17 m sobre la vía.
// Posición triangulada con Street View; la cara grabada es la de arriba y se mira desde el noroccidente, con el valle al fondo.
// Coordenadas locales: e (x) crece al oriente y s (z) al sur, desde la roca del grabado.
import * as T from 'three';
import { Obra } from './obra.js';
import { azar, paso, ruido, rect } from './util.js';
import { porId as S } from './lugares.js';

const VIA = [[-116.6, 24.8], [-91.8, 24.5], [-36.2, 41], [-19.7, 39.7], [31.8, 24.7], [56.4, 9.9], [130.5, -38.5]]; // eje de OpenStreetMap
const MIRA = 2, C = [.25, -.9], F = [Math.sin(MIRA), -Math.cos(MIRA)], OJO = [C[0] - F[0] * 1.95, C[1] - F[1] * 1.95]; // rumbo de la vista, centro de la roca y puesto de quien mira
const CIMA = 17.4, PASTO = 0x6f9a3a, OCRE = 0xa87c4c, ROCA = [0x8e8984, 0x7f7c78, 0x86827c], CHOZA = [14, 9], CASA = [60, -9];
const SENDERO = [[10, 24], [5, 21], [-3, 18.5], [-10, 14], [-13.5, 8], [-14.5, 1], [-13.5, -5.5], [-9.5, -8.6], [-5, -6.6], OJO];
/** Punto de la vía en e, corrido `lado` metros hacia el norte; devuelve también el giro que la sigue. */
function junto(e, lado = 0) { let i = 0; while (i < VIA.length - 2 && VIA[i + 1][0] < e) i++; const [a, b] = VIA[i], [c, d] = VIA[i + 1], l = Math.hypot(c - a, d - b), t = (e - a) / (c - a), ux = (c - a) / l, uz = (d - b) / l; return [e + uz * lado, b + (d - b) * t - ux * lado, -Math.atan2(uz, ux)]; }

export function prepararMachines(M, y) {
  const { x, z } = S.machines, h = (e, s) => M.altura(x + e, z + s), ex = (e, s, w, d, borde, alt, giro = 0, perfil = null) => M.explanada(x + e, z + s, w, d, giro, borde, alt, perfil), no = (e, s, w, d, g = 0) => M.reservar(x + e, z + s, w, d, g);
  const v0 = h(0, 34), cima = y.machines = v0 + CIMA; y.machinesVia = v0;
  for (let i = 1; i < 6; i++) { // la banca de la vía, pareja de lado a lado y con su pendiente natural
    const [a, b] = VIA[i], [c, d] = VIA[i + 1], l = Math.hypot(c - a, d - b), n = Math.ceil(l / 4), t = Array.from({ length: n + 1 }, (_, k) => h(a + (c - a) * k / n, b + (d - b) * k / n)); ex((a + c) / 2, (b + d) / 2, l, 10.6, 4.5, 0, -Math.atan2(d - b, c - a), u => { const q = Math.min(n - .001, Math.max(0, (u / l + .5) * n)), k = q | 0; return t[k] + (t[k + 1] - t[k]) * (q - k); });
  }
  ex(-3, -9, 16, 9, 13, cima - 1.6); // lomo que sube por detrás
  ex(-38, -3, 28, 17, 5.5, v0 + 8.4); ex(-40, 15, 11, 12, 7, h(-40, 26) + .6); // cantera occidental y su entrada
  ex(60, -28, 32, 8, 11, v0 + 7.6); ex(CASA[0], CASA[1], 17, 9, 5, h(CASA[0], 1) + .9); // cantera oriental, detrás de la casa
  ex(CHOZA[0], CHOZA[1], 7.6, 7.6, 5, h(...CHOZA) + .1);
  { const [e, s, g] = junto(35.5, 9.8), l = 27, t = u => h(...junto(35.5 + u * Math.cos(g)).slice(0, 2)), T0 = Array.from({ length: 10 }, (_, k) => t((k / 9 - .5) * l)); ex(e, s, l, 8, 3, .15, g, u => { const q = Math.min(8.999, Math.max(0, (u / l + .5) * 9)), k = q | 0; return T0[k] + (T0[k + 1] - T0[k]) * (q - k); }); no(e, s, l, 9, g); } // banco de tierra que dejó la obra, a nivel de la vía
  for (const [e0, e1] of [[24, 34], [35, 48]]) { const m = (e0 + e1) / 2, [e, s, g] = junto(m, 18.2), ya = h(...junto(e0).slice(0, 2)), yb = h(...junto(e1).slice(0, 2)), l = (e1 - e0) / Math.cos(g); ex(e, s, l, 2.6, 2.2, (ya + yb) / 2 + 2.3, g, u => (yb - ya) * u / l); } // potrero sobre el corte de tierra
  ex(-3.4, -4.9, 6.4, 5.4, 4.2, cima - .95); // rellano de quien mira, justo detrás de la roca
  no(0, 2, 19, 15); no(-38, -4, 40, 28); no(60, -14, 32, 24); no(CHOZA[0], CHOZA[1], 9, 9); no(8, 16.5, 3, 3); no(25, 4, 16, 12); no(22, 37.5, 9, 8, .3); no(35.5, 32, 8, 8, .5);
  for (const [a, b] of [[-54, -37], [-36, -20], [-19, 9], [14, 31], [33, 56], [57, 73]]) for (const l of [9.5, -9.5]) { const p = junto((a + b) / 2, l); no(p[0], p[1], b - a, .3, p[2]); }
  for (const [a, b] of [[-112, -93], [-91, -72], [-71, -55], [74, 92]]) for (const l of [9.5, -9.5]) { const p = junto((a + b) / 2, l); no(p[0], p[1], b - a, .3, p[2]); } // franjas finas: sin casas inventadas junto a la vía, pero con pasto
}

// ---------- materiales propios ----------
const tela = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (o.rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
function materiales(mats) {
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, ...o }), encima = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 };
  const via = mats.tierra.clone(); via.color.setRGB(1.28, 1.5, 1.85); via.polygonOffsetFactor = -5; via.polygonOffsetUnits = -5;
  const mancha = tela(256, 256, (g, n) => { const I = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x / n * 2 - 1, y / n * 2 - 1), r = ruido(x / 26 + 3, y / 26), q = ruido(x / 6, y / 6 + 40), v = 190 + (ruido(x / 3, y / 3) - .5) * 70 + (r - .5) * 60; I.data.set([v, v, v, 255 * (1 - paso(.5, .95, d + (r - .5) * .5 + (q - .5) * .2)) * (1 - paso(.85, 1, d))], (y * n + x) * 4); } g.putImageData(I, 0, 0); });
  const paja = tela(256, 256, (g, w, h) => { g.fillStyle = '#b8b2a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 90 + azar(i, 1) * 165, x = azar(i, 2) * w, y = azar(i, 3) * h; g.strokeStyle = `rgba(${v},${v * .97},${v * .9},.6)`; g.lineWidth = .8 + azar(i, 4) * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (azar(i, 5) - .5) * 9, y + 24 + azar(i, 6) * 50); g.stroke(); } }, { rep: true });
  const zinc = tela(128, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { const d = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); d.addColorStop(0, '#8c8c8c'); d.addColorStop(.5, '#fff'); d.addColorStop(1, '#8c8c8c'); g.fillStyle = d; g.fillRect(i * 16, 0, 16, h); } }, { rep: true });
  const andesita = tela(512, 512, (g, n) => { // grano y vetas rectas de fractura
    const I = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = 196 + (ruido(x / 60, y / 60) - .5) * 60 + (ruido(x / 17 + 9, y / 17) - .5) * 60 + (ruido(x / 5, y / 5 + 9) - .5) * 55 + (azar(x, y) - .5) * 34; I.data.set([v, v * .985, v * .96, 255], (y * n + x) * 4); } g.putImageData(I, 0, 0);
    for (let i = 0; i < 16; i++) { let x = azar(i, 1) * n, y = azar(i, 2) * n, a = (i % 3 ? .35 : 1.75) + (azar(i, 3) - .5) * .5; g.strokeStyle = `rgba(40,36,34,${.3 + azar(i, 4) * .4})`; g.lineWidth = 1 + azar(i, 5) * 2.2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { a += (azar(i, k, 6) - .5) * .5; x += Math.cos(a) * 24; y += Math.sin(a) * 24; g.lineTo(x, y); } g.stroke(); }
  }); andesita.wrapS = andesita.wrapT = T.MirroredRepeatWrapping;
  // cuadros de colores en diagonal, gastados, sobre la piedra gris
  const piedra = (g, n) => { for (let y = 0; y < n; y += 2) for (let x = 0; x < n; x += 2) { const v = 112 + ruido(x / 9, y / 9) * 38 + ruido(x / 40, y / 40) * 22; g.fillStyle = `rgb(${v},${v * .98},${v * .95})`; g.fillRect(x, y, 2, 2); } }, gasta = (g, n, k) => { for (let i = 0; i < 1500; i++) { const v = 105 + azar(i, 4) * 60; g.fillStyle = `rgba(${v},${v},${v * .95},${k})`; g.fillRect(azar(i, 1) * n, azar(i, 2) * n, 1 + azar(i, 3) * 5, 1 + azar(i, 5) * 4); } };
  const wiphala = tela(512, 512, (g, n) => { piedra(g, n); const K = ['#e04848', '#e8c030', '#ece8dc', '#2f6fc0', '#3f9a78', '#6a5a6a'], c = 52; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) { if ((i === 0 || i === 6) && (j === 0 || j === 6)) continue; g.fillStyle = K[(i + 6 - j + 6) % 6]; const q = k => (azar(i, j, k) - .5) * 5; g.beginPath(); g.moveTo(74 + i * c + q(1), 74 + j * c + q(2)); g.lineTo(74 + i * c + c + q(3), 74 + j * c + q(4)); g.lineTo(74 + i * c + c + q(5), 74 + j * c + c + q(6)); g.lineTo(74 + i * c + q(7), 74 + j * c + c + q(8)); g.fill(); } gasta(g, n, .5); });
  const figuras = tela(256, 256, (g, n) => { piedra(g, n); g.fillStyle = '#e6e2d6'; g.beginPath(); g.ellipse(128, 128, 100, 92, 0, 0, 7); g.fill(); g.strokeStyle = '#cf6f2c'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); for (let t = 0; t < 15; t += .2) g.lineTo(92 + Math.cos(t) * t * 2.3, 110 + Math.sin(t) * t * 2.3); g.stroke(); g.beginPath(); g.arc(170, 88, 10, 0, 7); g.moveTo(170, 100); g.lineTo(170, 146); g.moveTo(148, 118); g.lineTo(192, 118); g.moveTo(152, 178); g.lineTo(170, 146); g.lineTo(188, 178); g.stroke(); gasta(g, n, .35); });
  // rama de hojas recortada; la luz la trata como parte de una copa redonda por ambas caras
  const fronda = std({ alphaTest: .32, side: T.DoubleSide, map: tela(256, 256, (g, n) => { for (let i = 0; i < 150; i++) { const a = azar(i, 1) * 6.283, d = Math.sqrt(azar(i, 2)) * n * .41, v = 120 + azar(i, 3) * 135, l = 11 + azar(i, 4) * 11; g.save(); g.translate(n / 2 + Math.cos(a) * d, n / 2 + Math.sin(a) * d); g.rotate(a + (azar(i, 5) - .5) * 2.2); g.fillStyle = `rgb(${v},${v},${v * .94})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .62, l, 0); g.quadraticCurveTo(0, l * .62, -l, 0); g.fill(); g.restore(); } }) }); fronda.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '')); };
  const orilla = mats.cesped.clone(); Object.assign(orilla, { polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
  return { ...mats, fronda, orilla, viaTierra: via, pena: std({ map: andesita, bumpMap: andesita, bumpScale: 3 }), mancha: std({ map: mancha, roughness: 1, ...encima }), paja: std({ map: paja, side: T.DoubleSide }), zinc: std({ map: zinc, roughness: .6, metalness: .1 }), wiphala: std({ map: wiphala, bumpMap: mats.tx.roca, bumpScale: 1.2 }), figuras: std({ map: figuras }) };
}

// ---------- roca ----------
const col = new T.Color(), c2 = new T.Color(), r3 = (x, y, z) => (ruido(x + z * .71 + 50, y + 50) + ruido(z + y * .63 + 90, x * .8 + 20)) / 2;
/** Normales a medio camino entre la faceta y la superficie lisa: aristas vivas sin verse a triángulos. */
function normales(g, k = .6) {
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, S = new Map(), K = Array.from({ length: p.count }, (_, i) => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`);
  K.forEach((c, i) => { const s = S.get(c) || S.set(c, [0, 0, 0]).get(c); s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i); });
  K.forEach((c, i) => { const s = S.get(c), l = Math.hypot(...s) || 1, a = s[0] / l * k + n.getX(i) * (1 - k), b = s[1] / l * k + n.getY(i) * (1 - k), d = s[2] / l * k + n.getZ(i) * (1 - k), m = Math.hypot(a, b, d) || 1; n.setXYZ(i, a / m, b / m, d / m); }); return g;
}
/** Agrega la geometría ya puesta en su sitio, con uv por cara y color por vértice: chorreones, ocre y líquenes. */
function vestir(o, g, mat, color, s, op = {}) {
  o.pieza(g, mat, color); const q = o.l[mat].at(-1), p = q.attributes.position, n = q.attributes.normal, c = q.attributes.color, u = q.attributes.uv, e = op.escala || 2.6;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ny = n.getY(i), v = r3(x * .9 + s, y * .5, z * .9), w = r3(x * 3 + s, y * 3, z * 3); col.set(color);
    if (!op.limpia) { const chorro = paso(.56, .7, r3(x * 2.4 + s, y * .22, z * 2.4)) * (1 - paso(.3, .8, ny)); col.lerp(c2.set(0x4a4646), chorro * .5); col.lerp(c2.set(0xa8743c), paso(.6, .72, v) * .35); col.lerp(c2.set(0xd8ddc8), paso(.6, .68, w) * .32 * (ny > -.1 ? 1 : .2)); col.lerp(c2.set(0xb8b840), paso(.6, .7, r3(x * 1.7 + s + 30, y * 1.7, z * 1.7)) * .3 * paso(-.1, .5, ny)); }
    col.multiplyScalar((.82 + v * .36) * (op.pie == null ? 1 : .6 + .4 * paso(0, 1.2, y - op.pie))); c.setXYZ(i, col.r, col.g, col.b);
  }
  if (!op.uv) for (let i = 0; i < p.count; i += 3) { let a = 0, b = 0, d = 0; for (let k = i; k < i + 3; k++) { a += Math.abs(n.getX(k)); b += Math.abs(n.getY(k)); d += Math.abs(n.getZ(k)); } for (let k = i; k < i + 3; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k); if (b > a && b > d) u.setXY(k, X / e, Z / e); else if (a > d) u.setXY(k, Z / e, Y / e); else u.setXY(k, X / e, Y / e); } }
}
/** Bloque redondeado y fracturado, de medidas w × h × d. `cara` = [material, medio ancho] pinta la cara que mira al sur. */
function bloque(o, x, y, z, w, h, d, s, op = {}) {
  let g = new T.IcosahedronGeometry(1, op.det || 8); const p = g.attributes.position, mx = o.m(x, y, z, op.ry ?? s * 1.7, op.rx ?? (azar(s, 1) - .5) * .3, op.rz ?? (azar(s, 2) - .5) * .3), an = azar(s, 5) * 3, dg = op.grieta ?? .1;
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 1 / Math.pow(X ** 6 + Y ** 6 + Z ** 6, 1 / 6) ** (op.cubo ?? .92), q = r3(X * 1.4 + s * 3, Y * 1.4, Z * 1.4), f = r3(X * 4 + s, Y * 4, Z * 4), t = r3(X * 11 + s, Y * 11, Z * 11), gr = Math.abs(Math.sin((X * Math.cos(an) + Z * Math.sin(an)) * 2.6 + q * 3 + s)), g2 = Math.abs(Math.sin(Y * 3 + q * 4 + s * 2));
    const r = k * (.8 + q * .3 + f * .12 + t * .04 - dg * (1 - paso(0, .1, gr)) - dg * .7 * (1 - paso(0, .08, g2))); p.setXYZ(i, X * r * w / 2, Y * r * h / 2, Z * r * d / 2);
  }
  g.applyMatrix4(mx); normales(g, op.liso ?? .55); const color = op.color ?? ROCA[s % 3];
  if (op.cara) { // reparte los triángulos: los del frente van con la pintura
    const n = g.attributes.normal, u = g.attributes.uv, [mat, a] = op.cara, A = [[], []]; for (let i = 0; i < p.count; i += 3) { let f = 0; for (let k = i; k < i + 3; k++) f += n.getZ(k); A[f > .9 ? 1 : 0].push(i); }
    for (const t of [0, 1]) { const h2 = new T.BufferGeometry(); for (const [nom, l] of [['position', 3], ['normal', 3], ['uv', 2]]) { const f = g.attributes[nom].array, b = new Float32Array(A[t].length * 3 * l); A[t].forEach((i, j) => b.set(f.subarray(i * l, (i + 3) * l), j * 3 * l)); h2.setAttribute(nom, new T.BufferAttribute(b, l)); } if (t) { const q = h2.attributes.position, v = h2.attributes.uv; for (let i = 0; i < q.count; i++) v.setXY(i, (q.getX(i) - x) / a / 2 + .5, (q.getY(i) - y) / a / 2 + .5); } vestir(o, h2, t ? mat : 'pena', t ? 0xffffff : color, s, t ? { limpia: true, uv: true } : op); }
  } else vestir(o, g, 'pena', color, s, op);
  if (op.choca !== false) o.choque(x, z, w * .78, d * .78, y - h / 2 - 1, y + h * .42, op.ry ?? s * 1.7);
}
/** Superficie grabada: cuenco inclinado hacia quien mira, con el borde lejano más alto. x a la derecha, v hacia el borde lejano. */
const cuenco = (x, v) => .31 * v + .13 * x * x + .1 * v * v + (ruido(x * 1.7 + 9, v * 1.7 + 4) - .5) * .16 + (ruido(x * 6 + 3, v * 6 + 8) - .5) * .035 - .42;
function rocaGrabada(o, y0) { // o: marco con +X a la derecha del que mira y +Z hacia él; y0 = altura media de la cara
  const N = 132, A = 1.78, B = 1.4, borde = t => { const c = Math.cos(t), s = Math.sin(t), r = 1 / Math.pow(Math.abs(c / A) ** 3.4 + Math.abs(s / B) ** 3.4, 1 / 3.4); return r * (.96 + (ruido(c * 2.4 + 7, s * 2.4 + 7) - .5) * .16 + (ruido(c * 8 + 7, s * 8 + 7) - .5) * .05); };
  const anillo = (f, y, sale = 0) => Array.from({ length: N + 1 }, (_, i) => { const t = i % N / N * Math.PI * 2, r = borde(t), c = Math.cos(t), s = Math.sin(t), R = r * f + sale * (1 + (r3(c * 3, (y ?? 0) * 1.1, s * 3) - .5) * 1.4); return [c * R, y == null ? y0 + cuenco(c * r * f, s * r * f) : y, -s * R]; });
  const malla = L => { const P = []; for (let j = 0; j + 1 < L.length; j++) for (let i = 0; i < N; i++) { const a = L[j][i], b = L[j][i + 1], c = L[j + 1][i], d = L[j + 1][i + 1]; P.push(...a, ...c, ...b, ...b, ...c, ...d); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g; };
  const arriba = Array.from({ length: 18 }, (_, j) => anillo(j / 17)), g = normales(malla(arriba), 1), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 3.6 + .5, -p.getZ(i) / 2.92 + .5); // la lámina de 3 m cubre el centro
  { const k = 3.6 / 3; /* el sol queda 22 cm más allá del centro: así no lo tapa el diálogo */ for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - .5) * k + .5, (u.getY(i) - .5) * k + .41); } o.pieza(g, 'petroglifo', 0xffffff);
  const canto = arriba.at(-1), lados = [canto]; for (let j = 1; j < 22; j++) { const f = j / 21, q = anillo(1, 0, .16 * Math.sin(Math.min(1, f * 5) * Math.PI / 2) + f * .22 - .05 * (Math.abs(f - .42) < .03 ? 1 : 0)); lados.push(canto.map(([x, y, z], i) => { const h = y - .03 - (y - y0 + 3) * f; const s = (r3(q[i][0] * 1.3, h * 1.5, q[i][2] * 1.3) - .5) * .5 * Math.min(1, f * 6), l = Math.hypot(q[i][0], q[i][2]); return [q[i][0] * (1 + s / l), h - (j === 1 ? .0 : 0), q[i][2] * (1 + s / l)]; })); }
  vestir(o, normales(malla(lados), .75), 'pena', 0x928c86, 3); o.choque(0, 0, A * 1.9, B * 1.95, y0 - 3, y0 + 1.6);
}
/** Frente de cantera: pared que sigue la línea P, del piso a lo alto, con caras cortadas, suelo ocre y pasto en la corona. */
function frente(o, P, tras, s, tumba = .26) { // tras: a cuántos metros por detrás el terreno ya llegó arriba
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T0 = L.at(-1), nx = Math.round(T0 / .62), ny = 15, G = [], suelo = (e, z) => o.M.altura(...o.aMundo(e, z)) - o.y;
  for (let i = 0; i <= nx; i++) {
    const d = i / nx * T0; let k = 0; while (k < L.length - 2 && L[k + 1] < d) k++; const t = (d - L[k]) / (L[k + 1] - L[k]), a = P[k], b = P[k + 1], e = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, l = L[k + 1] - L[k], mx = (b[1] - a[1]) / l, mz = -(b[0] - a[0]) / l, f = Math.min(1, d / 7, (T0 - d) / 7), y0 = suelo(e - mx, z - mz) - .5, H = Math.max(.7, Math.max(suelo(e + mx * tras, z + mz * tras), suelo(e + mx * tras * 1.25, z + mz * tras * 1.25) - .4) - y0 + .3 + (ruido(d / 4 + s, 3) - .5) * 1.4 * f) * (.12 + .88 * paso(0, .7, f)); G.push([]); o.choque(e + mx * (tras / 2 - .3), z + mz * (tras / 2 - .3), .8, tras, y0, y0 + H, -Math.atan2(b[1] - a[1], b[0] - a[0]));
    for (let j = 0; j <= ny; j++) { const v = j / ny, h = H * v, esc = Math.floor(ruido(d / 3.4 + s, v * 3) * 5) / 5, q = tumba * h + (esc - .5) * 1.5 + (ruido(d * 1.3 + s, h * 1.3) - .5) * .8 + (ruido(d * 3.6, h * 3.6 + s) - .5) * .25; G[i].push([e + mx * q, y0 + h, z + mz * q, v]); }
    const u = G[i][ny]; for (const r of [1.1, 2.3]) { const E = u[0] + mx * r, Z = u[2] + mz * r; G[i].push([E, r > 2 ? suelo(E, Z) - .5 : Math.max(u[1] - .1, suelo(E, Z) + .1), Z, 1 + r]); } // corona que se mete en el terreno
  }
  const R = [], C1 = []; for (let i = 0; i < nx; i++) for (let j = 0; j < ny + 2; j++) { const a = G[i][j], b = G[i + 1][j], c = G[i][j + 1], d = G[i + 1][j + 1], X = (azar(i, j, s) > .5) ? [a, b, c, b, d, c] : [a, b, d, a, d, c]; (j >= ny ? C1 : R).push(...X.flatMap(p => p.slice(0, 3))); }
  const geo = P => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return normales(g, .35); };
  const g = geo(R); vestir(o, g, 'pena', 0x85796c, s, { limpia: true, escala: 3.4 }); const q = o.l.pena.at(-1), p = q.attributes.position, c = q.attributes.color, n = q.attributes.normal;
  for (let i = 0; i < p.count; i += 3) { const k = Math.floor(i / 6), v = (k % ny) / ny, x = p.getX(i), y = p.getY(i), z = p.getZ(i), m = r3(x * .35 + s, y * .5, z * .35), w = .8 + ruido(x * 1.9, y * 1.9 + z) * .4; col.set(0x85796c).lerp(c2.set(0xb5a894), paso(.5, .62, m)).lerp(c2.set(0x5d554d), paso(.55, .7, r3(x * .9, y * .25 + s, z * .9)) * .7).lerp(c2.set(OCRE), paso(.8, .95, v + (m - .5) * .3) * .7); col.multiplyScalar(w * (n.getY(i) > .7 ? 1.12 : 1)); for (let t = i; t < i + 3; t++) c.setXYZ(t, col.r, col.g, col.b); }
  o.pieza(geo(C1), 'cesped', 0x5f7038);
}
/** Mancha de tierra acostada sobre el terreno. */
function mancha(o, x, z, rx, rz, giro, color, alza = .07) { const n = Math.max(4, Math.ceil(Math.max(rx, rz) * 2 / 1.5)), g = new T.PlaneGeometry(rx * 2, rz * 2, n, n).rotateX(-Math.PI / 2).rotateY(giro), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i) + x, Z = p.getZ(i) + z; p.setXYZ(i, X, o.M.altura(...o.aMundo(X, Z)) - o.y + alza, Z); } g.computeVertexNormals(); o.pieza(g, 'mancha', color); }

// ---------- vegetación propia ----------
/** Masa de follaje: n ramas de medio tamaño tam repartidas sobre una copa de r × h, con un corazón oscuro. */
function mata(o, x, y, z, r, h, n, s, tonos = [0x3e4f2c, 0x4a5e34, 0x33432a, 0x5a6e3a], tam = .5, nudo = .6) {
  const P = tonos.map(() => [[], [], []]), a = new T.Vector3(), b = new T.Vector3(), v = new T.Vector3(), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < n; i++) {
    const t = azar(i, s, 1) * 6.283, k = azar(i, s, 2) * 1.75 - .75, q = Math.sqrt(1 - Math.min(1, k * k)), m = .58 + azar(i, s, 3) * .36 + Math.sin(t * 3 + s) * .1; v.set(Math.cos(t) * q, k, Math.sin(t) * q); a.set(azar(i, s, 4) - .5, azar(i, s, 5) - .5, azar(i, s, 6) - .5).normalize(); b.crossVectors(a, v).normalize(); a.crossVectors(b, v).addScaledVector(v, azar(i, s, 7) - .5).normalize();
    const e = tam * (.7 + azar(i, s, 8) * .6), c = [x + v.x * r * m, y + v.y * h * m, z + v.z * r * m], [p, l, u] = P[Math.floor(azar(i, s, 9) * tonos.length)], K = Q.map(([f, g]) => [c[0] + (a.x * f + b.x * g) * e, c[1] + (a.y * f + b.y * g) * e, c[2] + (a.z * f + b.z * g) * e]); v.y += .45; v.normalize(); for (const j of [0, 1, 2, 0, 2, 3]) { p.push(...K[j]); l.push(v.x, v.y, v.z); u.push(Q[j][0] / 2 + .5, Q[j][1] / 2 + .5); }
  }
  P.forEach(([p, l, u], i) => { if (!p.length) return; const g = new T.BufferGeometry(); for (const [k, d, w] of [['position', p, 3], ['normal', l, 3], ['uv', u, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(d, w)); o.pieza(g, 'fronda', tonos[i]); });
  o.esfera('hoja', x, y, z, 1, 0x24331a, { seg: 7, seg2: 5, esc: [r * nudo, h * nudo, r * nudo] });
}
/** Acacia o aliso: tronco y nueve copas de hoja menuda, desde media altura. */
function acacia(o, x, y, z, alto, s) {
  o.cil('madera', x, y - .4, z, .2, .1, alto * .62, 0x7a6a56, 7, { choca: true }); const ton = s % 3 ? [0x35502a, 0x44602f, 0x2e4626, 0x557238] : [0x4a6a30, 0x5a7c38, 0x3e5a2a, 0x688a40];
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + s, k = i / 8, q = alto * (.24 - k * .2) * (.7 + azar(i, s) * .6), r = alto * (.14 + azar(s, i) * .06); mata(o, x + Math.cos(a) * q, y + alto * (.34 + k * .54), z + Math.sin(a) * q, r, r * .85, 34, s * 10 + i, ton, alto * .075, .46); }
}
/** Eucalipto: fuste claro y alto, con penachos ralos que cuelgan. */
function eucalipto(o, x, y, z, alto, s) {
  o.cil('madera', x, y - .4, z, .3, .09, alto * .92, 0xb0a490, 8, { choca: true });
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + s, k = i / 8, q = alto * (.13 - k * .1) * (.7 + azar(i, s) * .7), r = alto * (.075 + azar(s, i) * .035); mata(o, x + Math.cos(a) * q, y + alto * (.42 + k * .53), z + Math.sin(a) * q, r, r * 1.35, 30, s * 10 + i + 500, [0x5c6f48, 0x6f8254, 0x4e6042, 0x7f9062], alto * .046, .3); }
}
/** Poste de concreto con luminaria y, entre postes, cables con su comba. */
function tendido(o, L) {
  const p = L.map(([e, l]) => { const [x, z, g] = junto(e, l), y = o.M.altura(...o.aMundo(x, z)) - o.y; o.cil('estuco', x, y - .3, z, .17, .1, 9.3, 0xa9a69e, 8, { choca: true }); o.caja('metal', x, y + 8.5, z, .1, .1, 1.5, 0x6d6f70, { ry: g }); o.caja('metal', x + Math.sin(g) * .9, y + 7.7, z + Math.cos(g) * .9, .07, .07, 1.7, 0x8a8c8d, { ry: g }); o.caja('metal', x + Math.sin(g) * 1.85, y + 7.68, z + Math.cos(g) * 1.85, .22, .12, .5, 0xc8cacb, { ry: g }); return [x, y, z, g]; });
  for (let i = 0; i + 1 < p.length; i++) for (const [d, h] of [[-.65, 8.68], [0, 8.68], [.65, 8.68], [0, 7.2]]) { const A = p[i], B = p[i + 1], n = 8, K = Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return new T.Vector3(A[0] + (B[0] - A[0]) * t + Math.sin(A[3]) * d, A[1] + (B[1] - A[1]) * t + h - 4 * .7 * t * (1 - t), A[2] + (B[2] - A[2]) * t + Math.cos(A[3]) * d); }); o.pieza(new T.TubeGeometry(new T.CatmullRomCurve3(K), 12, .014, 3), 'metal', 0x26282a); }
}
/** Casa baja de una planta; el frente mira a +z local. */
function casita(o, x, z, w, d, ry, muro, techo, tapa = 'zinc', base = .15) {
  const y = Math.max(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const c = Math.cos(ry), s = Math.sin(ry); return o.M.altura(...o.aMundo(x + a * w / 2 * c + b * d / 2 * s, z - a * w / 2 * s + b * d / 2 * c)) - o.y; })) + base, en = (a, b) => [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)], c = (m, a, h, b, W, H, D, k) => { const [X, Z] = en(a, b); o.caja(m, X, y + h, Z, W, H, D, k, { ry }); };
  c('piedra', 0, -2, 0, w + .1, 2.05, d + .1, 0x8d8880); c('estuco', 0, 0, 0, w, 2.5, d, muro); const [X, Z] = en(0, 0); o.choque(X, Z, w, d, y - 1, y + 3.4, ry); o.techo('estuco', X, y + 2.5, Z, d, w, .9, muro, { ry: ry + Math.PI / 2 });
  const a = Math.atan2(.95, d / 2), l = Math.hypot(d / 2, .95) + .55; for (const s of [-1, 1]) { const g = new T.BoxGeometry(w + .7, .06, l, 1, 1, 1), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 1.2, u.getY(i)); g.rotateX(s * a); g.translate(0, 2.5 + .97 - Math.sin(a) * l / 2, s * Math.cos(a) * l / 2); o.pieza(g, tapa, techo, o.m(X, y, Z, ry)); }
  c('madera', -w * .12, 0, d / 2, .95, 2.05, .1, 0x5b4030); for (const q of [-.36, .22]) { c('madera', w * q, .85, d / 2, 1.25, 1.1, .08, 0x4a3a2e); c('vidrio', w * q, .92, d / 2 + .02, 1.1, .96, .08, 0x3a4a52); } return y;
}
/** Cerca de postes y tres hilos de alambre. */
function cerca(o, P, paso1 = 2.6, estacas = false) { const suelo = (e, z) => o.M.altura(...o.aMundo(e, z)) - o.y; let an = null; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(l / paso1)); for (let k = i ? 1 : 0; k <= n; k++) { const x = a + (c - a) * k / n, z = b + (d - b) * k / n, y = suelo(x, z), h = 1.15 + azar(k, i, 3) * .2; o.cil('madera', x, y - .3, z, .055, .045, h + .3, [0x7a6a58, 0x6a5a48, 0x8a7a66][k % 3], 6, { rx: (azar(k, i) - .5) * .12, rz: (azar(i, k, 2) - .5) * .12 }); if (an) for (const q of estacas ? [.55, .95] : [.4, .72, 1.02]) { const w = Math.hypot(x - an[0], z - an[1]), g = new T.BoxGeometry(w, estacas ? .08 : .014, estacas ? .05 : .014), m = o.m((x + an[0]) / 2, (y + an[2]) / 2 + q, (z + an[1]) / 2, -Math.atan2(z - an[1], x - an[0]), 0, Math.atan2(y - an[2], w)); o.pieza(g, estacas ? 'madera' : 'metal', estacas ? 0x7a6a58 : 0x8c8f90, m); } an = [x, z, y]; } } }

export function* machines(M, mats, y, X) {
  mats.grabado(); yield;
  mats.tx.petroglifo.wrapS = mats.tx.petroglifo.wrapT = mats.tx.petroglifoRelieve.wrapS = mats.tx.petroglifoRelieve.wrapT = T.MirroredRepeatWrapping; // el borde de la roca sigue la misma piedra
  const mt = materiales(mats), { x, z } = S.machines, o = new Obra(mt, M, x, y.machinesVia, z, 0), suelo = (e, s) => M.altura(x + e, z + s) - o.y;
  // ---------- roca del grabado y la peña que la sostiene ----------
  yield;
  const pie = suelo(...OJO), [cx, cz] = o.aMundo(...C), roca = new Obra(mt, M, cx, o.y, cz, -MIRA); rocaGrabada(roca, pie + .52);
  for (const [e, h, s, w, a, d, q, op] of [
    [1, pie - 5.5, .5, 8.4, 8, 5, 4, { ry: .12, rx: 0, rz: .04, det: 9, grieta: .13, choca: false }], [-3.6, pie - 5.1, .3, 5, 6.4, 4.6, 7, { ry: -.3, rx: 0, det: 8, choca: false }], [4.6, pie - 5.6, -1, 4.8, 6.6, 4.8, 9, { ry: .5, rx: 0, det: 8, choca: false }], // macizo
    [-2.5, pie - 2.3, 2.4, 3, 2.3, 2.5, 5, { ry: .3 }], [.6, pie - 3.1, 3.3, 3.1, 2.6, 2.6, 8, { ry: -.2, color: 0xb9b0a2 }], [-1.5, pie - 5, 4.5, 3, 2.6, 2.8, 11, { ry: .6 }], [2.9, pie - 5.2, 4.2, 2.6, 2.5, 2.4, 12, {}], [-5, pie - 5.2, 3.6, 4.2, 1.5, 2.4, 13, { ry: .25, rx: .5, cubo: .95 }], [.9, pie - 6.6, 6, 2.3, 1.8, 2, 14, {}], [-3.4, pie - 6.9, 6.4, 1.8, 1.4, 1.6, 15, {}], [5.4, pie - 6.4, 5.6, 1.7, 1.2, 1.5, 16, {}]]) bloque(o, e, h, s, w, a, d, q, op);
  for (let i = 0; i < 16; i++) { const e = -9 + azar(i, 1) * 19, s = 6.5 + azar(i, 2) * 5, t = .3 + azar(i, 3) ** 2 * .8; bloque(o, e, suelo(e, s) + t * .12, s, t * 1.3, t * .8, t, i + 20, { det: t > .7 ? 3 : 2, choca: t > .8 }); }
  for (const [e, s, r, h, i] of [[-7.4, 4.6, 2, 2.4, 1], [-4.4, 7.4, 2.1, 1.9, 2], [-1, 7.3, 1.7, 1.6, 3], [2.4, 7, 2, 2, 4], [5.8, 6.2, 2.2, 2.6, 5], [7.6, 3.2, 2, 2.8, 6], [8.4, -.4, 1.8, 2.4, 7], [-6.7, 1.4, 1.3, 1.5, 8], [4.2, 4.6, 1.3, 1.5, 9], [-9, 7.4, 1.5, 1.4, 10]]) mata(o, e, suelo(e, s) + h * .45, s, r, h, 95, i);
  for (const [e, s, r, h, i] of [[9.8, 3.6, 1.9, 2, 21], [11.2, .6, 1.7, 1.7, 22], [10.2, 6.6, 1.5, 1.4, 23], [-8.6, 2.6, 1.6, 1.8, 24], [6, -2.8, 1.5, 1.6, 25], [12.6, -3, 1.8, 1.8, 26], [20.4, 16, 1.7, 1.6, 27], [21.6, 13.4, 1.8, 1.7, 28], [20.6, 20, 1.3, 1.2, 29], [23.5, 10.8, 1.5, 1.4, 30], [18.6, 13.4, 1.1, 1, 31], [73, -7.4, 1.6, 1.7, 32], [73.8, -9.6, 1.9, 2.2, 33], [74.2, -12, 2, 2.2, 34], [73, -14.6, 1.8, 1.8, 35], [48.4, -8.6, 1.7, 1.8, 36], [49, -12, 1.8, 1.9, 37]]) mata(o, e, suelo(e, s) + h * .4, s, r, h, 70, i);
  for (const [e, s, i] of [[-4.6, -3, 1], [-3.2, -.2, 2], [.2, -4.4, 3], [2.6, -3.6, 4], [-6.4, -1.4, 5], [-1.6, 1.1, 6]]) mata(o, e, suelo(e, s) + .1, s, .45, .4, 22, i + 40, [0x6f8a3c, 0x7d9a48, 0x5d7634], .26);
  yield;
  // ---------- sendero, cantera occidental y oriental ----------
  for (let i = 0; i + 1 < SENDERO.length; i++) { const [a, b] = SENDERO[i], [c, d] = SENDERO[i + 1], n = Math.ceil(Math.hypot(c - a, d - b) / 1.15); for (let k = 0; k < n; k++) mancha(o, a + (c - a) * k / n, b + (d - b) * k / n, 1.05 + azar(i, k) * .4, .95, k * 2 + i, 0x8f7a5c); } mancha(o, ...OJO, 1.7, 1.5, 1, 0x94806a, .08);
  for (let i = 0; i < 35; i++) mancha(o, -52 + i % 7 * 4.3, -12 + Math.floor(i / 7) * 4.6, 4.6, 4.2, i, i % 3 ? 0xb7a48e : 0xc4b39e, .06 + i % 3 * .015); for (const [e, s] of [[-40, 12], [-40, 18], [-39, 24], [-38, 29]]) mancha(o, e, s, 4, 4.4, s, 0xb09c84);
  frente(o, [[-51.6, 7], [-51.8, -5], [-49, -10.4], [-38, -11.2], [-27.5, -10.6], [-24.4, -7], [-24.2, 2], [-25, 8]], 6, 5); frente(o, [[49, -8], [51.4, -12], [55, -13.4], [66, -13.6], [70.5, -12], [73, -7]], 9.4, 17);
  for (let i = 0; i < 26; i++) { const o2 = i > 17, e = o2 ? 46 + azar(i, 1) * 26 : -54 + azar(i, 1) * 32, s = o2 ? -16.6 + azar(i, 2) * 2.4 : -10.5 + azar(i, 2) ** 2 * 14, t = .35 + azar(i, 3) ** 2 * 1.3; bloque(o, e, suelo(e, s) + t * .15, s, t * 1.4, t, t * 1.1, i + 50, { det: t > .8 ? 3 : 2, color: i % 2 ? 0xa8998a : 0x85796c, choca: t > .8 }); }
  for (const [e, s, t, i] of [[-37.4, -10.2, 1.9, 81], [-35.2, -10, 1.5, 82], [-39.6, -10.3, 1.6, 83], [-33.4, -9.6, 1.2, 84]]) bloque(o, e, suelo(e, -8) + t * .3, s, t * 1.5, t * 1.1, t, i, { det: 4, color: i % 2 ? 0xa8998a : 0x85796c }); // derrumbe al pie del frente
  yield;
  // ---------- choza redonda de paja ----------
  { const [e, s] = CHOZA, h = suelo(e, s); o.cil('estuco', e, h - .4, s, 3.05, 3, 2.3, 0x5a5450, 40); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI; o.choque(e, s, 5.9 * Math.abs(Math.cos(a)) + .3, 5.9 * Math.abs(Math.sin(a)) + .3, h - .4, h + 3); }
    for (let k = 0; k < 5; k++) { const r0 = 3.78 - k * .72, r1 = Math.max(.04, r0 - 1.02), y0 = 1.66 + k * .46, H = .66, g = new T.CylinderGeometry(r1, r0, H, 72, 2, true), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const b = p.getY(i) < -.1, t = Math.atan2(p.getZ(i), p.getX(i)), j = b ? 1 + (ruido(t * 9 + 40, k) - .5) * .09 : 1; p.setXYZ(i, p.getX(i) * j, p.getY(i) + (b ? (ruido(t * 14 + 60, k + 9) - .5) * .2 : 0), p.getZ(i) * j); u.setXY(i, u.getX(i) * r0 * 2.4, u.getY(i) * .8); } g.computeVertexNormals(); o.pieza(g, 'paja', [0x8f8272, 0x9a8c7a, 0x857868][k % 3], o.m(e, h + y0 + H / 2, s)); }
    o.cil('paja', e, h + 3.92, s, .3, .1, .42, 0x7a6e60, 10); const P = [], N = [], U = []; for (let i = 0; i < 420; i++) { const k = 0, a = azar(i, 1) * 6.283, r = 3.78 - k * .72, y0 = h + 1.7 + k * .46, l = .1 + azar(i, 2) * .2, w = .03, c = Math.cos(a), q = Math.sin(a); P.push(e + c * r + q * w, y0 + .1, s + q * r - c * w, e + c * r - q * w, y0 + .1, s + q * r + c * w, e + c * (r + .06), y0 - l, s + q * (r + .06)); for (let m = 0; m < 3; m++) { N.push(c * .8, .6, q * .8); U.push(azar(i, m), azar(m, i)); } } const g = new T.BufferGeometry(); for (const [n, v, l] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(v, l)); o.pieza(g, 'paja', 0x8f8272);
    const a = .25, vx = e + Math.sin(a) * 3.01, vz = s + Math.cos(a) * 3.01; o.cil('liso', vx, h + 1.02, vz, .24, .24, .06, 0x14110f, 18, { ry: a, rx: Math.PI / 2 }); o.pieza(new T.TorusGeometry(.26, .045, 6, 20), 'estuco', 0x6e6761, o.m(vx, h + 1.05, vz, a)); // ventanita
    o.caja('madera', e, h, s - 3, .95, 1.62, .12, 0x4d3b2c); mancha(o, e, s, 5, 4.8, 1, 0x7f6f56, .05); }
  // ---------- piedras sueltas del potrero ----------
  { const [e, s] = [8, 16.5]; bloque(o, e, suelo(e, s) + .62, s, 2.1, 1.75, 1.5, 31, { ry: 0, rx: -.08, rz: 0, liso: .9, grieta: .02, cubo: .7, cara: ['wiphala', 1.02] }); } { const [e, s] = [-6.6, 9.6]; bloque(o, e, suelo(e, s) + .3, s, 1.1, .95, .8, 33, { ry: 0, rx: -.1, rz: 0, det: 8, liso: .9, grieta: .02, cubo: .7, cara: ['figuras', .54] }); }
  { const e = 70.5, s = -7; bloque(o, e, suelo(e, s) + .55, s, 1.8, 1.5, 1.4, 35, { color: 0xb4b0a8, liso: .9, grieta: .01, cubo: .6 }); }
  yield;
  // ---------- vía destapada, corte de tierra, cerca y caserío ----------
  for (const [mat, L] of [['viaTierra', [-3.3, -1.6, 0, 1.6, 3.3]], ['orilla', [3.2, 3.8, 4.5, 5.1, 5.75]], ['orilla', [-5.75, -5.1, -4.5, -3.8, -3.2]]]) { // calzada de 6,5 m; las orillas tapan con maleza el andén de vias.js
    const P = [], N = [], U = [], C1 = [], G = []; for (let e = -116; e <= 129; e += 1.6) { const [p0, q0] = junto(e - 3.5), [p1, q1] = junto(e + 3.5), [ox, oz] = junto(e), k0 = Math.hypot(p1 - p0, q1 - q0), v = []; for (const l of L) { const A = Math.abs(l), w = A > 3 && A < 3.4 ? (ruido(e / 3, l > 0 ? 3 : 9) - .5) * 1.1 * Math.sign(l) + (mat === 'orilla' ? 0 : .55 * Math.sign(l)) : 0, m = l + w, a = ox - (q1 - q0) / k0 * m, b = oz + (p1 - p0) / k0 * m; v.push([a, suelo(a, b) + (A > 5.5 ? .12 : mat === 'orilla' ? .28 : .26), b, mat === 'orilla' ? a / 3 : (m + 5.6) / 5.6, mat === 'orilla' ? b / 3 : e / 5.1, A]); } G.push(v); }
    for (let i = 0; i + 1 < G.length; i++) for (let j = 0; j + 1 < L.length; j++) for (const p of [G[i][j], G[i][j + 1], G[i + 1][j], G[i][j + 1], G[i + 1][j + 1], G[i + 1][j]]) { P.push(p[0], p[1], p[2]); N.push(0, 1, 0); U.push(p[3], p[4]); const k = ruido(p[0] / 2.3, p[2] / 2.3); if (mat === 'orilla') col.set(0x9a8a70).lerp(c2.set(0x646b40), paso(3.3, 4.4, p[5] + (k - .5) * 1.6)); else col.setScalar(.86 + k * .2); C1.push(col.r, col.g, col.b); }
    const g = new T.BufferGeometry(); for (const [n, v, l] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(v, l)); o.pieza(g, mat, 0xffffff); o.l[mat].at(-1).setAttribute('color', new T.Float32BufferAttribute(C1, 3)); }
  for (let e = -115; e < 128; e += 1.6) { const [a, b, g] = junto(e); o.piso(a, b, 1.75 / Math.cos(g), 10.4, suelo(a, b) + .24, g); } // los pies y las ruedas van sobre la calzada
  { const Q = [], n = 60; for (let i = 0; i <= n; i++) { const e = 22 + i / n * 27, f = paso(0, .12, i / n) * (1 - paso(.88, 1, i / n)), v = []; for (let j = 0; j <= 6; j++) { const t = j / 6, [a, b] = junto(e, 12.7 + t * .8 + (ruido(e * 1.3, t * 4) - .5) * .5 + (1 - f) * 1.5), y0 = suelo(...junto(e, 11.5)) - .3; v.push([a, y0 + (2.6 + (ruido(e / 2, 7) - .5) * .5) * t * f, b]); } { const [a, b] = junto(e, 17.2); v.push([a, suelo(a, b) - .1, b]); } Q.push(v); }
    const P = [[], []]; for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const a = Q[i][j], b = Q[i + 1][j], c = Q[i][j + 1], d = Q[i + 1][j + 1]; P[j > 5 ? 1 : 0].push(...a, ...b, ...c, ...b, ...d, ...c); }
    P.forEach((p, i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); normales(g, .5); if (i) return o.pieza(g, 'cesped', 0x66703f); vestir(o, g, 'pena', 0xb08a50, 3, { limpia: true });
      const q = o.l.pena.at(-1).attributes.color; for (let k = 0; k < q.count; k++) { const a = Math.floor(k / 36), j = Math.floor(k % 36 / 6) + [0, 0, 1, 0, 1, 1][k % 6], e = a + [0, 1, 0, 1, 1, 0][k % 6], t = j / 6 + (ruido(e / 4, 5) - .5) * .3; col.set(0x5c4a3a).lerp(c2.set(0xb08a50), paso(.42, .6, ruido(e / 5 + 3, t * 2)) * paso(.05, .2, t)).lerp(c2.set(0x2e2622), paso(.4, .58, t)).multiplyScalar(.8 + azar(e, j) * .35); q.setXYZ(k, col.r, col.g, col.b); } }); }
  for (let i = 0; i < 26; i++) { const [a, b] = junto(26.5 + i % 9 * 2.5, 7.2 + Math.floor(i / 9) * 2); mancha(o, a, b, 2.6, 2.2, i, [0x5c4c3e, 0x6b5a48, 0x4c3f35][i % 3], .06 + i % 3 * .015); }
  tendido(o, [[-86, 5.6], [-49, 5.6], [-12, 5.4], [26, 5.6], [63, 5.6], [100, 5.6]]);
  for (const [a, b] of [[-34, 8], [51, 55]]) { const P = []; for (let e = a; e <= b; e += 4) P.push(junto(e, 6).slice(0, 2)); cerca(o, P); }
  { const [e, s] = CASA; casita(o, e, s, 8, 6, .52, 0xf1ece0, 0xc2503e); cerca(o, [[e - 7, s + 1], [e - 4, s + 6.4], [e + 5, s + 2]], 1.1, true); }
  { const a = junto(20, -9.4), b = junto(33.6, -9.2); casita(o, a[0], a[1], 8, 6.4, a[2] + Math.PI, 0xb0705a, 0x9aa3a6); casita(o, b[0], b[1], 7, 6, b[2] + Math.PI, 0xe9e4d8, 0xa8553a, 'teja'); for (const [e, w, m, c, k] of [[7, 8, 0xe6dfd0, 0xa8553a, 'teja'], [45.5, 9, 0xe3e6e2, 0x9aa3a6], [63, 8, 0xa8644c, 0xb0b4b4], [75, 7, 0xd8d2c0, 0xa8553a, 'teja'], [87, 9, 0xa8644c, 0x8f9a9e]]) { const p = junto(e, -9.6); casita(o, p[0], p[1], w, 6.2, p[2] + Math.PI, m, c, k); } }
  yield;
  // ---------- arboleda, eucaliptos de la curva, maleza y flores ----------
  for (const [e, s, h, i] of [[8, -7.5, 9, 1], [13, -10, 11, 2], [18.5, -6.5, 9.5, 3], [22, -11, 10.5, 4], [27.5, -5, 9, 5], [23, -1, 8.4, 7], [5, -13, 9.4, 8], [30, -11.5, 10, 9], [-17, 5, 8, 10], [-16.4, 14, 8.6, 11], [10, -16.5, 12, 12], [4, -20, 11, 13], [16, -17, 12, 14], [9, -24, 12, 15], [3, -28, 10, 16], [14.5, -25, 11, 17], [7, -33, 11, 18], [36, -9, 9, 19], [47, -13, 8, 20], [51, -19, 8, 21], [60, -20, 7, 22], [68, -19, 8, 23], [75, -12, 8, 24], [16, -2.5, 8, 25]]) acacia(o, e, suelo(e, s), s, h, i);
  for (const [e, s, h, i] of [[-46, 52, 18, 1], [-40, 56, 20, 2], [-33, 53, 16, 3], [-54, 40, 17, 4], [-25, 53, 19, 5], [-62, 42, 19, 6], [-70, 38, 17, 7], [-57, 56, 20, 8], [-16, 52, 16, 9], [-80, 36, 18, 10]]) if (!M.enVia(x + e, z + s, 2)) eucalipto(o, e, suelo(e, s), s, h, i);
  for (let i = 0; i < 40; i++) { let p, r; if (i < 26) { const e = -34 + i * 1.5; p = junto(e + azar(i, 7), 6.8 + azar(i, 1) * 2.6); if (e > 3 || Math.abs(e + 38) < 4) continue; r = .8 + azar(i, 2) * 1; } else { p = [15 + (i - 26) * 1.6, -1.5 + azar(i, 5) * 3 - (i - 26) * .5]; r = .6 + azar(i, 2) ** 2 * 1.2; } mata(o, p[0], suelo(p[0], p[1]) + r * .4, p[1], r, r * .95, 44, i + 60, [0x4a6632, 0x5a7440, 0x3e5a2c, 0x6a7a4a], .42); }
  { const P = [], N = []; for (let i = 0; i < 420; i++) { const e = -9 + azar(i, 1) * 36, s = 9.5 + azar(i, 2) * 15, h = suelo(e, s) + .12 + azar(i, 3) * .16, r = .02, a = azar(i, 4) * 3; if (Math.hypot(e - CHOZA[0], s - CHOZA[1]) < 4.4 || s > junto(e, 6.6)[1]) continue; const c = Math.cos(a) * r, q = Math.sin(a) * r; for (const [u, v] of [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) { P.push(e + c * u - q * v, h + v * .012, s + q * u + c * v); N.push(0, 1, 0); } } const g = new T.BufferGeometry(); for (const [n, v, l] of [['position', P, 3], ['normal', N, 3], ['uv', new Float32Array(P.length / 3 * 2), 2]]) g.setAttribute(n, new T.Float32BufferAttribute(v, l)); o.pieza(g, 'hoja', 0xe8c62c); }
  X.gente.push([...o.aMundo(OJO[0] - 2, OJO[1] + .7), 1.4, 'guia']); X.petroglifo = [...o.aMundo(...OJO), MIRA, .5];
  return [o.fin(), roca.fin()];
}
