// Baños de Chiles (vereda La Calera): dos orillas de una quebrada canalizada, al fondo de una cañada con matorral.
// Marco local: u = eje largo (+ hacia el este-noreste), v = + hacia el sur-sureste. En Obra, u es +X y v es +Z.
import * as T from 'three';
import { Obra } from './obra.js';
import { azar, limitar, rect, aMundo, ruido, motear } from './util.js';
import { porId as S } from './lugares.js';
import { crearVapor } from './cielo.js';
import { crearPersona } from './personas.js';
import { letrero } from './piezas.js';

const GIRO = .279, marco = () => rect(S.termales.x, S.termales.z, 0, 0, GIRO), Y0 = 3290.5; // piso de la piscina larga
const N1 = .9, N3 = 6.8, HONDO = -.9, AGUA = .2, BORDE = .3; // terraza de la ovalada, terraza alta; fondo, agua y bordillo respecto al piso de cada una
const rampa = u => -limitar((u - 5) / 29, 0, 1) * 6.2; // bajada al caserío
const pts = (cx, cz, w, d, r = 0, n = 7) => { if (!r) return [[cx - w / 2, cz - d / 2], [cx + w / 2, cz - d / 2], [cx + w / 2, cz + d / 2], [cx - w / 2, cz + d / 2]]; const P = []; for (const s of [1, -1]) for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; P.push([cx + s * (w / 2 - r + Math.cos(a) * r), cz + s * Math.sin(a) * d / 2]); } return P; };
/** Piscinas: contorno del agua, nivel del piso que la rodea, ancho del bordillo y colores. */
const PISCINAS = {
  larga: { P: pts(3.5, -2.25, 19, 5.5), y: 0, e: .65, agua: 0xb59f42, borde: 0xc4844a },
  ovalada: { P: pts(-18.7, -3, 10.2, 6.6, 3.3), y: N1, e: .8, agua: 0xac7a38, borde: 0xc8844a },
  s1: { P: pts(-21.4, 12.9, 9.2, 5.4), y: N1, e: .6, agua: 0x9a6a1e, borde: 0xd8bc8c },
  s2: { P: pts(-9.2, 13.4, 9.8, 5.6), y: 0, e: .6, agua: 0xb07840, borde: 0xd8bc8c },
  s3: { P: pts(-42.9, 8.2, 6.4, 3.4), y: N3, e: .5, agua: 0x8a6a34, borde: 0xc8a878 },
};
const CHICAS = [[-10.9, -8, 2.5, 2.3], [-11, -4.2, 2.1, 2.5], [-8.1, -4.4, 2, 2.4], [-8.3, -1, 2.3, 2]]; // piscinitas de la plaza, elevadas .5
const dentroDe = (P, u, v) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > v !== P[j][1] > v && u < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
/** Contorno corrido e metros hacia afuera (polígonos convexos). */
function crecer(P, e) { let a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }); const s = Math.sign(a), n = P.length, N = P.map((p, i) => { const q = P[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [s * (q[1] - p[1]) / l, -s * (q[0] - p[0]) / l]; }); return P.map((p, i) => { const A = N[(i + n - 1) % n], B = N[i], k = e / Math.max(.35, 1 + A[0] * B[0] + A[1] * B[1]); return [p[0] + (A[0] + B[0]) * k, p[1] + (A[1] + B[1]) * k]; }); }

export function prepararTermales(M, y) {
  const R = marco(), nat = (u, v) => M.terreno(...aMundo(R, u, v));
  const plana = (u0, u1, v0, v1, h, borde, perfil) => { const c = (u0 + u1) / 2; M.explanada(...aMundo(R, c, (v0 + v1) / 2), u1 - u0, v1 - v0, GIRO, borde, Y0 + h, perfil && (u => perfil(c + u))); };
  // el relieve del satélite suaviza la ladera sur: se levanta para cerrar la cañada en V
  for (const [v0, v1, alza, b] of [[45, 50, 9, 9], [58, 62, 17, 10], [72, 96, 25, 16]]) plana(-118, -16, v0, v1, 0, b, u => nat(u, (v0 + v1) / 2) - Y0 + alza);
  // detrás de los cortes de roca la ladera se rebaja un poco, para que midan 4 o 5 m
  plana(-37, -29, -16, 0, N1 + 4.4, 6); plana(-34, -12.6, -16, -11.5, N1 + 4.8, 6); plana(-12.6, 14, -16, -12, 0, 5, u => Math.min(4.3, nat(u, -13) - Y0));
  plana(-53.6, -37.4, .6, 21.4, N3 - 1.45, 2.5); plana(-37.6, -29, 1, 10.8, 0, 2, u => N1 - 1.45 + (-29 - u) / 8.6 * (N3 - N1)); plana(-31, -12.8, -10.6, 17.6, N1 - 1.45, 2.4);
  plana(-12.6, 14, -12, 7.2, -1.45, 2.4); plana(-15.4, 5, 7, 17.6, -1.45, 2.4); plana(14, 36, 4.6, 7.2, 0, 1.3, u => rampa(u) - 2.4); plana(15.2, 18.4, -3.8, 2.4, .85, 1.1);
  y.termales = Y0 + N3; // piso de la piscina más alta: con esto cuenta el baño en cualquiera de ellas
  M.reservar(...aMundo(R, -50, 6), 150, 172, GIRO); M.reservar(...aMundo(R, 48, 2), 40, 20, GIRO);
}

// ---------- materiales propios ----------
let propios = null; const E = { lamina: 1.6, cemento: 5, panete: 5, corte: 5, bloque: 1.64, murol: 1.5, agua: 5 };
function materiales(mats) {
  if (propios) return propios;
  const hacer = (w, h, f, color = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }, gr = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
  const grano = (g, w, h, n, a) => motear(g, n, a, i => g.fillRect(azar(i, 1) * w, azar(i, 2) * h, 2, 2), 7, 8);
  const std = o => new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, ...o });
  const lamina = hacer(256, 256, (g, w, h) => { for (let x = 0; x < w; x++) { const s = Math.sin(x / w * Math.PI * 16); g.fillStyle = gr(Math.round(205 + s * 45)); g.fillRect(x, 0, 1, h); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,84,50,${azar(i, 3) * .1})`; g.fillRect(azar(i, 1) * w, azar(i, 2) * h, 2 + azar(i, 4) * 9, 20 + azar(i, 5) * 90); } g.fillStyle = gr(40, .3); g.fillRect(0, h - 3, w, 3); });
  const enlucido = k => hacer(512, 512, (g, w, h) => { g.fillStyle = '#dedad2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { const x = azar(i, 1) * w, y = azar(i, 2) * h, r = 14 + azar(i, 3) * 70; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const d = g.createRadialGradient(x + dx, y + dy, 1, x + dx, y + dy, r), c = azar(i, 4) > .55 ? '120,62,24' : azar(i, 4) > .25 ? '60,48,38' : '255,240,215'; d.addColorStop(0, `rgba(${c},${(.1 + azar(i, 5) * .16) * k})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } } grano(g, w, h, 16000, .13 * k); g.fillStyle = gr(40, .22); g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); }); const cemento = enlucido(.62), panete = enlucido(.3);
  const bloque = hacer(512, 512, (g, w, h) => { g.fillStyle = '#c4c2bc'; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const v = Math.round(196 + azar((i + 4) % 4, j, 5) * 48); g.fillStyle = gr(v); g.fillRect(i * 128 + (j % 2) * 64 + 3, j * 64 + 3, 122, 58); } grano(g, w, h, 22000, .18); });
  const murol = hacer(512, 512, (g, w, h) => { g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = -1; i < 5; i++) { const v = .78 + azar((i + 5) % 5, j, 6) * .3; g.fillStyle = `rgb(${Math.min(255, 238 * v) | 0},${220 * v | 0},${208 * v | 0})`; g.fillRect(i * 102.4 + (j % 2) * 51 + 2, j * 32 + 2, 98, 28); } grano(g, w, h, 14000, .16); });
  const hojas = hacer(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 330; i++) { const a = azar(i, 1) * 6.283, r = Math.sqrt(azar(i, 2)) * 108, v = 120 + azar(i, 3) * 135 | 0; g.save(); g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.rotate(azar(i, 4) * 6.28); g.fillStyle = gr(v); g.beginPath(); g.ellipse(0, 0, 11 + azar(i, 5) * 7, 4.5 + azar(i, 6) * 3, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#fff'; g.fillRect(0, 0, 14, 14); });
  const turbia = hacer(512, 512, (g, w, h) => { g.fillStyle = '#e6e6e0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = azar(i, 1) * w, y = azar(i, 2) * h, r = 30 + azar(i, 3) * 90; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const d = g.createRadialGradient(x + dx, y + dy, 1, x + dx, y + dy, r); d.addColorStop(0, i % 2 ? 'rgba(255,246,214,.2)' : 'rgba(92,70,34,.15)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } } });
  const corte = hacer(512, 512, (g, w, h) => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const m = Math.min(x, w - x) / 60, b = y + 26 * ruido(x / 70 * Math.min(1, m) + 3, y / 90), v = 118 + 34 * ruido(b / 24, x / 150) + 60 * ruido(x / 21, y / 27) + 0 + 38 * ruido(x / 3, y / 3); d.data.set([v, v * .97, v * .93, 255], (y * w + x) * 4); } g.putImageData(d, 0, 0); for (let i = 0; i < 150; i++) { const x = azar(i, 1) * w, y = azar(i, 2) * h, e = 2 + azar(i, 3) ** 4 * 16; g.fillStyle = 'rgba(20,14,8,.4)'; g.beginPath(); g.ellipse(x + 1, y + 2.5, e, e * .65, azar(i, 4) - .5, 0, 7); g.fill(); g.fillStyle = `rgb(${[150, 138, 118].map(c => c * (.7 + azar(i, 5) * .5) | 0)})`; g.beginPath(); g.ellipse(x, y, e, e * .62, azar(i, 4) - .5, 0, 7); g.fill(); } for (let i = 0; i < 60; i++) { const x = azar(i, 6) * w, y = azar(i, 7) * h, r = 14 + azar(i, 8) * 46, d = g.createRadialGradient(x, y, 1, x, y, r); d.addColorStop(0, i % 3 ? 'rgba(24,24,16,.55)' : 'rgba(210,150,96,.35)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); } });
  const follaje = hacer(512, 512, (g, w, h) => { g.fillStyle = '#3c3c3c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 60 + i / 2600 * 120 + azar(i, 3) * 70 | 0, x = azar(i, 1) * w, y = azar(i, 2) * h, a = azar(i, 4) * 6.28, e = 7 + azar(i, 5) * 9; g.fillStyle = `rgb(${v},${v},${v * .86 | 0})`; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (x + dx > -20 && x + dx < w + 20 && y + dy > -20 && y + dy < h + 20) { g.beginPath(); g.ellipse(x + dx, y + dy, e, e * .42, a, 0, 7); g.fill(); } } });
  const olas = mats.tx.olas.clone(); olas.repeat.set(.9, .9); olas.needsUpdate = true;
  // el dosel proyecta la hoja por los tres ejes, para que no se estire en las laderas
  const dosel = std({ map: follaje, roughness: 1 }); dosel.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP3, vN3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP3=position; vN3=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP3, vN3;').replace('#include <map_fragment>', 'vec3 w3=pow(abs(normalize(vN3)),vec3(3.)); w3/=w3.x+w3.y+w3.z; vec3 q3=vP3/3.4; diffuseColor.rgb*=texture2D(map,q3.zy).rgb*w3.x+texture2D(map,q3.xz).rgb*w3.y+texture2D(map,q3.xy).rgb*w3.z;'); };
  return propios = { lamina: std({ map: lamina, side: T.DoubleSide, roughness: .6 }), panete: std({ map: panete }), cemento: std({ map: cemento, roughness: .72 }), bloque: std({ map: bloque }), murol: std({ map: murol }), corte: std({ map: corte }), dosel, agua: std({ map: turbia, roughness: .2, transparent: true, opacity: .95, normalMap: olas, normalScale: new T.Vector2(.22, .22), envMapIntensity: .8 }), hojas: std({ map: hojas, alphaTest: .45, side: T.DoubleSide }) };
}
/** Obra que además proyecta las texturas de este módulo en metros. */
class Bano extends Obra {
  pieza(g, mat, color, mtx) {
    const e = E[mat]; if (!e) return super.pieza(g, mat, color, mtx); if (g.index) g = g.toNonIndexed(); const an = mat === 'lamina' && g.userData.ancho; if (mtx) g.applyMatrix4(mtx);
    if (!an) { const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const f = i - i % 3, x = Math.abs(n.getX(f) + n.getX(f + 1) + n.getX(f + 2)), y = Math.abs(n.getY(f) + n.getY(f + 1) + n.getY(f + 2)), z = Math.abs(n.getZ(f) + n.getZ(f + 1) + n.getZ(f + 2)), h = y > x && y > z; u[i * 2] = (h || z >= x ? p.getX(i) : p.getZ(i)) / e; u[i * 2 + 1] = (h ? p.getZ(i) : p.getY(i)) / e; } g.setAttribute('uv', new T.BufferAttribute(u, 2)); }
    return super.pieza(g, mat, color, null);
  }
}

// ---------- pisos, piscinas y muros ----------
/** Losa de u0..u1 por v0..v1 con su cara de arriba en y; H son los contornos que se le quitan. */
function losa(o, mat, c, u0, u1, v0, v1, y, esp = 1.6, H = []) {
  const w = u1 - u0, d = v1 - v0; if (!H.length) { o.caja(mat, (u0 + u1) / 2, y - esp, (v0 + v1) / 2, w, esp, d, c, { piso: true }); return; }
  const s = new T.Shape([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([a, b]) => new T.Vector2(a, -b))); for (const P of H) s.holes.push(new T.Path(P.map(([a, b]) => new T.Vector2(a, -b)))); o.pieza(new T.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false }).rotateX(-Math.PI / 2), mat, c, o.m(0, y - esp, 0));
  const n = Math.ceil(d / .4), h = d / n; for (let i = 0; i < n; i++) { const v = v0 + (i + .5) * h; let a = u0; const X = []; for (const P of H) for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length]; if (p[1] > v !== q[1] > v) X.push(p[0] + (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1])); } X.sort((p, q) => p - q); for (let k = 0; k < X.length; k += 2) { if (X[k] > a) o.piso((a + X[k]) / 2, v, X[k] - a, h + .02, y); a = X[k + 1]; } if (u1 > a) o.piso((a + u1) / 2, v, u1 - a, h + .02, y); }
}
/** Bordillo, fondo, agua y choques: se entra y se sale por los escalones, no trepando la pared. */
function piscina(o, q, gradas) {
  const { P, y, e, agua, borde } = q, F = crecer(P, e), forma = (A, B) => { const s = new T.Shape(A.map(([a, b]) => new T.Vector2(a, -b))); if (B) s.holes.push(new T.Path(B.map(([a, b]) => new T.Vector2(a, -b)))); return s; };
  o.pieza(new T.ExtrudeGeometry(forma(F, P), { depth: BORDE + 1.2, bevelEnabled: false }).rotateX(-Math.PI / 2), 'cemento', borde, o.m(0, y - 1.2, 0));
  o.pieza(new T.ShapeGeometry(forma(P)).rotateX(-Math.PI / 2), 'cemento', 0x8a6a3a, o.m(0, y + HONDO, 0)); o.pieza(new T.ShapeGeometry(forma(P)).rotateX(-Math.PI / 2), 'agua', agua, o.m(0, y + AGUA, 0));
  P.forEach((p, i) => { const r = P[(i + 1) % P.length], G = F[i], H = F[(i + 1) % P.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]), ry = -Math.atan2(r[1] - p[1], r[0] - p[0]), cx = (p[0] + r[0] + G[0] + H[0]) / 4, cz = (p[1] + r[1] + G[1] + H[1]) / 4; o.piso(cx, cz, l + (P.length > 6 ? .5 : e * 2), e, y + BORDE, ry); o.choque(cx, cz, l + .1, e, y - 1.6, y + .1, ry); });
  const us = P.map(p => p[0]), vs = P.map(p => p[1]); o.piso((Math.min(...us) + Math.max(...us)) / 2, (Math.min(...vs) + Math.max(...vs)) / 2, Math.max(...us) - Math.min(...us) + .3, Math.max(...vs) - Math.min(...vs) + .3, y + HONDO);
  for (const [u, v, a, w] of gradas) for (const [k, h] of [[.3, -.1], [.95, -.5]]) o.caja('cemento', u + Math.sin(a) * k, y + HONDO, v + Math.cos(a) * k, w, h - HONDO, .7, borde, { ry: a, piso: true }); // a: hacia dónde bajan
}
/** Escalera de n peldaños que va de (u0,y0) a (u1,y1). */
function escalera(o, mat, c, u0, u1, v0, v1, y0, y1, n, base = 1.2) { for (let i = 0; i < n; i++) { const h = y0 + (y1 - y0) * (i + 1) / n, w = (u1 - u0) / n; o.caja(mat, u0 + w * (i + .5), h - base, (v0 + v1) / 2, Math.abs(w) + .02, base, v1 - v0, c, { piso: true }); if (i) o.choque(u0 + w * (i + .5), (v0 + v1) / 2, Math.abs(w), v1 - v0, h - base, y0 + (y1 - y0) * i / n + .25); } } // el choque impide meterse por el costado
/** Lámina ondulada: plano inclinado de v0 (alto y0) a v1 (alto y1), con canto. */
function lamina(o, u0, u1, v0, v1, y0, y1, c) { const L = Math.hypot(v1 - v0, y1 - y0), rx = -Math.atan2(y1 - y0, v1 - v0), g = new T.BoxGeometry(u1 - u0, .05, L), t = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < t.count; i++) t.setXY(i, p.getX(i) / E.lamina, p.getZ(i) / 4); g.userData.ancho = 1; const q = g.toNonIndexed(); q.userData.ancho = 1; o.pieza(q, 'lamina', c, o.m((u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2, 0, rx)); }
/** Fila de vestieres: zócalo de piedra, muro amarillo que baja escalonado entre vanos, interior oscuro. dir: hacia dónde mira (+1 = +v). */
function vestieres(o, u0, u1, frente, fondo, y, techo) {
  const d = Math.sign(frente - fondo), n = Math.round((u1 - u0) / 1.8), w = (u1 - u0) / n, AM = 0xd9962f, m = (frente + fondo) / 2, z = Math.abs(frente - fondo), f = frente - d * .1;
  o.caja('panete', (u0 + u1) / 2, y, fondo + d * .08, u1 - u0, 2.5, .16, 0x8a6430); o.caja('liso', (u0 + u1) / 2, y + .02, m, u1 - u0 - .2, .03, z, 0x2a211b); o.caja('liso', (u0 + u1) / 2, y + .1, fondo + d * .2, u1 - u0, 2.2, .03, 0x4a3826);
  for (let i = 0; i <= n; i++) { const u = u0 + i * w, fin = i === 0 || i === n; o.caja('panete', u + (i ? i === n ? -.07 : 0 : .07), y, m, .14, fin ? 2.45 : 1.95, z, fin ? AM : 0xa8762c); if (fin) o.caja('piedra', u + (i ? .02 : -.02), y, m, .16, .7, z + .04, 0x77736c); }
  for (let i = 0; i < n; i++) { const a = u0 + i * w, l = w - .8, c = a + l / 2; o.caja('piedra', c, y, frente - d * .08, l, .7, .24, 0x8a867e); o.caja('panete', c, y + .7, f, l, .75, .16, AM); o.caja('panete', a + l * .16, y + 1.45, f, l * .32, 1, .16, AM); o.caja('panete', a + l * .88, y + 1.45, f, l * .24, 1, .16, AM); o.caja('panete', a + l * .42, y + 1.45, f, l * .2, .3, .16, AM); }
  o.caja('madera', (u0 + u1) / 2, y + 2.38, f, u1 - u0, .1, .12, 0x5a4a3a); o.choque((u0 + u1) / 2, m, u1 - u0, z, y - .5, y + 2.8); lamina(o, u0 - .3, u1 + .3, Math.min(fondo - d * .2, frente + d * .75), Math.max(fondo - d * .2, frente + d * .75), y + (d > 0 ? 2.85 : 2.42), y + (d > 0 ? 2.42 : 2.85), techo);
}
/** Casa sencilla de cajas: bloque a la vista o pañete, losas, ventanas por las caras que se piden (n,s,e,o). */
function casa(o, u0, u1, v0, v1, y, pisos, mat, c, techo, caras = 'nseo', base = 3) {
  const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, w = u1 - u0, d = v1 - v0, H = pisos * 2.6; o.caja(mat, cu, y - base, cv, w, H + base, d, c, { choca: true }); const losac = mat === 'bloque' ? 0xa5a39c : c;
  for (let p = 1; p <= pisos; p++) o.caja('cemento', cu, y + p * 2.6 - .24, cv, w + .14, .26, d + .14, losac); if (mat === 'bloque') for (const a of [u0, u1]) for (const b of [v0, v1]) o.caja('cemento', a, y - base, b, .32, H + base, .32, 0xb0aea6);
  for (const k of caras) { const largo = k === 'n' || k === 's' ? w : d, n = Math.max(1, Math.round(largo / 3)); for (let p = 0; p < pisos; p++) for (let i = 0; i < n; i++) { const t = -largo / 2 + (i + .5) * largo / n, x = k === 'e' ? u1 : k === 'o' ? u0 : cu + t, z = k === 's' ? v1 : k === 'n' ? v0 : cv + t, ry = k === 'e' || k === 'o' ? Math.PI / 2 : 0, h = y + p * 2.6; if (azar(i + p * 7, Math.round(u0 * 3), k.charCodeAt(0)) < .16) continue; o.caja('liso', x, h + .85, z, 1.4, 1.2, .1, mat === 'bloque' ? 0xd2cfc6 : 0x6a5a4a, { ry }); o.caja('vidrio', x, h + .92, z, 1.24, 1.06, .14, 0x39464c, { ry }); o.caja('liso', x, h + .92, z, .05, 1.06, .17, 0xd2cfc6, { ry }); } }
  if (techo != null) lamina(o, u0 - .5, u1 + .5, v0 - .5, v1 + .5, y + H + .55, y + H + .12, techo); else for (const a of [u0, u1]) for (const b of [v0, v1]) o.cil('metal', a, y + H, b, .02, .02, .9, 0x6a4a38, 5);
}
/** Corte de roca y tierra: cinta vertical que sube desde y hasta el terreno. P va con la ladera a su izquierda. */
function talud(o, P, y, c, tumba = 1.5) {
  const Q = []; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [e, f] = P[i + 1], l = Math.hypot(e - a, f - b), n = Math.ceil(l / .8); for (let k = 0; k < n + (i + 2 === P.length ? 1 : 0); k++) Q.push([a + (e - a) * k / n, b + (f - b) * k / n, (f - b) / l, -(e - a) / l]); o.choque((a + e) / 2, (b + f) / 2, l, .5, y - 1, y + 2.4, -Math.atan2(f - b, e - a)); }
  const F = 7, pos = [], idx = [], alto = (u, v) => o.M.altura(...o.aMundo(u, v)) - o.y;
  Q.forEach(([u, v, nu, nv]) => { const s = -1, t0 = Math.max(y + .6, alto(u + s * nu * (tumba + 1.4), v + s * nv * (tumba + 1.4)) + .1); for (let j = 0; j <= F; j++) { const k = j / F, r = ((ruido(u * .8 + 60, k * 4 + v * .8 + 40) - .5) * 1.5 + (ruido(u * 2.3 + 20, k * 9 + v * 2.3 + 40) - .5) * .6) * (j ? 1 : 0), d = (j === F ? tumba + 1.7 : k * tumba) + r * .8; pos.push(u - nu * d, y - .3 + (t0 - y + .3) * Math.min(1, k * 1.08) + (j < F ? r * .3 : 0), v - nv * d); } });
  for (let i = 0; i + 1 < Q.length; i++) for (let j = 0; j < F; j++) { const a = i * (F + 1) + j, b = a + F + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(pos.length / 3 * 2, 2)); g.setIndex(idx); g.computeVertexNormals(); o.pieza(g, 'corte', c);
}
const piedra = (o, x, y, z, e, c, s) => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = .8 + .3 * ruido(X * 1.7 + s * 5 + 90, Z * 1.7 + Y * 2 + 90); p.setXYZ(i, X * k * e, Y * k * e * .72, Z * k * e * .85); } g.computeVertexNormals(); o.pieza(g, 'roca', c, o.m(x, y, z, s * 1.7)); };
const banco = (o, u, v, y, ry = 0) => { const C = 0x2f6e5a, q = (a, b) => [u + Math.cos(ry) * a + Math.sin(ry) * b, v - Math.sin(ry) * a + Math.cos(ry) * b]; for (let i = 0; i < 3; i++) o.caja('madera', ...[q(0, -.16 + i * .16)].flatMap(([a, b]) => [a, y + .42, b]), 1.9, .05, .14, C, { ry }); for (const h of [.62, .8]) { const [a, b] = q(0, -.28); o.caja('madera', a, y + h, b, 1.9, .12, .04, C, { ry }); } for (const s of [-.8, .8]) { const [a, b] = q(s, -.04); o.caja('madera', a, y, b, .08, .42, .44, 0x25584a, { ry }); } o.choque(u, v, 1.9, .5, y, y + .8, ry); };
const caneca = (o, u, v, y) => { o.cil('liso', u, y, v, .24, .28, .8, 0x2e6b62, 12, { choca: true }); o.cil('liso', u, y + .8, v, .3, .3, .06, 0x1f4a44, 12); };
/** Gente en traje de baño, fija: 'agua' (del pecho para arriba), 'borde' (sentada) o 'pie'. */
function banista(o, u, y, v, a, s, pose) {
  const P = [0xa8714a, 0x94603d, 0xb98258, 0x855235][s % 4], tr = [0x1f3f7a, 0xb02a3a, 0x20242c, 0x2a8a94, 0xd8702a, 0x5a2a6a][s % 6], mujer = azar(s, 3) > .5, q = (x, z) => [u + Math.cos(a) * x + Math.sin(a) * z, v - Math.sin(a) * x + Math.cos(a) * z], e = (x, h, z, r, c, esc, x2 = {}) => { const [m, n] = q(x, z); o.esfera('liso', m, y + h, n, r, c, { seg: 7, seg2: 5, esc, ry: a, ...x2 }); };
  const cad = pose === 'borde' ? .12 : .92, T0 = pose === 'agua' ? -.26 : cad; // altura de la cadera o, en el agua, del pecho
  if (pose !== 'agua') { e(0, T0 - .02, 0, .19, tr, [1.08, .85, .85]); e(0, T0 + .22, 0, .16, mujer ? tr : P, [.95, 1.25, .7]); }
  e(0, T0 + .41, 0, .19, mujer ? tr : P, [1.04, .95, .62], { seg: 10, seg2: 7 }); e(0, T0 + .54, 0, .19, P, [1.22, .42, .56], { seg: 10 }); { const [m, n] = q(0, 0); o.cil('liso', m, y + T0 + .56, n, .06, .052, .12, P, 6, { abierto: true }); } e(0, T0 + .76, .01, .11, P, [.92, 1.15, 1], { seg: 9, seg2: 7 }); e(0, T0 + .79, -.02, .118, 0x15110f, [.98, 1.06, .98], { media: true, seg: 9 }); for (const k of [-1, 1]) e(k * .04, T0 + .775, .105, .013, 0x120d0a, [1, 1, 1], { seg: 4, seg2: 3 }); if (pose !== 'borde') o.choque(u, v, .3, .3, y - 1, y + 1.5); if (mujer) e(0, T0 + .66, -.09, .08, 0x15110f, [1, 1.9, .6]);
  const palo = (A, B, r0, r1, c = P) => { const [ax, az] = q(A[0], A[2]), [bx, bz] = q(B[0], B[2]), d = new T.Vector3(bx - ax, B[1] - A[1], bz - az), g = new T.CylinderGeometry(r1, r0, d.length(), 6, 1, true); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); o.pieza(g, 'liso', c, o.m((ax + bx) / 2, y + T0 + (A[1] + B[1]) / 2, (az + bz) / 2)); };
  for (const k of [-1, 1]) { const m = [k * (pose === 'agua' ? .32 : .28), pose === 'agua' ? .22 : .3, pose === 'agua' ? .1 : 0]; palo([k * .205, .55, 0], m, .055, .042); palo(m, pose === 'pie' ? [k * .27, .04, .05] : pose === 'agua' ? [k * .24, .12, .36] : [k * .2, .08, .24], .042, .034); if (pose === 'pie') { palo([k * .09, 0, 0], [k * .1, -.45, .01], .09, .06); palo([k * .1, -.45, .01], [k * .1, -.9, 0], .06, .04); e(k * .1, .04, .05, .06, P, [.8, .6, 1.8]); } if (pose === 'borde') { palo([k * .09, 0, .05], [k * .1, .02, .45], .09, .06); palo([k * .1, .02, .45], [k * .1, -.42, .5], .06, .04); } }
}

// ---------- vegetación de las laderas ----------
/** Copas de tarjetas con hojas recortadas y luz de esfera. copas: [x,y,z,r,ry]; troncos: [x0,y0,z0,x1,y1,z1,r]. */
function planta(copas, troncos, n, tam, s) {
  const P = [], N = [], U = [], C = [], v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  for (let i = 0; i < n; i++) { const [cx, cy, cz, r, ry] = copas[i % copas.length], t = azar(i, s, 1) * 6.283, k = azar(i, s, 2) * 1.8 - .8, h = Math.sqrt(1 - Math.min(1, k * k)), q = .78 + azar(i, s, 3) * .24; v.set(Math.cos(t) * h, k, Math.sin(t) * h); a.set(azar(i, s, 4) - .5, azar(i, s, 5) - .5, azar(i, s, 6) - .5).cross(v).normalize(); b.crossVectors(v, a).addScaledVector(v, (azar(i, s, 7) - .5) * 1.4).normalize(); const e = tam * (.75 + azar(i, s, 8) * .5), l = .62 + .38 * (k * .5 + .5) + azar(i, s, 9) * .12, x = cx + v.x * r * q, y = cy + v.y * ry * q, z = cz + v.z * r * q; const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; v.y += .4; v.normalize(); for (const j of [0, 1, 2, 0, 2, 3]) { const [f, g] = K[j]; P.push(x + (a.x * f + b.x * g) * e, y + (a.y * f + b.y * g) * e, z + (a.z * f + b.z * g) * e); N.push(v.x, v.y, v.z); U.push(.5 + f * .43, .5 + g * .43); C.push(l, l, l); } }
  const solido = (g, c) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, m = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(m.getX(i), m.getY(i), m.getZ(i)); U.push(.02, .98); C.push(...c); } };
  for (const [x, y, z, r, ry] of copas.slice(0, troncos.length ? 2 : 1)) solido(new T.IcosahedronGeometry(1, 0).scale(r * .42, ry * .4, r * .42).translate(x, y, z), [.34, .36, .27]);
  for (const [x0, y0, z0, x1, y1, z1, r] of troncos) { const d = new T.Vector3(x1 - x0, y1 - y0, z1 - z0), l = d.length(); solido(new T.CylinderGeometry(r * .5, r, l, 4, 1, true).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), [2.6, 1.05, 2.3]); }
  const g = new T.BufferGeometry(); for (const [k, q, m] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(q, m)); return g;
}
function laderas(o, G, mat) {
  const M = o.M, geo = {
    arbol: planta([[0, 3.9, 0, 1.5, 1.2], [1, 3.1, .4, 1.2, .95], [-.9, 3.2, .6, 1.25, 1], [.1, 2.9, -1, 1.2, .9]], [[0, -.4, 0, .1, 2.8, 0, .2], [0, 2, 0, .8, 3, .3, .1], [0, 1.9, 0, -.8, 3, .5, .1]], 30, .95, 3),
    alto: planta([[0, 12, 0, 1.3, 1.9], [.9, 9.7, .3, 1.5, 1.5], [-.9, 8.4, .5, 1.5, 1.4], [.2, 6.9, -.9, 1.6, 1.3]], [[0, -.5, 0, .3, 7, .1, .3], [.3, 7, .1, 0, 11.6, 0, .16], [.1, 5.5, 0, -.8, 8, .4, .1]], 32, 1.15, 5),
    mata: planta([[0, .7, 0, 1, .75], [.7, .5, .4, .75, .55]], [], 13, .66, 7),
  }, L = { arbol: [], alto: [], mata: [] };
  // dosel: el matorral cerrado de las laderas es una sola superficie de copas; desaparece junto a lo construido y al camino
  const ZONAS = [[-52.8, -45, 1.5, 21.6], [-45, -41, 1.9, 21.6], [-41, -37, 2.3, 21.6], [-37, -35, 3, 17.4], [-35, -33, 3.6, 17.4], [-33, -30.4, 4.3, 17.4], [-30.2, 5, -11.6, 18.4], [5, 27, -11.4, 21.6], [12, 27, -16, 5], [26, 80, -40, 60], [-29.4, -12.6, -11.9, 0]];
  const claro = (u, v) => { let d = 99; for (const [a, b, c, e] of ZONAS) d = Math.min(d, Math.hypot(Math.max(a - u, 0, u - b), Math.max(c - v, 0, v - e))); const w = M.via(...o.aMundo(u, v)); if (w) d = Math.min(d, w.d - w.w - .1); return Math.max(0, Math.min(d, 20)); };
  const copa = (u, v, L, s) => { const a = Math.floor(u / L), b = Math.floor(v / L); let m = 0; for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const x = (i + .15 + azar(i, j, s) * .7) * L, z = (j + .15 + azar(i, j, s + 1) * .7) * L, k = 1 - ((u - x) ** 2 + (v - z) ** 2) / (L * L * .75); if (k > 0) m = Math.max(m, Math.sqrt(k) * (.45 + azar(i, j, s + 2) * .55)); } return m; };
  const alza = (u, v, d) => { const k = limitar(d / .6, 0, 1), lejos = limitar((d - 3) / 14, 0, 1), g = copa(u, v, 5.6, 31), p = copa(u, v, 3.1, 41); return [k * (.15 + (.8 + lejos * 2.6) * g + (1.35 + lejos * .6) * p) + (1 - k) * .2, g * .5 + p * .5]; };
  { const nu = 140, nv = 146, U0 = -128, V0 = -78, du = 158 / nu, dv = 174 / nv, P = [], C = [], T2 = [], I = [], F = [], a = new T.Color(0x3f5526), b = new T.Color(0x8a9650), c = new T.Color();
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = U0 + (i + (azar(i, j, 5) - .5) * .5) * du, v = V0 + (j + (azar(i, j, 6) - .5) * .5) * dv, [x, z] = o.aMundo(u, v), d = Math.min(claro(u, v), (u - U0) / 4, (v - V0) / 4, (V0 + 174 - v) / 4), [h, k] = alza(u, v, d), w = M.via(x, z), y = M.altura(x, z) - o.y + (w && w.d < w.w + .7 ? (w.d - w.w - .3) * .9 : h); P.push(u, y, v); T2.push(0, 0); F.push(d); const t = ruido(u / 13 + 40, v / 13 + 80); c.copy(a).lerp(b, t * .55 + azar(Math.floor(u / 2.6), Math.floor(v / 2.6), 9) * .3).multiplyScalar(.2 + k * k * 2.5); C.push(c.r, c.g, c.b); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const p = j * (nu + 1) + i, q = p + 1, r = p + nu + 1, s = r + 1; if (Math.max(F[p], F[q], F[r], F[s]) > .02) I.push(p, r, q, q, r, s); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(T2, 2)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new T.Mesh(g, propios.dosel); m.castShadow = m.receiveShadow = true; m.name = 'dosel'; G.add(m); L.dosel = I.length / 3; }
  // matas y árboles que rompen la silueta del dosel; más juntos cerca de las piscinas
  const paso = 3.1; for (let i = -41; i <= 9; i++) for (let j = -24; j <= 29; j++) {
    const u = (i + azar(i, j, 71) - .5) * paso, v = (j + azar(i, j, 72) - .5) * paso, p = azar(i, j, 73), t = azar(i, j, 74), d = claro(u, v); if (d < .7) continue; const lejos = Math.abs(v - 4) > 44 || u < -92; if (p > (d < 5 ? .66 : lejos ? .14 : .36)) continue;
    const [x, z] = o.aMundo(u, v), k = d > 6 && t < .2 ? 'arbol' : 'mata', h = M.altura(x, z) - o.y, [a] = alza(u, v, d), e = k === 'mata' ? Math.min(.55 + d * .16, 1.1) + p * .8 : .75 + t * 2.2; L[k].push([u, k === 'mata' ? h + Math.max(0, a - .75) : h - .1, v, e, t * 40, (p * 7 + t * 3) % 1]); if (k === 'arbol' && Math.abs(u) < 60) o.choque(u, v, .5, .5, h - 1, h + 3);
  }
  // los pocos árboles altos del vértice de la cañada
  for (const [u, v, e] of [[-72, 9, 1.05], [-75, 6.5, .85], [-78, 12, 1.2], [-86, -3, .7], [-70, 13.5, .7], [-96, 22, .9]]) L.alto.push([u, M.altura(...o.aMundo(u, v)) - o.y - .2, v, e, u, azar(u, 4)]);
  // matorral que cuelga del corte de roca
  for (let i = 0; i < 46; i++) { const u = -30 + i * .95, v = u > -12.6 ? -12.4 - azar(i, 2) * 1.2 : -11.2 - azar(i, 2) * 1.4, [x, z] = o.aMundo(u, v); if (u < 12.4) L.mata.push([u, M.altura(x, z) - o.y - .3, v, .5 + azar(i, 3) * .6, i, azar(i, 4)]); }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), c = new T.Color(), tono = [0x5c743a, 0x6a8040, 0x788b46, 0x93a052, 0x536b38]; let tri = L.dosel; delete L.dosel;
  for (const k in L) { const I = new T.InstancedMesh(geo[k], mat, L[k].length); L[k].forEach(([u, y, v, e, r, t], i) => { I.setMatrixAt(i, m4.compose(new T.Vector3(u, y, v), q.setFromAxisAngle(Y, r), new T.Vector3(e, e * (.85 + t * .3), e))); I.setColorAt(i, c.set(tono[Math.floor(t * 5)])); }); I.castShadow = I.receiveShadow = true; I.name = k; G.add(I); tri += geo[k].attributes.position.count / 3 * L[k].length; }
  return tri;
}

export function* termales(M, mats, y, X, extra, escena) {
  const mio = materiales(mats), o = new Bano({ ...mats, ...mio }, M, S.termales.x, Y0, S.termales.z, GIRO), L = [], q = PISCINAS, R = marco(), OX = 0xb0774a, CEM = 0xa8a49a, CREMA = 0xd8bc8c, medio = p => crecer(p.P, p.e / 2);
  X.enTermal = (x, z) => { const dx = x - R.x, dz = z - R.z, u = dx * R.c - dz * R.s, v = dx * R.s + dz * R.c; return Object.values(q).some(p => dentroDe(p.P, u, v)) || CHICAS.some(([a, b, w, d]) => Math.abs(u - a) < w / 2 && Math.abs(v - b) < d / 2); };
  yield;
  // ---------- pisos ----------
  losa(o, 'cemento', 0xb09c84, -12.6, 14, -10.8, -5.55, 0); losa(o, 'cemento', 0xc9b08a, -12.6, -6.4, -5.55, 1.2, 0); losa(o, 'cemento', 0xa8623a, -6.4, 14, .75, 5.3, 0); losa(o, 'cemento', 0xc9b08a, -12.6, -6.4, 1.2, 5.3, 0); losa(o, 'cemento', OX, 13, 14, -5.55, .75, 0);
  losa(o, 'cemento', 0xc4a47c, -29.4, -12.6, -9.8, 5.3, N1, 1.9, [medio(q.ovalada)]); losa(o, 'cemento', CREMA, -29.4, -15.4, 9.4, 17.4, N1, 1.9, [medio(q.s1)]); losa(o, 'cemento', CREMA, -15.4, 5, 9.4, 17.4, 0, 1.9, [medio(q.s2)]);
  losa(o, 'adoquin', 0xc9b99e, -29.4, -15.4, 7.1, 9.4, N1, 1.9); losa(o, 'adoquin', 0xc9b99e, -15.4, 5, 7.1, 9.4, 0, 1.9); losa(o, 'cemento', CREMA, -53, -37.8, 5, 20.8, N3, 1.9, [medio(q.s3)]);
  for (let u = 5; u < 34; u++) o.piso(u + .5, 8.4, 1.02, 2.6, rampa(u + .5)); { const l = Math.hypot(29, 6.2); o.caja('adoquin', 19.5, -3.1 - 1.8, 8.4, l, 1.8, 2.6, 0xc9b99e, { rz: -Math.atan2(6.2, 29) }); o.caja('cemento', 19.5, -3.1 - 1.7, 9.8, l, 2, .22, CEM, { rz: -Math.atan2(6.2, 29) }); }
  // desniveles entre terrazas
  for (const [v0, v1] of [[-10, .1], [2.5, 5.3]]) o.choque(-12.75, (v0 + v1) / 2, .3, v1 - v0, -2, N1); escalera(o, 'cemento', 0xb99a74, -10.8, -12.62, .1, 2.5, 0, N1, 3); o.choque(-15.55, 13.4, .3, 8, -2, N1); escalera(o, 'adoquin', 0xb9a98e, -13.6, -15.42, 7.2, 9.4, 0, N1, 3); escalera(o, 'cemento', 0xb0a48c, -29.4, -37.8, 7.2, 9.3, N1, N3, 16, 2.4);
  for (const v of [7.05, 9.45]) { const D = N3 - N1, l = Math.hypot(8.4, D); o.caja('cemento', -33.6, (N1 + N3) / 2 - 1.3, v, l, 1.9, .2, CEM, { rz: -Math.atan2(D, 8.4) }); for (let i = 0; i < 4; i++) o.choque(-30.4 - i * 2.1, v, 2.1, .2, N1 + i * D / 4 - 2, N1 + i * D / 4 + 2); }
  // ---------- piscinas ----------
  piscina(o, q.larga, [[-6, -3.9, Math.PI / 2, 1.9], [13, -.4, -Math.PI / 2, 1.7]]); piscina(o, q.ovalada, [[-18.7, -6.3, 0, 2]]); piscina(o, q.s1, [[-20, 10.2, 0, 2]]); piscina(o, q.s2, [[-9, 10.6, 0, 2]]); piscina(o, q.s3, [[-42.9, 6.5, 0, 1.6]]);
  for (const [i, [u, v, w, d]] of CHICAS.entries()) { for (const s of [-1, 1]) { o.caja('cemento', u + s * (w / 2 + .11), 0, v, .22, .5, d + .44, 0xc08a58, { piso: true }); o.caja('cemento', u, 0, v + s * (d / 2 + .11), w, .5, .22, 0xc08a58, { piso: true }); } o.pieza(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), 'agua', i % 2 ? 0xa8904e : 0xb08444, o.m(u, .4, v)); }
  yield;
  // ---------- orilla norte ----------
  vestieres(o, -8, 12.6, -7.7, -10.2, 0, 0x9a968e); vestieres(o, -25, -13.4, 2.6, 4.9, N1, 0x7c857c); vestieres(o, -12.3, -8.7, 2.8, 4.9, 0, 0x7c857c);
  // muro crema junto al andén y, detrás, la cubierta de lámina blanca que asoma por encima (así se ve en la foto)
  o.caja('panete', 3.5, 0, 2.98, 20, 2.45, .18, 0xfff2d2); o.caja('panete', 3.5, 0, 5.1, 20, 3.2, .18, 0xe2dccc); for (const u of [-6.42, 13.42]) o.caja('panete', u, 0, 4.04, .16, 2.55, 2.1, 0xdfe4e2); o.choque(3.5, 4.04, 20, 2.3, -1, 2.9); o.caja('panete', 3.5, 2.4, 2.98, 20.1, .1, .28, 0xf4f0e4); o.caja('panete', 3.5, 0, 2.88, 20, .35, .04, 0xc09a72); for (let i = 0; i <= 8; i++) o.caja('panete', -6.4 + i * 2.475, 0, 2.87, .2, 2.42, .06, 0xfff2d2);
  for (let i = 0; i < 5; i++) lamina(o, -6.8 + i * 4.1, -2.62 + i * 4.1, 2.72, 5.45, 2.6 + (i % 2) * .05, 3.45 + (i % 2) * .05, 0xf6f6f2);
  for (let i = 0; i < 6; i++) banco(o, -4.9 + i * 3.2, 2.5, 0, Math.PI); for (const u of [-7.4, 4.3, 12.9]) caneca(o, u, -7.1, 0); caneca(o, -26.4, -7.4, N1); banco(o, -26.8, -3, N1, Math.PI / 2);
  { const m = letrero('BALNEARIO\nAGUAS TERMALES', 2.1, .78, '#2E6E68', '#f4f0df'); m.position.set(-8.58, 1.6, 3.85); m.rotation.y = Math.PI / 2; L.push(m); }
  talud(o, [[14, -10.75], [-12.4, -10.75]], 0, 0x6f6a40, 1.1); talud(o, [[-12.4, -10.6], [-13.2, -9.5], [-20, -9.3], [-26.5, -9.6], [-29.2, -7.6], [-29.5, -2], [-29.4, 5]], N1, 0x8f6f4c, 1.6);
  for (let i = 0; i < 42; i++) { const a = azar(i, 1) * 6.28, r = azar(i, 2) * 2.5, e = .22 + azar(i, 3) * .42; piedra(o, -26.8 + Math.cos(a) * r * .9, N1 + (1 - r / 2.5) * 1.4 * azar(i, 4) + e * .3, -6.6 + Math.sin(a) * r * .8, e, [0xcfc3a8, 0xc2b494, 0xdad0b8][i % 3], i); } o.choque(-26.8, -6.6, 3.2, 3, N1 - 1, N1 + 2);
  // rellano de la cabecera este, con peldaños al andén, y la casa gris detrás
  losa(o, 'cemento', 0xb8a48a, 14, 18.6, -4.2, 1.1, 1.1, 4.5); losa(o, 'cemento', 0xb8a48a, 15.4, 18.6, 1.1, 4.4, 1.1, 4.5); escalera(o, 'cemento', 0xb0855c, 14, 15.42, 1.1, 3.1, 0, 1.1, 3); o.caja('cemento', 14.7, 0, 3.75, 1.4, 1.1, 1.3, 0xb0a48c, { piso: true, choca: true }); o.choque(14.25, -1.6, .3, 5.2, -2, 1.1); o.caja('cemento', 17, 0, 4.5, 3.2, 1.9, .2, 0xa8a49a, { choca: true });
  casa(o, 13.6, 25, -14, -4.3, 0, 3, 'bloque', 0x9a9a96, 0x8a8c88, 'nseo', 4); casa(o, 18.6, 25, -4.3, 4.2, 0, 2, 'bloque', 0x9a9a96, 0x9a9c98, 'se', 5); o.caja('madera', 18.55, 1.1, -1.6, .1, 2.05, .95, 0x4a3a30); o.caja('madera', 13.55, 0, -7, .1, 2.05, .95, 0x35584e);
  // ---------- quebrada ----------
  const W = 0x9aa098, ag = 0x3c4234, canal = (u0, v0, u1, v1, h, tn, ts) => { const l = Math.hypot(u1 - u0, v1 - v0), a = -Math.atan2(v1 - v0, u1 - u0), cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; o.caja('cemento', cu, h - .5, cv, l, .5, 1.7, 0x5a5c50, { ry: a, piso: true }); o.pieza(new T.PlaneGeometry(l, 1.6).rotateX(-Math.PI / 2), 'agua', ag, o.m(cu, h + .22, cv, a)); for (const [s, t] of [[-1, tn], [1, ts]]) { const x = cu + Math.sin(a) * s * .92, z = cv + Math.cos(a) * s * .92; o.caja('cemento', x, h - .6, z, l + .1, t - h + .6, .24, W, { ry: a }); if (t < N3 + 2) o.choque(x, z, l, .24, h - 1, t > 0 || h < -2.2 ? t + .6 : t, a); } };
  const salto = (u, v, h0, h1, a = 0) => { o.pieza(new T.PlaneGeometry(1.7, h0 - h1 + .1).rotateY(Math.PI / 2), 'agua', 0xc9c8b4, o.m(u + .06, (h0 + h1) / 2 + .2, v, a)); o.pieza(new T.PlaneGeometry(1, 1.5).rotateX(-Math.PI / 2), 'agua', 0xb8b8a4, o.m(u + .55, h1 + .235, v, a)); };
  canal(-54, 2.6, -45, 3, 5.6, N3 + .5, N3 + .45); canal(-45, 3, -37.6, 3.9, 5.6, N3 + .5, N3 + .45); canal(-37.6, 3.9, -33, 5.2, 3.4, 5.6, 5.2); canal(-33, 5.2, -29.2, 6.18, 1.2, 3.6, 3); canal(-29.2, 6.18, -13, 6.18, N1 - 1.2, N1 + .45, N1 + .45); canal(-13, 6.18, -8.4, 6.18, -1.2, .45, .45); canal(-8.4, 6.18, -6.2, 6.18, -1.2, -.05, -.05); canal(-6.2, 6.18, 14, 6.18, -1.2, .45, .45);
  salto(-37.6, 3.9, 5.6, 3.4, -.25); salto(-33, 5.2, 3.4, 1.2, -.25); salto(-29.2, 6.18, 1.2, N1 - 1.2); salto(-13, 6.18, N1 - 1.2, -1.2); for (let u = 14; u < 34; u += 2.5) { const h = rampa(u + 2.5) - 1.2, t = rampa(u + 1.2) + .4; canal(u, 6.18, u + 2.5, 6.18, h, t, t); salto(u, 6.18, rampa(u) - 1.2, h); }
  o.caja('cemento', -7.3, -.16, 6.18, 2, .18, 2.3, 0xb0a894, { piso: true }); for (const s of [-1, 1]) { o.caja('metal', -7.3 + s * .98, .85, 6.18, .05, .05, 2.2, 0x2e6e68); for (const k of [-1, 0, 1]) o.cil('metal', -7.3 + s * .98, 0, 6.18 + k * 1.05, .025, .025, .88, 0x2e6e68, 6); o.choque(-7.3 + s * 1.02, 6.18, .1, 2.2, -1, 1); }
  yield;
  // ---------- orilla sur: muro largo de ladrillo, vestieres claros y edificios ----------
  const LAD = 0xb9835f; o.caja('murol', -22.4, N1 - 1.8, 17.5, 14, 3.9, .22, LAD); o.choque(-22.4, 17.5, 14, .3, 0, N1 + 2.2); o.caja('murol', -8.3, -1.8, 17.5, 14.2, 3.9, .22, LAD); o.choque(-8.3, 17.5, 14.2, .3, -1, 2.2); o.caja('murol', -29.5, N1 - 1.8, 13.5, .22, 3.9, 8, LAD); o.choque(-29.5, 13.5, .3, 8, 0, N1 + 2.2);
  for (const [u, v, w, d, h] of [[-22.4, 17.5, 14.2, .32, N1 + 2.1], [-8.3, 17.5, 14.3, .32, 2.1], [-29.5, 13.5, .32, 8.2, N1 + 2.1]]) o.caja('cemento', u, h, v, w, .1, d, 0xb0a894);
  for (const [u, v, h, ry] of [[-27.6, 12, N1, Math.PI / 2], [-27.6, 15, N1, Math.PI / 2], [-12, 16.95, 0, Math.PI], [-6, 16.95, 0, Math.PI]]) banco(o, u, v, h, ry);
  casa(o, -1, 4.4, 11.8, 18, 0, 1, 'panete', 0xefece2, 0xf0f0ea, 'no'); for (let i = 0; i < 2; i++) o.caja('madera', -1.04, 0, 13.2 + i * 2.4, .1, 2, .85, 0x3a2a20); casa(o, 5.2, 13.4, 10, 20.5, -1.6, 2, 'panete', 0xd9d4c4, 0x7c857c, 'neo', 3.5);
  casa(o, -52.4, -45, 14.5, 20.6, N3, 2, 'panete', 0xf0eee6, 0xf4f4f0, 'ne'); casa(o, -45, -38, 12.6, 20.6, N3, 1, 'panete', 0xefece2, 0xf4f4f0, 'neo'); casa(o, -52.4, -47.5, 11, 14.5, N3, 1, 'panete', 0xe6e2d6, 0xe8e8e2, 'ne'); casa(o, -37.2, -31, 11.2, 16.6, N3 + .5, 1, 'bloque', 0x9a9a92, 0x77807a, 'neo', 4);
  // primeras casas de La Calera, bajando hacia la calle
  const alt = (u, v) => M.altura(...o.aMundo(u, v)) - Y0; [[37, 46, -6, 4, 2, 'panete', 0xefeae0, 0xf0f0ea], [38, 45, 14, 21, 1, 'murol', 0xb9785a, 0x8e8a82], [50, 58, 13, 21, 2, 'bloque', 0x9a9a96, 0x9a6a4a], [51, 60, -5, 3, 1, 'panete', 0xe2c890, 0x9a5a40]].forEach(([a, b, c, d, n, m, t, r]) => casa(o, a, b, c, d, Math.max(alt(a, c), alt(b, c), alt(a, d), alt(b, d)) + .1, n, m, t, r, 'nseo', 3));
  yield;
  // ---------- gente ----------
  const an = (a, i) => a + (azar(i, 9) - .5) * .9; [[-.6, -3.2, 'larga'], [6.4, -2.2, 'larga'], [-3.8, -1.2, 'larga'], [-2.6, -2.4, 'larga'], [1.2, -.4, 'larga'], [2.2, -.7, 'larga'], [4.6, -3.9, 'larga'], [8.2, -.5, 'larga'], [9.6, -3.4, 'larga'], [-17, -2.2, 'ovalada'], [-20.4, -4.4, 'ovalada'], [-21.2, -1.8, 'ovalada'], [-19, 14, 's1'], [-24, 11.6, 's1'], [-7, 14.8, 's2'], [-11.6, 13, 's2'], [-42.6, 8.6, 's3']].forEach(([u, v, k], i) => banista(o, u, q[k].y + AGUA, v, i * 1.9, i, 'agua'));
  CHICAS.forEach(([u, v, w], i) => { banista(o, u - .5, .32, v + .3, i * 2 + 1, i + 20, 'agua'); banista(o, u + .45, .32, v - .4, i * 2 + 4, i + 27, 'agua'); banista(o, u + (i % 2 ? w / 2 + .1 : -w / 2 - .1), .5, v + .2, i % 2 ? -Math.PI / 2 : Math.PI / 2, i + 33, 'borde'); });
  [[-4.6, .8, .3, Math.PI, 'borde'], [-3.9, .8, .3, Math.PI, 'borde'], [5.8, .8, .3, Math.PI, 'borde'], [6.2, -5.3, .3, 0, 'borde'], [-1.4, -5.3, .3, 0, 'borde'], [-15.6, .6, N1 + .3, Math.PI, 'borde'], [-9.6, -2.6, 0, 1.1, 'pie'], [-7.2, 1.5, 0, 2.6, 'pie'], [2.9, 1.55, 0, 2.9, 'pie'], [-6.2, -6.4, 0, .9, 'pie'], [-9.6, -6.1, 0, -.4, 'pie'], [8.9, -6.5, 0, .4, 'pie'], [-23.8, -7.4, N1, .8, 'pie'], [-12.6, 10, .3, 0, 'borde'], [-16.6, 9.8, N1, -.7, 'pie']].forEach(([u, v, h, a, p], i) => banista(o, u, h, v, an(a, i), i + 41, p));
  const viva = (u, v, a, papel) => X.gente.push([...o.aMundo(u, v), a + GIRO, papel]); [[.6, -6.5, 2.6], [10.6, -6.4, -2.4], [-9.4, 1.6, 2.4], [-14.4, .9, -2.6], [-11.2, 9.9, .2], [3.8, -6.3, .2]].forEach(p => viva(...p, 'bañista')); [[-5.6, 1.9, 2.9], [7.2, 1.7, -2.7], [11.8, 2, -1.9], [-7.4, 3.4, .6], [-6.7, -6.9, 1], [-27.6, -.6, 1.6], [-3.4, 8.2, -1.2], [-18, 8.3, 1.4], [2.6, 10.4, -2]].forEach(p => viva(...p, 'turista'));
  const G = o.fin(); L.forEach(m => G.add(m)); G.children.find(m => m.name === 'agua').castShadow = false;
  for (const [i, [u, v, h, a, op]] of [[-4.6, 2.47, 0, Math.PI, {}], [1.2, 2.47, 0, Math.PI, { sombrero: true }], [8, 2.47, 0, Math.PI, {}], [-26.8, -2.7, N1, Math.PI / 2, {}]].entries()) { const p = crearPersona(mats, i + 71, op); p.position.set(u, h + .05, v); p.rotation.y = a; p.animar(0, 0, 'sentado'); G.add(p); }
  G.userData.triangulos = laderas(o, G, mio.hojas);
  // vapor muy tenue, a ras de agua
  const f = []; for (const [u, v, k] of [[-3, -3, 'larga'], [1, -1.4, 'larga'], [5, -3.4, 'larga'], [9, -1.8, 'larga'], [-20.5, -3.4, 'ovalada'], [-17, -2.4, 'ovalada'], [-21, 13, 's1'], [-9, 13.4, 's2']]) { const [x, z] = o.aMundo(u, v); f.push([x, Y0 + q[k].y + AGUA, z, .13]); } X.vapores.push(crearVapor(escena, f, mats.tx.humo, 6)); return G;
}
