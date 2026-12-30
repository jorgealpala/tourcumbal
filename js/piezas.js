// Piezas que se repiten en varios sitios: letreros, faroles, bancas, árboles y pisos de forma libre.
import * as T from 'three';
import { azar } from './util.js';
import { redondear } from './vegetacion.js';

export const G6 = -6 * Math.PI / 180, BLANCO = 0xf4f1ea, PIEDRA = 0x8f8b88, OSCURA = 0x6f6b69, NARANJA = 0xd08a3a, MAD = 0x8a6238;
export function letrero(texto, w = 2.6, h = .8, fondo = '#5b3a22', tinta = '#f7ead0') { const c = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * h / w); const g = c.getContext('2d'); g.fillStyle = fondo; g.fillRect(0, 0, 768, c.height); g.strokeStyle = tinta; g.globalAlpha = .6; g.lineWidth = 6; g.strokeRect(14, 14, 740, c.height - 28); g.globalAlpha = 1; const L = texto.split('\n'); let t = c.height * .62 / L.length; g.font = `700 ${t}px Bricolage, sans-serif`; const ma = Math.max(...L.map(x => g.measureText(x).width)); if (ma > 690) t *= 690 / ma; g.font = `700 ${t}px Bricolage, sans-serif`; g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((x, i) => g.fillText(x, 384, c.height / 2 + (i - (L.length - 1) / 2) * t * 1.15)); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tx, roughness: .8 })); }
/** Tablero de madera con el nombre, plantado en (x,z) del sitio. */
export function cartel(o, G, texto, x, z, ry = 0, w = 2.8) { const h = .9; for (const s of [-1, 1]) o.cil('madera', x + Math.cos(ry) * s * w * .42, 0, z - Math.sin(ry) * s * w * .42, .06, .06, 2.3, MAD, 7); o.caja('madera', x, 1.3, z, w + .16, h + .14, .16, 0x5b3a22, { ry }); const m = letrero(texto, w, h); m.position.set(x + Math.sin(ry) * .09, 1.37 + h / 2, z + Math.cos(ry) * .09); m.rotation.y = ry; G.push(m); }
export function sol(o, mat, x, y, z, r, c, ry = 0) { const s = new T.Shape(); for (let i = 0; i <= 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? r * .42 : r; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } o.pieza(new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false }), mat, c, o.m(x, y, z, ry)); o.pieza(new T.TorusGeometry(r * 1.22, r * .08, 6, 32), mat, c, o.m(x, y, z + .06, ry)); }
export const farol = (o, x, z) => { o.cil('metal', x, 0, z, .09, .05, 3.6, 0x24302c, 8); o.esfera('foco', x, 3.75, z, .2, 0xfff2d8); o.cil('metal', x, 3.9, z, .2, .04, .16, 0x24302c, 8); o.choque(x, z, .25, .25, 0, 3.6); };
export const banca = (o, x, z, ry) => { o.caja('madera', x, .42, z, 1.9, .07, .5, MAD, { ry, choca: true }); o.caja('madera', x - Math.sin(ry) * .24, .6, z - Math.cos(ry) * .24, 1.9, .42, .06, MAD, { ry }); for (const s of [-.8, .8]) o.caja('piedra', x + Math.cos(ry) * s, 0, z - Math.sin(ry) * s, .14, .42, .46, PIEDRA, { ry }); };
export function arbol(o, x, z, e, s) { o.cil('madera', x, 0, z, .17 * e, .12 * e, 2.1 * e, 0x6a5440, 7, { choca: true }); for (let i = 0; i < 6; i++) { const g = new T.IcosahedronGeometry(1.05 * e, 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const q = .82 + azar(Math.round(p.getX(k) * 90), Math.round(p.getY(k) * 90), Math.round(p.getZ(k) * 90) + s) * .3; p.setXYZ(k, p.getX(k) * q, p.getY(k) * q * .85, p.getZ(k) * q); } redondear(g); o.pieza(g, 'hoja', [0x4c6a34, 0x587a3c, 0x42602e][i % 3], o.m(x + Math.cos(i * 1.26 + s) * .75 * e * (i < 5 ? 1 : 0), (2.5 + (i === 5 ? .8 : (i % 2) * .4)) * e, z + Math.sin(i * 1.26 + s) * .75 * e * (i < 5 ? 1 : 0))); } }

// ---------- pisos y muros de forma libre ----------
/** Bloque de planta poligonal P=[[x,z]…] entre y0 y y1. Registra piso y choque por franjas. */
export function poligono(o, mat, color, P, y0, y1, { piso, choca } = {}) {
  const s = new T.Shape(P.map(([x, z]) => new T.Vector2(x, -z))), g = new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2); o.pieza(g, mat, color, o.m(0, y0, 0));
  if (!piso && !choca) return; const zs = P.map(p => p[1]), a = Math.min(...zs), b = Math.max(...zs), n = Math.ceil((b - a) / .7), h = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const z = a + (i + .5) * h, X = []; for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length]; if (p[1] > z !== q[1] > z) X.push(p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1])); } X.sort((p, q) => p - q);
    for (let k = 0; k + 1 < X.length; k += 2) { const c = (X[k] + X[k + 1]) / 2, w = X[k + 1] - X[k]; if (piso) o.piso(c, z, w, h + .02, y1); if (choca && w > .8) o.choque(c, z, w - .4, h, y0, y1); }
  }
}
/** Muro bajo que sigue una línea quebrada. */
export function murete(o, P, esp, y, alto, mat, color) { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1], l = Math.hypot(c - a, d - b); if (l > .02) o.caja(mat, (a + c) / 2, y, (b + d) / 2, l + esp * .35, alto, esp, color, { ry: -Math.atan2(d - b, c - a) }); } }
/** Andén que se acuesta sobre el terreno. */
export function cinta(o, mat, color, x0, x1, z0, z1, alza = .07) {
  const nx = Math.ceil((x1 - x0) / 1.5), nz = Math.max(1, Math.ceil((z1 - z0) / 2.5)), g = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2; p.setXYZ(i, x, o.M.altura(...o.aMundo(x, z)) - o.y + alza, z); } g.computeVertexNormals(); o.pieza(g, mat, color);
  for (let i = 0; i < nx; i++) { const x = x0 + (i + .5) * (x1 - x0) / nx, z = (z0 + z1) / 2; o.piso(x, z, (x1 - x0) / nx + .02, z1 - z0, o.M.altura(...o.aMundo(x, z)) - o.y + alza); }
}
// ---------- árboles ----------
/** Hojas sueltas repartidas sobre varias copas [x,y,z,rx,ry]. La luz las trata como una sola masa redonda. */
export function follaje(o, copas, n, tam, tonos, s) {
  const P = [], N = [], C = tonos.map(() => [[], []]), v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), q = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const [cx, cy, cz, rx, ry] = copas[i % copas.length], t = azar(i, s, 1) * 6.2832, k = azar(i, s, 2) * 2 - 1, r = .72 + azar(i, s, 3) * .36, h = Math.sqrt(1 - k * k); v.set(Math.cos(t) * h, k, Math.sin(t) * h); q.set(cx + v.x * rx * r, cy + v.y * ry * r, cz + v.z * rx * r);
    a.set(azar(i, s, 4) - .5, azar(i, s, 5) - .5, azar(i, s, 6) - .5).normalize(); b.crossVectors(a, v).normalize(); a.crossVectors(b, v).addScaledVector(v, (azar(i, s, 7) - .5) * 1.1).normalize(); const e = tam * (.7 + azar(i, s, 8) * .7), [p, m] = C[Math.floor(azar(i, s, 9) * tonos.length)];
    const K = [[-1, 0], [0, -.6], [1, 0], [0, .6]].map(([f, g]) => [q.x + a.x * f * e + b.x * g * e, q.y + a.y * f * e + b.y * g * e, q.z + a.z * f * e + b.z * g * e]); v.y += .35; v.normalize(); for (const j of [0, 1, 2, 0, 2, 3]) { p.push(...K[j]); m.push(v.x, v.y, v.z); }
  }
  C.forEach(([p, m], i) => { if (!p.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(m, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); o.pieza(g, 'hoja', tonos[i]); });
  for (const [x, y, z, rx, ry] of copas) o.esfera('hoja', x, y, z, 1, new T.Color(tonos[0]).multiplyScalar(.5).getHex(), { seg: 8, seg2: 6, esc: [rx * .74, ry * .74, rx * .74] });
}
function rama(o, A, B, r0, r1, c = 0x8a7560) { const a = new T.Vector3(...A), b = new T.Vector3(...B), d = b.clone().sub(a), g = new T.CylinderGeometry(r1, r0, d.length(), 7, 1, true); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); o.pieza(g, 'madera', c, o.m((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2)); }
/** Árbol de copa redonda; tipo 1 es el de hoja morada del costado sur. */
export function arbolFrondoso(o, x, y, z, alto, s, tipo = 0) {
  const h = alto * .36, copas = [], n = 5; rama(o, [x, y - .3, z], [x + (azar(s, 1) - .5) * .3, y + h, z + (azar(s, 2) - .5) * .3], .16 * alto / 5, .11 * alto / 5); o.choque(x, z, .4, .4, y - .5, y + h);
  for (let i = 0; i < n; i++) { const a = i * 6.283 / (n - 1) + s, q = i === n - 1 ? 0 : alto * (.17 + azar(i, s) * .07), c = [x + Math.cos(a) * q, y + alto * (i === n - 1 ? .8 : .58 + azar(s, i) * .12), z + Math.sin(a) * q]; rama(o, [x, y + h * .92, z], c, .075 * alto / 5, .03); copas.push([...c, alto * (.2 + azar(i, s, 5) * .05), alto * .17]); }
  follaje(o, copas, 620, .19, tipo ? [0x4a3540, 0x5b4048, 0x3f3a34, 0x4c5236] : [0x3f6530, 0x52793a, 0x476f34, 0x688a42], s);
}
/** Árbol alto de copa aparasolada, como los del jardín nororiental. */
export function pinoAlto(o, x, y, z, alto, s) {
  const dx = (azar(s, 1) - .5) * 1.4, dz = (azar(s, 2) - .5) * 1.4, copas = [], T0 = [x + dx * .5, y + alto * .55, z + dz * .5]; rama(o, [x, y - .3, z], T0, .34, .22); rama(o, T0, [x + dx, y + alto * .86, z + dz], .22, .1); o.choque(x, z, .7, .7, y - .5, y + 6);
  for (let i = 0; i < 8; i++) { const a = i * 2.4 + s, k = i / 7, q = alto * (.2 - k * .13) * (.75 + azar(i, s) * .5), c = [x + dx * .8 + Math.cos(a) * q, y + alto * (.6 + k * .34), z + dz * .8 + Math.sin(a) * q]; rama(o, [T0[0], T0[1] + alto * k * .2, T0[2]], c, .1, .04); copas.push([...c, alto * (.13 + azar(s, i) * .04), alto * .065]); }
  follaje(o, copas, 900, .24, [0x2c4a2a, 0x36562f, 0x28422a, 0x456238], s);
}
/** Palma canaria: tronco grueso y hojas en arco con sus folíolos. */
export function palma(o, x, y, z, e, s) {
  for (let i = 0; i < 9; i++) o.cil('madera', x, y + i * .3 * e, z, (.42 - i * .008) * e, .35 * e, .33 * e, i % 2 ? 0x9a8468 : 0x86705a, 10); const P = [], N = [], U = [], H = 46, yc = y + 2.75 * e;
  for (let i = 0; i < H; i++) {
    const a = i * 2.39996 + s, el = 1.35 - i / H * 1.45, L = (2.7 + azar(i, s) * .7) * e, c = Math.cos(a), q = Math.sin(a); let r = .15, h = yc, t = el, ar = r, ah = h; const n = 26;
    for (let k = 1; k <= n; k++) {
      t -= .028 + k * .0022; ar = r; ah = h; r += Math.cos(t) * L / n; h += Math.sin(t) * L / n; const w = Math.sin(Math.min(1, k / n * 1.05) * 2.6 + .35) * .42 * e, tip = .2 * e;
      const A = [x + c * ar, ah, z + q * ar], B = [x + c * (ar + (r - ar) * .4), ah + (h - ah) * .4, z + q * (ar + (r - ar) * .4)]; for (const l of [-1, 1]) { const D = [x + c * (r + tip) - q * l * w, h - w * .32, z + q * (r + tip) + c * l * w]; P.push(...A, ...B, ...D); for (let m = 0; m < 3; m++) { N.push(c * .35 - q * l * .25, .85, q * .35 + c * l * .25); U.push(0, 0); } }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); o.pieza(g, 'hoja', 0x55753a);
}
