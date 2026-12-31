// Utilidades sin dependencias: azar determinista, ruido e interpolación.
export const limitar = (v, a, b) => v < a ? a : v > b ? b : v;
export const mezclar = (a, b, t) => a + (b - a) * t;
export const paso = (a, b, x) => { const t = limitar((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const giroCorto = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Azar 0..1 que depende sólo de sus argumentos: el mundo sale igual en cada visita. */
export function azar(a, b = 0, c = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
export function ruido(x, z) {
  const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return mezclar(mezclar(azar(i, j), azar(i + 1, j), u), mezclar(azar(i, j + 1), azar(i + 1, j + 1), u), v);
}
/** Motas claras y oscuras al azar. El tono va aparte de la transparencia: así el navegador no interpreta un color nuevo por cada mota. */
export function motear(g, n, f, pinta, sem = 5, sf = 9, s = 0, claro = '#fff') { for (let i = 0; i < n; i++) { g.fillStyle = azar(i, sem, s) > .5 ? claro : '#000'; g.globalAlpha = Math.min(1, f * azar(i, sf)); pinta(i); } g.globalAlpha = 1; }
const MALLAS = new Map();
/** Tabla n×n de azar(i, j, s), para el ruido que se repite. */
export function tablaAzar(n, s) { const k = s * 4096 + n; let t = MALLAS.get(k); if (!t) { MALLAS.set(k, t = new Float64Array(n * n)); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) t[j * n + i] = azar(i, j, s); } return t; }
export const soltarMallas = () => MALLAS.clear();
/** Rectángulos girados: r = {x,z,mx,mz,c,s} con medias medidas y coseno/seno del giro. */
export function rect(x, z, ancho, fondo, giro) { return { x, z, mx: ancho / 2, mz: fondo / 2, c: Math.cos(giro), s: Math.sin(giro), giro }; }
export const aLocal = (r, x, z) => { const dx = x - r.x, dz = z - r.z; return [dx * r.c - dz * r.s, dx * r.s + dz * r.c]; };
export const aMundo = (r, x, z) => [r.x + x * r.c + z * r.s, r.z - x * r.s + z * r.c];
export const esquinas = r => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => aMundo(r, a * r.mx, b * r.mz));
export function seCruzan(a, b, margen = 0) {
  const dx = b.x - a.x, dz = b.z - a.z;
  for (const r of [a, b]) for (const [ex, ez] of [[r.c, -r.s], [r.s, r.c]]) {
    const medio = q => q.mx * Math.abs(q.c * ex - q.s * ez) + q.mz * Math.abs(q.s * ex + q.c * ez);
    if (Math.abs(dx * ex + dz * ez) >= medio(a) + medio(b) + margen) return false;
  }
  return true;
}
/** Rejilla para consultar rápido qué hay cerca. */
export class Rejilla {
  constructor(lado) { this.lado = lado; this.m = new Map(); }
  clave(i, j) { return i * 65536 + j; }
  meter(o, x0, z0, x1, z1) {
    const L = this.lado;
    for (let i = Math.floor(x0 / L); i <= Math.floor(x1 / L); i++) for (let j = Math.floor(z0 / L); j <= Math.floor(z1 / L); j++) {
      const k = this.clave(i, j), l = this.m.get(k); l ? l.push(o) : this.m.set(k, [o]);
    }
  }
  en(x, z) { return this.m.get(this.clave(Math.floor(x / this.lado), Math.floor(z / this.lado))) || VACIO; }
}
const VACIO = [];
