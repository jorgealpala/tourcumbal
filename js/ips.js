// IPS Indígena de Cumbal: sede clínica (oeste de la Carrera 13) y sede administrativa (enfrente), entre las calles 20 y 21.
// Medidas de la imagen aérea y de panoramas de 2014, 2018 y 2024; colores del cerramiento y de la sede administrativa, de 2024.
// Origen local en la esquina NE del cerramiento: x crece al oriente (hacia la calle) y z al sur, a lo largo de la Carrera 13.
import * as T from 'three';
import { azar, rect, aMundo } from './util.js';
import { Obra2, propios, cuadro, lamina, barra, moto, posteLuz, cables } from './cabildo.js';
import { follaje } from './piezas.js';

const O = { x: -231.9, z: -162.2 }, GIRO = -.0959, MARCO = rect(O.x, O.z, 0, 0, GIRO), en = (x, z) => aMundo(MARCO, x, z), PI = Math.PI;
const BL = 0xe9e7df, AZ = 0x5488c4, COB = 0x2c5cc0, VID = 0x2b3036, LAD = 0xbd8068, REJA = 0xa8904e, CONC = 0xb4b0a6, GRIS = 0x8c8a84, TEJA = 0xb07050, HIER = 0x5e8a3a, SEND = 0xb9ae9a, NEG = 0x1c1d20, OSC = 0x4a3b2c;
const PZ = 32.8, G0 = PZ - 2, G1 = PZ + 2, SUBE = .66; // eje del portón y del porche; desnivel entre la calle y el jardín

export function prepararIps(M, y) {
  const [gx, gz] = en(.5, PZ), [cx, cz] = en(-16, 30.5);
  y.ips = M.altura(gx, gz) + SUBE; M.explanada(cx, cz, 22.8, 51.8, GIRO, 4, y.ips); // termina a 4,6 m de las rejas: no toca las calles
  const R = (x0, x1, z0, z1) => M.reservar(...en((x0 + x1) / 2, (z0 + z1) / 2), x1 - x0, z1 - z0, GIRO);
  R(-36.6, 1.2, -1, 58.4); R(-12, 1.2, 58.4, 78.2); // sede clínica y sus dos vecinos del sur
  R(12.3, 34.4, 16.4, 39); R(12.3, 30, 39, 78.2); R(12.3, 24, 1.5, 16.4); // acera de enfrente
  R(1.2, 3.4, PZ - 3.2, PZ + 3.2); R(-34, -2, -44, -11.2); // potrero al otro lado de la Calle 21
}

/** Cara de un edificio: ry es hacia dónde mira; u crece a la derecha de quien la ve desde afuera y f sale del muro. */
function cara(o, cx, cz, ry) {
  const c = Math.cos(ry), s = Math.sin(ry), P = (u, f = 0) => [cx + u * c + f * s, cz - u * s + f * c];
  const K = (mat, u, y, f, w, h, d, col, e = {}) => { const [x, z] = P(u, f); o.caja(mat, x, y, z, w, h, d, col, { ...e, ry: ry + (e.ry || 0) }); };
  const muro = (mat, a, b, y, h, col, vanos = [], esp = .22) => { const m = (a + b) / 2, [x, z] = P(m, -esp / 2); o.muro(mat, x, y, z, b - a, h, esp, col, vanos.map(v => ({ x: v[0] - m, y: v[2] - y, w: v[1], h: v[3], arco: false })), { ry }); };
  const geo = (g, mat, u, y, f, col) => { const [x, z] = P(u, f); o.pieza(g, mat, col, o.m(x, y, z, ry)); };
  const B = (mat, col, a, b, r, n = 4) => { const q = p => { const [x, z] = P(p[0], p[2] || 0); return [x, p[1], z]; }; vara(o, mat, col, q(a), q(b), r, n); };
  return { P, K, muro, geo, B, ry };
}
/** Vidrio hundido, marco resaltado, parteluces y, si se pide, reja de cuadrícula. v = [u, ancho, y, alto]. */
function ventana(F, v, { marco = AZ, a = .12, reja = 0, hojas = 2, perfil = 0xdedcd4, noche = false } = {}) {
  const [u, w, y, h] = v; F.K(noche ? 'vidrio' : 'cristal', u, y, -.16, w, h, .04, noche ? 0x4a4e52 : VID);
  if (a) { for (const s of [-1, 1]) F.K('liso', u + s * (w + a) / 2, y - a, .02, a, h + 2 * a, .2, marco); for (const q of [y - a, y + h]) F.K('liso', u, q, .02, w, a, .2, marco); }
  for (let i = 1; i < hojas; i++) F.K('liso', u - w / 2 + i * w / hojas, y, -.12, .045, h, .04, perfil); F.K('liso', u, y + h * .68, -.12, w, .04, .04, perfil);
  if (reja) { const n = Math.round(w / .24), m = Math.round(h / .3); for (let i = 1; i < n; i++) F.K('metal', u - w / 2 + i * w / n, y, -.04, .018, h, .018, reja); for (let j = 1; j < m; j++) F.K('metal', u, y + j * h / m, -.04, w, .018, .018, reja); }
}
const prisma = (o, mat, col, P, z0, z1) => { const s = new T.Shape(P.map(p => new T.Vector2(...p))); o.pieza(new T.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }), mat, col, o.m(0, 0, z0)); };
/** Capa delgada que sigue el terreno. */
function manto(o, mat, col, x0, x1, z0, z1, alza, paso = 1.4) {
  const nx = Math.max(1, Math.ceil((x1 - x0) / paso)), nz = Math.max(1, Math.ceil((z1 - z0) / paso)), g = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2; p.setXYZ(i, x, o.M.altura(...en(x, z)) - o.y + alza, z); } g.computeVertexNormals(); o.pieza(g, mat, col);
}
/** Emblema de los cabildos: aro blanco con el texto que se lee en 2018, sol de ocho puntas y vara con serpientes. */
function emblema(g, cx, cy, r) {
  const D = (q, c) => { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r * q, 0, 7); g.fill(); }; D(1, '#24508f'); D(.97, '#f3f3ee'); D(.72, '#24508f'); D(.69, '#7fb2d6');
  g.save(); g.translate(cx, cy); g.fillStyle = '#e8d65a'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * PI / 8, q = r * (i % 2 ? .3 : .64); g.lineTo(Math.sin(a) * q, -Math.cos(a) * q); } g.fill();
  g.lineCap = 'round'; g.strokeStyle = '#7d8288'; g.lineWidth = r * .06; g.beginPath(); g.moveTo(0, -r * .5); g.lineTo(0, r * .54); g.stroke(); g.strokeStyle = '#565c63'; g.lineWidth = r * .05; for (const s of [-1, 1]) { g.beginPath(); for (let i = 0; i <= 30; i++) { const t = i / 30; g.lineTo(s * Math.sin(t * PI * 3) * r * .17 * (1 - t * .5), -r * .34 + t * r * .8); } g.stroke(); }
  const t = 'DE LOS CABILDOS INDIGENAS DEL GRAN CUMBAL - CHILES - PANAN Y MAYASQUER'; g.fillStyle = '#1d2c4c'; g.font = `700 ${r * .118}px Bricolage, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...t].forEach((c, i) => { g.save(); g.rotate(-2.9 + 5.8 * i / (t.length - 1)); g.fillText(c, 0, -r * .845); g.restore(); }); g.restore();
}
/** Varilla sin tapas, para las rejas: la mitad de triángulos que barra. */
function vara(o, mat, color, A, B, r, n) { const a = new T.Vector3(...A), d = new T.Vector3(...B).sub(a), g = new T.CylinderGeometry(r, r, d.length(), n, 1, true); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); o.pieza(g, mat, color, o.m((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2)); }
const poner = (G, m, F, u, y, f) => { const [x, z] = F.P(u, f); m.position.set(x, y, z); m.rotation.y = F.ry; G.push(m); };

// ---------- cerramiento ----------
/** Tramo recto de A a B: L son piezas 'alto' (paño de ladrillo) o 'reja' (murete con varillas), con un pilar entre ellas. */
function cerramiento(o, A, B, L, conFin = true) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), ry = -Math.atan2(B[1] - A[1], B[0] - A[0]), ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l, P = .2, altos = L.filter(k => k === 'alto').length, n = L.length, w = (l - (n + (conFin ? 1 : 0)) * P - altos * 1.3) / (n - altos);
  let t = 0; const en1 = d => [A[0] + ux * d, A[1] + uz * d], suelo = d => o.M.altura(...en(...en1(d))) - o.y, K = (mat, d, y, a, h, g, c, e = {}) => { const [x, z] = en1(d); o.caja(mat, x, y, z, a, h, g, c, { ry, ...e }); };
  const pilar = () => { const y = suelo(t + P / 2); K('concreto', t + P / 2, y - .5, P, 2.9, .22, COB); t += P; };
  for (const k of L) {
    pilar(); const a = k === 'alto' ? 1.3 : w, c = t + a / 2, y = Math.min(suelo(t), suelo(t + a)), h = k === 'alto' ? 2.1 : 1.1; K('visto', c, y - .5, a, h + .5, .14, LAD); K('visto', c, y + h, a, .11, .2, 0xa05a44);
    const [x, z] = en1(c); o.choque(x, z, a + .4, .24, y - .6, y + 2.4, ry);
    if (k === 'reja') { for (const q of [1.32, 2.02]) K('metal', c, y + q, a, .035, .035, REJA); const m = Math.round(a / .18), nx = -uz, nz = ux; for (let i = 0; i < m; i++) { const [px, pz] = en1(t + (i + .5) * a / m), s = i % 2 ? .1 : -.1; vara(o, 'metal', REJA, [px, y + 1.2, pz], [px, y + 2.16, pz], .014, 4); vara(o, 'metal', REJA, [px, y + 2.15, pz], [px + nx * s, y + 2.3, pz + nz * s], .012, 3); } }
    t += a;
  }
  if (conFin) pilar();
}
/** Hoja de portón de forja: barrotes, dos aros y puntas. Sale de (x,z) con rumbo ry. */
function hoja(o, x, z, ry, w, h, y, col, col2 = col, choca = true) {
  const c = Math.cos(ry), s = -Math.sin(ry), P = (u, v) => [x + c * u, y + v, z + s * u], L = (a, b, r = .012, k = col2) => vara(o, 'metal', k, P(...a), P(...b), r, 4);
  for (const u of [0, w]) L([u, 0], [u, h], .028, col); for (const v of [.02, h * .5, h - .16]) L([0, v], [w, v], .024, col);
  const n = Math.round(w / .17); for (let i = 1; i < n; i++) { const u = i * w / n; L([u, 0], [u, h - .02]); L([u - w / n / 2, h * .5], [u, h * .5 + .18], .008); L([u, h * .5 + .18], [u + w / n / 2, h * .5], .008); }
  for (const u of [w * .3, w * .7]) o.pieza(new T.TorusGeometry(.11, .012, 4, 12), 'metal', col2, o.m(...P(u, h + .02), ry)); if (choca) { const [a, , b] = P(w / 2, 0); o.choque(a, b, w, .1, y - .3, y + h, ry); }
}
function bola(o, x, y, z, r, tronco, s) { barra(o, 'madera', 0x6b5842, [x, y - .3, z], [x, y + tronco + .1, z], .07, 7); o.choque(x, z, .3, .3, y - .5, y + tronco + r); follaje(o, [[x, y + tronco + r * .85, z, r, r * .95]], 260, .13, [0x3c4a2c, 0x46562f, 0x33421f], s); }
function eucalipto(o, x, z, alto, s) { const y = o.M.altura(...en(x, z)) - o.y, dx = (azar(s, 3) - .5) * 1.6; barra(o, 'madera', 0xa39480, [x, y - .5, z], [x + dx, y + alto * .85, z], .2, 7); o.choque(x, z, .5, .5, y - 1, y + 5); const C = []; for (let i = 0; i < 6; i++) { const k = i / 5, a = i * 2.4 + s, q = alto * .09 * (1.2 - k); C.push([x + dx * k + Math.cos(a) * q, y + alto * (.5 + k * .42), z + Math.sin(a) * q, alto * (.12 - k * .045), alto * .1]); } follaje(o, C, 560, .32, [0x4a5f45, 0x3d5239, 0x5b7052], s); }

// ---------- sede clínica ----------
function clinica(o, G) {
  const E1 = cara(o, -9.4, 0, PI / 2), E2 = cara(o, -7, 0, PI / 2), N = cara(o, 0, 10, PI), E3 = cara(o, -6.5, 0, PI / 2), W = cara(o, -26, 0, -PI / 2), S = cara(o, 0, 46, 0), Q = cara(o, 0, 21, PI); // en las caras este, u = -z
  const v1 = [[-11.35, 1.1, 1.25, 1.1], [-12.95, 1.6, .9, 1.5], [-15.9, 3, .1, 2.45], [-19.3, 2.6, .9, 1.5]], v2 = [[-23.15, 1.9, .9, 1.5], [-25.2, 1, 1.2, 1.2], [-26.9, 1, 1.2, 1.2], [-29, 1, 1.2, 1.2], [-PZ, 3.1, .1, 2.4], [-35.7, 1, 1.2, 1.2], [-38.1, 2.2, .9, 1.5]], v3 = [[-43, 1.1, 1.2, 1.2], [-44.8, 1.1, 1.2, 1.2]];
  E1.muro('estuco', -21, -10, -.8, 4.08, BL, v1); E2.muro('estuco', -41.6, -21, -.8, 4.08, BL, v2); E3.muro('estuco', -46, -41.6, -.8, 4.08, BL, v3); o.caja('estuco', -6.8, -.8, 41.67, .58, 4.14, .22, AZ); for (const q of v3) ventana(E3, q, { reja: 0xc9ccd0 }); // resalto del extremo sur, visto en 2018
  Q.muro('estuco', 7.22, 9.4, -.8, 4.08, BL);
  ventana(E1, v1[0], { reja: 0xc9ccd0 }); for (const i of [1, 3]) { ventana(E1, v1[i], { a: 0, reja: 0xd0d2d2, hojas: 3, noche: i === 3 }); E1.K('laja', v1[i][0], -.8, .03, v1[i][1], 1.6, .06, 0xa9a79e); }
  for (const i of [0, 6]) ventana(E2, v2[i], { a: .08, reja: 0xd0d2d2, hojas: 3, noche: i === 6 }); for (const i of [1, 2, 3, 5]) ventana(E2, v2[i], { reja: i % 2 ? 0xc9ccd0 : 0, noche: i === 3 });
  // puerta-reja de la mitad norte: hoja central y ventanales a los lados
  { const [u, w, y, h] = v1[2]; E1.K('cristal', u, y, -.18, w, h, .04, VID); for (let i = 0; i <= 14; i++) E1.K('metal', u - w / 2 + .03 + i * (w - .06) / 14, y, -.06, i % 14 && i !== 4 && i !== 10 ? .02 : .07, h, .03, 0xd0d2d2); for (const q of [0, .85, 1.7, 2.39]) E1.K('metal', u, y + q, -.06, w, .05, .03, 0xd0d2d2); E1.K('concreto', u, -.6, .45, w + .4, .68, .9, CONC, { piso: true }); }
  // viga azul corrida y pilastras
  const viga = (F, a, b) => F.K('estuco', (a + b) / 2, 2.6, .035, b - a, .7, .07, AZ); viga(E1, -21, -10); viga(E3, -46, -41.6); viga(E2, -41.6, -34.75); viga(E2, -30.85, -21); viga(Q, 7, 9.35); viga(W, 10, 46);
  for (const u of [-10.13, -14.12, -17.68, -20.88]) E1.K('estuco', u, -.8, .05, .26, 3.4, .1, AZ); E2.K('estuco', -21.15, -.8, .05, .3, 3.4, .1, AZ); for (const u of [-41.76, -45.85]) E3.K('estuco', u, -.8, .05, .3, 3.4, .1, AZ); Q.K('estuco', 7.12, -.8, .05, .3, 3.4, .1, AZ);
  // costados norte y sur a dos aguas: blanco con la franja azul siguiendo la pendiente
  const alto = [[26, 3.3], [19.8, 4.62], [15.6, 4.62]], frente = (F, sg, b, vano) => {
    const x = p => [sg * p[0], p[1]], T0 = [...alto, [b, 3.3]], s = new T.Shape([[26, -.8], ...T0.map(([w, q]) => [w, q - .7]), [b, -.8]].map(p => new T.Vector2(...x(p)))); if (vano) { const [u, w, y, h] = vano, p = new T.Path(); p.moveTo(u - w / 2, y); p.lineTo(u + w / 2, y); p.lineTo(u + w / 2, y + h); p.lineTo(u - w / 2, y + h); p.closePath(); s.holes.push(p); }
    F.geo(new T.ExtrudeGeometry(s, { depth: .22, bevelEnabled: false }), 'estuco', 0, 0, -.22, BL); F.geo(new T.ExtrudeGeometry(new T.Shape([...T0.map(([w, q]) => [w, q - .7]), ...T0.slice().reverse()].map(p => new T.Vector2(...x(p)))), { depth: .28, bevelEnabled: false }), 'estuco', 0, 0, -.22, AZ);
  };
  const pn = [17.7, 1.5, .1, 2.3]; frente(N, 1, 9.4, pn); frente(S, -1, 6.5);
  N.K('liso', pn[0], pn[2], -.2, 1.5, 2.3, .04, 0x2a2622); for (let i = 0; i <= 8; i++) N.K('metal', 17 + i * .175, .1, -.06, .025, 2.3, .025, OSC); for (const q of [.12, .85, 1.6, 2.36]) N.K('metal', 17.7, q, -.06, 1.5, .05, .03, OSC);
  for (const u of [16.05, 19.35]) { N.K('estuco', u, -.8, 1.25, .35, 6.4, 2.5, AZ, { choca: true }); S.K('estuco', -u, -.8, .12, .35, 6.4, .24, AZ); } N.K('estuco', 17.7, 3.9, 2.38, 2.95, 1.5, .16, BL); N.K('estuco', 17.7, 3.9, 1.15, 2.95, .14, 2.3, BL); N.K('estuco', 17.7, 2.95, .1, 2.95, .95, .12, AZ);
  for (const u of [12.4, 23]) N.K('estuco', u, -.8, .04, .22, 4.2, .08, AZ); N.K('concreto', 17.7, -.6, 1.2, 2.95, .68, 2.4, CONC, { piso: true });
  // cubierta: dos faldones de teja y la franja central plana, más alta
  prisma(o, 'teja', TEJA, [[-9.42, 3], [-9.42, 3.31], [-15.6, 4.63], [-15.6, 3]], 10.02, 21); prisma(o, 'teja', TEJA, [[-7.02, 3], [-7.02, 3.31], [-15.6, 4.63], [-15.6, 3]], 21.05, 41.62); prisma(o, 'teja', TEJA, [[-6.52, 3], [-6.52, 3.31], [-15.6, 4.63], [-15.6, 3]], 41.6, 45.98); prisma(o, 'estuco', BL, [[-7.02, 3.2], [-7.02, 3.29], [-15.6, 4.61], [-15.6, 3.2]], 20.99, 21.06); prisma(o, 'teja', TEJA, [[-25.98, 3], [-19.8, 3], [-19.8, 4.63], [-25.98, 3.31]], 10.02, 45.98);
  for (const [x, s] of [[-15.6, 1], [-19.8, -1]]) { o.caja('estuco', x - s * .1, 3, 28, .2, 2.6, 36, BL); o.caja('estuco', x + s * .03, 4.62, 33.5, .1, .3, 25, AZ); o.caja('concreto', x - s * .1, 5.6, 28, .28, .06, 36.08, 0xcfccc4); } for (const z of [10.1, 45.9]) o.caja('estuco', -17.7, 4.5, z, 4.2, 1.1, .2, BL); o.caja('concreto', -17.7, 5.1, 28, 4, .14, 35.7, GRIS);
  for (const [z, r] of [[16, .55], [24, .55], [31, .4], [40, .55]]) { o.cil('liso', -17.7, 5.24, z, r, r * .92, 1, 0x34383c, 14); o.cil('liso', -17.7, 6.24, z, r * .92, r * .3, .16, 0x2c3034, 14); }
  // fachada occidental, apenas documentada: vanos sencillos bajo la misma viga; anexo de un piso
  const vw = [12.5, 15.5, 18.5, 21.5, 24.5].map(u => [u, 1.1, 1.2, 1.2]); W.muro('estuco', 10, 46, -.8, 4.08, BL, vw); vw.forEach(v => ventana(W, v, { a: .06 })); o.caja('estuco', -29, -.8, 36.6, 6, 3.7, 14, BL, { choca: true }); o.caja('liso', -29, 2.9, 36.6, 6.3, .12, 14.3, 0xdcdad2);
  o.choque(-17.7, 15.5, 16.6, 11, -1, 5.5); o.choque(-16.5, 33.5, 19, 25, -1, 5.5); o.choque(-8, 43.8, 3, 4.4, -1, 5.5);
  pabellon(o); porche(o, G, E2);
}
/** Pabellón del sur, ya terminado en 2018: volúmenes blancos con alero azul, tres ventanas al norte y dos altas a la calle. */
function pabellon(o) {
  const N = cara(o, 0, 48.5, PI), A = cara(o, -2.9, 0, PI / 2), C = cara(o, -4.8, 0, PI / 2), B = cara(o, -3.1, 0, PI / 2), vn = [4.1, 5.5, 6.9].map(u => [u, .9, 1.4, .9]), va = [[-49.8, .8, 1.4, .9]], vb = [[-54.8, .65, 1.1, 1.3], [-56.4, .65, 1.1, 1.3]], pc = [-52.1, .8, .1, 2.2];
  N.muro('estuco', 2.9, 15, -.8, 3.45, BL, vn); A.muro('estuco', -51, -48.5, -.8, 3.45, BL, va); C.muro('estuco', -53.3, -50.9, -.8, 3.45, BL, [pc]); B.muro('estuco', -58.2, -53.2, -.8, 3.45, BL, vb); for (const v of vn) ventana(N, v, {}); ventana(A, va[0], {}); for (const v of vb) ventana(B, v, { hojas: 1 }); C.K('liso', pc[0], pc[2], -.16, pc[1], pc[3], .04, 0x3a3630);
  o.caja('estuco', -9.3, -.8, 49.86, 11.8, 3.42, 2.2, BL); o.caja('estuco', -10, -.8, 52.1, 9.8, 3.42, 2.4, BL); o.caja('estuco', -9.4, -.8, 55.75, 11.6, 3.42, 4.9, BL); o.caja('concreto', -4, -.6, 52.1, 1.7, .68, 2.1, CONC, { piso: true });
  // aleros azules con su losa gris
  for (const [x0, x1, z0, z1, q] of [[-15, -2.4, 48, 51.3, 0], [-15, -3.3, 51.3, 53, -.06], [-15, -2.6, 53, 58.2, -.03]]) { o.caja('estuco', (x0 + x1) / 2, 2.62 + q, (z0 + z1) / 2, x1 - x0, .66, z1 - z0, AZ); o.caja('concreto', (x0 + x1) / 2, 3.28 + q, (z0 + z1) / 2, x1 - x0 - .16, .03, z1 - z0 - .16, GRIS); }
  o.caja('estuco', -4.6, -.8, 58.28, 3.2, 4.9, .14, BL); o.choque(-8.95, 49.75, 12.1, 2.5, -1, 3.5); o.choque(-9.9, 52.1, 10.2, 2.4, -1, 3.5); o.choque(-9.05, 55.75, 11.9, 5, -1, 3.5);
  // paso cubierto que lo une al edificio y cuerpo del occidente (de este solo se conoce la cubierta)
  o.caja('estuco', -12.3, -.8, 47.24, 6.4, 3.4, 2.44, BL, { choca: true }); o.caja('estuco', -12.27, 2.6, 47.24, 6.5, .68, 2.4, AZ); o.caja('concreto', -12.27, 3.28, 47.24, 6.4, .03, 2.4, GRIS);
  o.caja('estuco', -22.1, -.8, 51, 14, 3.9, 9, BL, { choca: true }); o.caja('concreto', -22.1, 3.1, 51, 14.2, .12, 9.2, GRIS);
}
function porche(o, G, F) {
  const u0 = -PZ, X = -7; // cancela de hierro al fondo, cerrada: el interior no está documentado
  F.K('liso', u0, .1, -.2, 3.1, 2.4, .04, 0x3d3126); for (let i = 0; i <= 20; i++) F.K('metal', u0 - 1.52 + i * .152, .1, -.05, [0, 7, 13, 20].includes(i) ? .08 : .022, 2.4, .04, OSC); for (const q of [.1, .75, 1.35, 1.95, 2.42]) F.K('metal', u0, q, -.05, 3.1, .06, .04, OSC); F.K('metal', u0 - 1.02, .15, -.07, .92, .6, .03, OSC); F.K('metal', u0 + 1.02, .15, -.07, .92, .6, .03, OSC); F.K('metal', u0, .15, -.07, .84, 1.2, .03, 0x55452f);
  const pl = cuadro((g, w, h) => { g.fillStyle = '#f2f1ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#23262b'; g.font = `700 ${h * .5}px Bricolage, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ENTRADA PRINCIPAL', w / 2, h / 2, w * .9); }, .8, .16, 256); poner(G, pl, F, u0, 2.16, .0);
  // bóveda de cañón rebajada: intradós crema, canto azul y faldones laterales
  const b = 1.6, f = .8, R = (b * b + f * f) / (2 * f), a = Math.asin(b / R), cy = 2.5 + f - R, arco = (r0, r1, d, mat, col, x, ala = 0) => { const s = new T.Shape(), n = 16, A = Math.asin(Math.min(.999, (b + ala) / r1)); for (let i = 0; i <= n; i++) { const t = -A + 2 * A * i / n; s[i ? 'lineTo' : 'moveTo'](Math.sin(t) * r1, cy + Math.cos(t) * r1); } if (ala) s.lineTo(b + ala + .3, 2.42); for (let i = n; i >= 0; i--) { const t = -a + 2 * a * i / n; s.lineTo(Math.sin(t) * r0, cy + Math.cos(t) * r0); } if (ala) s.lineTo(-b - ala - .3, 2.42); F.geo(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), mat, u0, 0, x, col); };
  arco(R, R + .16, 2.55, 'estuco', 0xd8d2be, .0); arco(R + .02, R + .24, .14, 'estuco', AZ, 2.52, .22); arco(R + .165, R + .2, 2.5, 'estuco', AZ, .01, .1);
  { const s = new T.Shape(); for (let i = 0; i <= 16; i++) { const t = -a + 2 * a * i / 16; s[i ? 'lineTo' : 'moveTo'](Math.sin(t) * R, cy + Math.cos(t) * R); } F.geo(new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: false }), 'estuco', u0, 0, .01, AZ); }
  for (const [u, x] of [[-.55, .8], [.55, .8], [-.55, 1.8], [.55, 1.8]]) { const [px, pz] = F.P(u0 + u, x), t = Math.asin(u / R); o.cil('foco', px, cy + Math.cos(t) * R - .05, pz, .11, .11, .05, 0xf6f0dc, 10, { rx: t }); }
  for (const [x, d] of [[2.35, 1.6], [.3, 1.45]]) for (const s of [-1, 1]) { const [px, pz] = F.P(u0 + s * d, x); o.cil('estuco', px, .1, pz, .175, .175, 2.45, AZ, 16); o.choque(px, pz, .34, .34, 0, 2.6); }
  // letrero de 2018, con marco negro; la primera palabra de la leyenda no se alcanza a leer y se omite
  const w = 3.9, h = 1.5, cv = lamina(1024, 394, (g, W, H) => {
    g.fillStyle = '#5e4f9a'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(W * (.1 + i * .2), H * .2, 190, 60, .5, 0, 7); g.fill(); }
    g.fillStyle = '#f4f3f0'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * .74); g.bezierCurveTo(W * .25, H * .66, W * .35, H * .84, W * .5, H * .79); g.bezierCurveTo(W * .7, H * .72, W * .8, H * .84, W, H * .74); g.lineTo(W, H); g.fill(); emblema(g, W / 2, H * .43, H * .34);
    g.fillStyle = '#17171c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 700 ${H * .095}px Bricolage, sans-serif`; g.fillText('por la Salud de Nuestra Comunidad... Con Calidad y Eficiencia!', W / 2, H * .9, W * .92);
  }), panel = (m, e) => { const s = new T.Shape(); s.moveTo(-w / 2 - e, -e); s.lineTo(w / 2 + e, -e); for (let i = 0; i <= 12; i++) { const t = 1 - i / 6; s.lineTo(t * (w / 2 + e), h - .2 + .2 * (1 - t * t) + e); } return m(s); };
  const g = panel(s => new T.ShapeGeometry(s), 0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / w + .5, uv.getY(i) / h); poner(G, new T.Mesh(g, new T.MeshStandardMaterial({ map: cv, roughness: .8 })), F, u0, 3.5, 2.12); F.geo(panel(s => new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: false }), .05), 'liso', u0, 3.5, 2.02, 0x18181a);
  for (const s of [-1.6, 1.6]) { F.K('metal', u0 + s, 3.1, 1.98, .06, 1.75, .06, 0x3a3c40); F.B('metal', 0x3a3c40, [u0 + s, 4.7, 1.96], [u0 + s, 3.35, .1], .025); }
  // piso del porche y escalinata, con murete de ladrillo a cada lado
  o.caja('losa', -5, -.75, PZ, 4, .84, 4.1, 0xb7b2a6, { piso: true }); for (let i = 0; i < 4; i++) { const t = -.41 + i * .125, x = -1.69 - i * .375; o.caja('concreto', x, -1, PZ, .375, 1 + t, 4.1, i % 2 ? 0xb0aba0 : 0xb9b4a9, { piso: true }); }
  for (const s of [-1, 1]) { o.caja('visto', -2.3, -1.1, PZ + s * 2.19, 1.7, 1.45, .24, LAD, { choca: true }); o.caja('concreto', -2.3, .35, PZ + s * 2.19, 1.76, .07, .3, CONC); }
  o.cil('liso', X + .45, .09, PZ - 1.15, .2, .24, .75, 0x2f7a45, 12); o.choque(X + .45, PZ - 1.15, .4, .4, 0, 1); // caneca verde, a la derecha de la puerta
}
/** Casa redonda de tabla y zinc de la esquina. No se rotula: su uso no está documentado. */
function redonda(o) {
  const cx = -6.8, cz = 5.35, n = 14, R = 4.55, ap = R * Math.cos(PI / n), L = 2 * R * Math.sin(PI / n);
  o.cil('madera', cx, .32, cz, R + .12, R + .12, .12, 0x7a5434, n, { ry: PI / n });
  for (let i = 0; i < n; i++) {
    const t = i * 2 * PI / n, F = cara(o, cx + Math.sin(t) * ap, cz + Math.cos(t) * ap, t), v = i % 2 ? [[0, 1, 1.25, 1]] : []; F.muro('madera', -L / 2 - .02, L / 2 + .02, .42, 2.5, i % 3 ? 0xc48a50 : 0xb57c44, v, .1); if (v.length) ventana(F, v[0], { marco: 0x8a5a2c, a: .08, perfil: 0x8a5a2c, noche: i === 5 });
    const [bx, bz] = F.P(L / 2, 0); o.caja('madera', bx, -.6, bz, .16, 3.5, .16, 0x7d4f28, { ry: t }); const [mx, mz] = F.P(0, -.1); o.choque(mx, mz, L, .3, -.6, 3, t);
    const a = t + PI / n, r = 5.3; barra(o, 'metal', 0xa84434, [cx + Math.sin(a) * r, 2.67, cz + Math.cos(a) * r], [cx, 5.24, cz], .04, 4);
  }
  const g = new T.ConeGeometry(5.3, 2.6, n, 1).rotateY(PI / n).toNonIndexed(); g.computeVertexNormals(); o.pieza(g, 'liso', 0xa8584a, o.m(cx, 3.92, cz)); for (let i = 0; i < 70; i++) { if (i % 5 === 0) continue; const t = i * 2 * PI / 70, q = PI / n, k = 5.3 * Math.cos(q) / Math.cos(((t % (2 * q)) + 2 * q) % (2 * q) - q), c0 = .55; barra(o, 'liso', 0x934a3e, [cx + Math.sin(t) * k * .995, 2.64, cz + Math.cos(t) * k * .995], [cx + Math.sin(t) * k * c0 * .4, 2.62 + 2.6 * (1 - c0 * .4), cz + Math.cos(t) * k * c0 * .4], .016, 3); }
  o.cil('liso', cx, 5.12, cz, .3, .04, .2, 0xa84434, 10);
}
function lote(o, G) {
  const M = o.M, h = (x, z) => M.altura(...en(x, z)) - o.y;
  // garita de la esquina: murete, celosías y placa
  { const y = h(-.8, .8) - .02; for (const [x, z, w, ry] of [[-.8, .09, 1.6, 0], [-.09, .8, 1.6, PI / 2], [-.8, 1.55, 1.5, 0], [-1.55, .8, 1.5, PI / 2]]) { o.caja('visto', x, y - .5, z, w, 1.9, .14, LAD, { ry }); if (z === 1.55 || x === -1.55) continue; o.caja('cristal', x, y + 1.4, z, w - .3, 1.15, .03, 0x4a5048, { ry }); for (let i = 0; i <= 4; i++) { const u = -.62 + i * .31; o.caja('metal', x + (ry ? 0 : u), y + 1.4, z + (ry ? u : 0), .035, 1.15, .07, 0x8d8656, { ry }); } for (const q of [1.4, 1.78, 2.16, 2.5]) o.caja('metal', x, y + q, z, w - .3, .035, .07, 0x8d8656, { ry }); }
    for (const [x, z] of [[-.1, .1], [-1.55, .1], [-.1, 1.55], [-1.55, 1.55]]) o.caja('concreto', x, y - .5, z, .24, 3.1, .24, COB); o.caja('concreto', -.82, y + 2.6, .82, 1.95, .14, 1.95, CONC); o.choque(-.82, .82, 1.75, 1.75, y - .6, y + 2.7); }
  const A = 'alto', R = 'reja', G2 = 50.2, G3 = 53.8; // vano libre de 4 m y, al sur, un segundo portón que en 2018 estaba cerrado
  cerramiento(o, [0, G0], [0, 1.67], [A, R, A, R, A, R, A, R, A, R, A, R], false); cerramiento(o, [0, G1], [0, G2], [A, R, A, R, A, R, A]); cerramiento(o, [0, G3], [0, 58.2], [A, R]);
  cerramiento(o, [-14.95, 0], [-1.67, 0], [A, R, A, R, A, R], false); cerramiento(o, [-18.05, 0], [-36, 0], [R, A, R, A, R]);
  // cierres interiores, no documentados: tapia lisa de ladrillo
  const T0 = [[-36, 0], [-36, 27.5], [-33, 27.5], [-33, 58.2], [-15, 58.2]]; for (let i = 0; i < 4; i++) { const [a, b] = T0[i], [c, d] = T0[i + 1], l = Math.hypot(c - a, d - b), n = Math.ceil(l / 5), ry = -Math.atan2(d - b, c - a); for (let k = 0; k < n; k++) { const t = (k + .5) / n, x = a + (c - a) * t, z = b + (d - b) * t, y = h(x, z); o.caja('visto', x, y - .8, z, l / n + .02, 2.8, .14, 0xb87a62, { ry, choca: true }); } }
  // portón principal: hojas abiertas, arco doble de tubo, cartelera y placa
  const y0 = h(-.1, PZ); for (const s of [-1, 1]) { const z = PZ + s * 1.92; hoja(o, .08, z, -s * .22, 1.25, 2.3, y0 + .06, 0x8f8a5c); hoja(o, -.12, z - s * .04, PI, 1.2, 2.2, y0 + .06, 0x8f8a5c); }
  { const b = 2.15, f = .95, r = (b * b + f * f) / (2 * f), a = Math.asin(b / r); for (const [k, q, t] of [[0, .035, 0], [.16, .025, .05]]) o.pieza(new T.TorusGeometry(r + k, q, 6, 22, 2 * a).rotateZ(PI / 2 - a).rotateY(PI / 2), 'metal', REJA, o.m(-t, y0 + 2.42 + f - r, PZ)); }
  for (const z of [G0 - .1, G1 + .1]) o.caja('concreto', -.02, h(0, z) - .5, z, .34, 2.95, .3, COB); // pilares del portón, más gruesos
  const cz = G1 + .85, yc = h(0, cz), F = cara(o, .1, 0, PI / 2); F.K('metal', -cz, yc + 1.1, .02, 1.24, .84, .05, 0x8a8f96); const ct = cuadro((g, w, q) => { g.fillStyle = '#eef0f0'; g.fillRect(0, 0, w, q); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#dfe5ea' : '#f8f8f5'; g.fillRect(16 + (i % 3) * 80, 14 + (i >> 1 > 1 ? 1 : i >> 1) * 74, 66, 60); } }, 1.16, .76, 256); poner(G, ct, F, -cz, yc + 1.52, .055);
  // placa de los equipos de radio, con el texto que se lee en 2018, y tablero pequeño junto al segundo portón
  const pr = cuadro((g, w, q) => { g.fillStyle = '#f1f2f1'; g.fillRect(0, 0, w, q); g.fillStyle = '#24407c'; g.fillRect(0, q * .84, w, q * .16); g.fillStyle = '#2b2f36'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [t, y, k] of [['UNGRD', .13, .13], ['Equipos de', .32, .1], ['Radiocomunicaciones', .44, .1], ['VHF', .59, .17], ['Puesto de Salud Cumbal', .74, .08]]) { g.font = `700 ${q * k}px Bricolage, sans-serif`; g.fillText(t, w / 2, q * y, w * .9); } }, .6, .58, 256); poner(G, pr, F, -40.2, h(0, 40.2) + 1.5, .03); F.K('liso', -40.2, h(0, 40.2) + 1.2, .0, .62, .6, .04, 0xd9dcdc);
  F.K('metal', -49.35, h(0, 49.3) + 1.25, .0, .62, .74, .06, 0x8a8f96); F.K('liso', -49.35, h(0, 49.3) + 1.3, .02, .54, .64, .05, 0xdfe3e4);
  // segundo portón, de hoja doble y cerrado
  { const y = h(0, 52); for (const [z, ry] of [[G2 + .06, -PI / 2], [G3 - .06, PI / 2]]) hoja(o, 0, z, ry, 1.72, 2.35, y + .06, 0x8f8a5c); }
  // caseta de vigilancia adosada a la reja: placa de concreto, ladrillo y celosía
  { const y = h(0, 43.3); o.caja('concreto', -1.12, y + 2.42, 43.25, 2.75, .16, 5, CONC); o.caja('visto', -2.3, y - .8, 43.25, .14, 3.22, 4.7, 0xb87a62); for (const z of [40.95, 45.55]) o.caja('visto', -1.2, y - .8, z, 2.1, 3.22, .14, 0xb87a62); for (let i = 0; i <= 8; i++) o.caja('metal', 0, y + 2.1, 44.2 + i * .15, .03, .34, .03, REJA); o.choque(-1.15, 43.25, 2.5, 4.7, y - 1, y + 2.6); }
  // aviso de riesgo eléctrico en el paño de la Calle 21
  { const N = cara(o, 0, -.1, PI), x = 30.24, y = h(-x, 0) + 1.65, m = cuadro((g, w, q) => { g.fillStyle = '#e9c53a'; g.fillRect(0, 0, w, q); g.fillStyle = '#1b1b1b'; g.beginPath(); for (const [a, b] of [[.56, .12], [.3, .56], [.48, .56], [.42, .88], [.7, .42], [.52, .42]]) g.lineTo(a * w, b * q); g.fill(); }, .3, .34, 64); poner(G, m, N, x, y + .17, .025); N.K('liso', x, y - .01, .0, .32, .36, .03, 0xb8b8b0); }
  // portón de la Calle 21, cerrado como en 2014
  { const y = h(-16.5, 0); for (const s of [-1, 1]) hoja(o, -16.5 + s * 1.5, 0, s > 0 ? PI : 0, 1.47, 2.15, y + .08, 0x2f5f9e, 0xe8e8e2); }
  // suelos: césped, senderos y losas
  for (const [x0, x1, z0, z1] of [[-35.9, -26, .1, 27.4], [-32.9, -26, 27.4, 58], [-26, -7, .1, 10], [-7, -.1, .1, PZ - 2.3], [-7, -.1, PZ + 2.3, 58]]) manto(o, 'pasto', HIER, x0, x1, z0, z1, .04, 1.5); manto(o, 'pasto', 0x6b8a44, .1, 1.3, 2, PZ - 3.1, .04); manto(o, 'pasto', 0x6b8a44, .1, 1.3, PZ + 3.1, 58, .04); manto(o, 'pasto', 0x6b8a44, -36, .4, -1.3, -.1, .04);
  manto(o, 'borde', CONC, -2.5, 1.6, PZ - 2.5, PZ + 2.5, .08, .8); manto(o, 'borde', 0xa8a398, .1, 1.62, PZ - 3.1, PZ + 3.1, .06, .8);
  manto(o, 'borde', SEND, -5.2, -3.4, 10.6, PZ - 2.06, .075, 1); manto(o, 'borde', SEND, -5.2, -3.4, PZ + 2.06, 46.5, .075, 1); manto(o, 'borde', SEND, -9.3, -5.2, 14.7, 17.1, .075, 1); manto(o, 'borde', CONC, -18, -15, .1, 8, .075, 1); manto(o, 'borde', CONC, -19, -14, -1.6, -.1, .07, 1);
  for (let z = 12; z < 46; z += 1.8) if (Math.abs(z - PZ) > 2.3) { manto(o, 'borde', 0xf0ece2, -5.2, -3.4, z - .03, z + .03, .095, .9); } // juntas blancas
  for (const x of [-5.24, -3.36]) for (const [a, b] of [[10.6, PZ - 2.1], [PZ + 2.1, 46.5]]) o.caja('concreto', x, h(x, 30) - .15, (a + b) / 2, .08, .26, b - a, 0xcac5b8);
  // parterres curvos con flores y arbolitos recortados
  for (const [x, z, r] of [[-1.9, 26.2, .9], [-1.9, 39.6, .9], [-6.1, 27.8, .75], [-6.1, 38.1, .7], [-7.4, 19.6, .9]]) { const y = h(x, z); o.pieza(new T.TorusGeometry(r, .06, 5, 18).rotateX(PI / 2), 'concreto', 0xd8d4c8, o.m(x, y + .07, z)); o.cil('liso', x, y - .1, z, r, r, .16, 0x5a4634, 18); for (let i = 0; i < 15; i++) { const a = i * 2.4, q = r * .85 * Math.sqrt((i + .5) / 15); o.esfera('hoja', x + Math.cos(a) * q, y + .1, z + Math.sin(a) * q, i % 3 ? .12 : .07, [0x9c4a60, 0x4f7034, 0x5f7a3c][i % 3], { seg: 6, seg2: 4 }); } }
  for (const [x, z, q] of [[-33.5, 5, .9], [-34, 10.5, 1.2], [-32.6, 17, 1], [-34, 23, 1.3]]) follaje(o, [[x, h(x, z) + q * .7, z, q, q * .9]], 150, .18, [0x4a6632, 0x5c7a3c, 0x3f5a2c], z | 0); // matorral del costado occidental
  bola(o, -7.4, 0, 19.6, .8, 1.3, 1); bola(o, -6.1, 0, 27.8, .85, 1.3, 2); bola(o, -6.1, 0, 38.1, .85, 1.3, 3); follaje(o, [[-6.6, .5, 13, .75, .55]], 200, .13, [0x3c4a2c, 0x46562f], 4); o.choque(-6.6, 13, 1.1, 1.1, -.3, 1);
  moto(o, 1.7, h(1.7, 27.2) + .04, 27.2, .5, 0x1d1f24); moto(o, 1.9, h(1.9, 25.9) + .04, 25.9, .6, 0x8a1f1f); moto(o, -12.6, h(-12.6, 8) + .05, 8, 2.8, 0x24427a);
  // poste de madera con luminaria en la esquina
  const yp = h(.85, 1.6); o.cil('liso', .85, yp - .5, 1.6, .15, .1, 8.5, 0x7d7263, 9); o.choque(.85, 1.6, .3, .3, yp - 1, yp + 8); o.caja('metal', .85, yp + 7.5, 1.35, .22, .16, .6, 0x4a4c4e); o.caja('foco', .85, yp + 7.45, 1.2, .16, .06, .26, 0xf4eed8);
}

// ---------- sede administrativa ----------
function administrativa(o, G, X) {
  const y0 = o.M.altura(...en(13.2, 17)) - o.y + .1, W2 = cara(o, 13.5, 0, -PI / 2), W1 = cara(o, 14.4, 0, -PI / 2), WB = cara(o, 14.9, 0, -PI / 2), S = cara(o, 0, 38.4, 0), N = cara(o, 0, 16.8, PI), BL2 = 0xe6e2d6, Y = v => v + y0, V = ([u, w, y, h]) => [u, w, Y(y), h];
  // volúmenes, con un núcleo oscuro para que los vanos tengan fondo
  o.caja('estuco', 21.6, Y(-1.6), 27.6, 12.8, 8.35, 21.1, BL2); o.choque(24.2, 27.6, 19.6, 21.6, Y(-2), Y(7)); o.choque(13.95, 36.4, .9, 4, Y(-2), Y(7));
  // bloque sur
  const v = [[35.45, 1.1, 1.5, .8], [37.35, 1.1, 1.5, .8], [35.45, 1.1, 4.75, .8], [37.35, 1.1, 4.75, .8]].map(V); W2.muro('estuco', 34.4, 38.4, Y(-1.6), 7.5, BL2, v); v.forEach((q, i) => ventana(W2, q, { marco: COB, noche: i === 2 })); W2.K('estuco', 36.4, Y(5.9), -.05, 4.02, 1, .24, COB); W2.K('estuco', 36.4, Y(2.95), .16, 2.8, .9, .32, COB); o.caja('estuco', 14.4, Y(-1.6), 34.52, 1.8, 8.45, .2, BL2);
  // cilindro de vidrio bronce
  { const cx = 15, cz = 32.75, r = 1.63; o.cil('estuco', cx, Y(-1.2), cz, r + .03, r + .03, 1.9, BL2, 28); o.cil('cristal', cx, Y(.7), cz, r, r, 6.1, 0x5c4434, 28); o.cil('liso', cx, Y(6.8), cz, r + .05, r + .05, .1, 0x2a2420, 28); for (const q of [1.75, 3.05, 3.95, 5.6]) o.cil('metal', cx, Y(q), cz, r + .02, r + .02, .05, 0x191512, 28, { abierto: true }); for (let i = -3; i <= 3; i++) { const t = i * .42; o.caja('metal', cx - Math.cos(t) * (r + .01), Y(.7), cz + Math.sin(t) * (r + .01), .04, 6.1, .04, 0x191512, { ry: t }); } o.choque(cx, cz, 3, 3, Y(-1), Y(7));
    const t = cuadro((g, w, h) => { g.fillStyle = '#8fc4e4'; g.fillRect(0, 0, w, h); g.font = `800 ${h * .74}px Bricolage, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = '#fff'; g.strokeText('SEDE ADMINISTRATIVA', w / 2, h * .54, w * .94); g.fillStyle = '#1f4fa0'; g.fillText('SEDE ADMINISTRATIVA', w / 2, h * .54, w * .94); }, 2.4, .35, 512); poner(G, t, W2, cz, Y(5.12), .26); W2.K('metal', cz, Y(4.94), .2, 2.44, .37, .08, 0x4a6a86);
    const e = lamina(384, 384, (g, w) => emblema(g, w / 2, w / 2, w / 2 - 2)); poner(G, new T.Mesh(new T.CircleGeometry(.65, 36), new T.MeshStandardMaterial({ map: e, roughness: .7 })), W2, cz, Y(4.2), .25); W2.geo(new T.CylinderGeometry(.67, .67, .1, 30).rotateX(PI / 2), 'metal', cz, Y(4.2), .19, 0x24508f); }
  // entrada y planta baja, retranqueadas bajo el segundo piso
  const pt = V([29.9, 1.8, 0, 2.5]), vb = [[24.6, 1.1, 1, 1.5], [20.2, 1.1, 1, 1.5]].map(V); W1.muro('estuco', 16.8, 31.25, Y(-1.6), 4.75, BL2, [pt, ...vb], .3); vb.forEach(q => ventana(W1, q, { marco: 0xf0efe9, a: .06 }));
  { const [u, w, y, h] = pt; W1.K('cristal', u, y, -.2, w, h, .04, 0x39424a); W1.K('liso', u, y + 2.05, -.14, w, .45, .05, 0x2b2622); for (const q of [-.87, -.04, .04, .87]) W1.K('liso', u + q, y, -.13, .07, 2.05, .06, 0xeceae4); for (const q of [0, .9, 2]) W1.K('liso', u, y + q, -.13, w, .07, .06, 0xeceae4); }
  const af = cuadro((g, w, h) => { g.fillStyle = '#a9d6e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7fb9d2'; g.fillRect(0, 0, w, h * .16); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 11; i++) g.fillRect(w * .09, h * (.22 + i * .065), w * (.45 + azar(i, 9) * .3), h * .022); g.fillStyle = '#e0913f'; g.beginPath(); g.arc(w * .82, h * .12, w * .09, 0, 7); g.fill(); }, 1.2, 1.7, 192); poner(G, af, W1, 27.9, Y(1.65), .03);
  // segundo piso en voladizo: cuarto con ventana cuadrada y balcón corrido
  o.caja('estuco', 14.25, Y(3), 24.05, 1.5, .25, 14.5, BL2); const vq = V([29.5, 1.6, 4.05, 1.8]); W2.muro('estuco', 28.1, 31.3, Y(3), 3.2, BL2, [vq]); ventana(W2, vq, { marco: COB, a: .16, noche: true }); o.caja('estuco', 14.25, Y(3.1), 28.2, 1.4, 3.1, .2, BL2); W2.K('estuco', 23.95, Y(3), .04, 14.3, .98, .12, COB);
  const vp = [[25.6, 1.6, 3.3, 2.2], [22.6, .95, 3.3, 2.2], [19.9, .95, 3.3, 2.2], [17.9, 1.3, 4.1, 1.4]].map(V); WB.muro('estuco', 16.8, 28.1, Y(3), 3.2, BL2, vp, .3); vp.forEach((q, i) => ventana(WB, q, { marco: 0xf0efe9, a: .05, noche: i === 0 }));
  for (const q of [4.2, 4.36, 4.52]) W2.B('liso', 0xf2f1ec, [16.85, Y(q)], [28.1, Y(q)], .022, 5); for (let u = 16.9; u < 28.2; u += 1.4) W2.K('liso', u, Y(3.98), 0, .05, .56, .05, 0xf2f1ec); o.caja('estuco', 14.2, Y(3.1), 16.9, 1.4, .9, .2, COB); o.caja('estuco', 14.9, Y(3.1), 16.95, .3, 3.1, .3, BL2);
  o.caja('estuco', 14.3, Y(6.15), 24.05, 1.9, .2, 14.6, BL2); W2.K('estuco', 24.05, Y(6.2), .15, 14.6, .72, .16, COB); N.K('estuco', -20.9, Y(6.2), .03, 14.6, .72, .12, COB);
  // costado sur (2024) y cuerpo posterior más bajo
  S.K('estuco', 20.75, Y(-1.6), -.12, 14.5, 7.5, .24, BL2); S.K('estuco', 20.75, Y(5.9), -.1, 14.54, 1, .28, COB); const vs = [[21.6, 2.4, 4, 1.4], [24.4, 4.6, .1, 2.4]].map(V); for (const [i, q] of vs.entries()) { S.K('liso', q[0], q[2] - .05, .02, q[1] + .12, q[3] + .1, .04, 0xeceae4); S.K('cristal', q[0], q[2], .035, q[1], q[3], .04, VID); for (let k = 1; k < 4; k++) S.K('liso', q[0] - q[1] / 2 + k * q[1] / 4, q[2], .055, .05, q[3], .04, i ? 0x2b2e33 : 0xeceae4); }
  o.caja('concreto', 21.7, Y(6.72), 27.6, 13.2, .1, 21.2, 0xaaa79f); o.caja('estuco', 31, Y(-1.6), 27.6, 6, 7.2, 21.4, BL2); o.caja('liso', 31, Y(5.6), 27.6, 6.4, .14, 21.8, 0x5c7488); S.K('cristal', 31, Y(4), -.06, 1.8, 1.2, .04, VID);
  const mm = cuadro((g, w, h) => { g.fillStyle = '#d8322e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h * .34, w * .43, 0, 7); g.fill(); g.fillStyle = '#1f55b0'; g.beginPath(); g.arc(w / 2, h * .34, w * .4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(w * .41, h * .34 - w * .29, w * .18, w * .58); g.fillRect(w * .21, h * .34 - w * .09, w * .58, w * .18); g.font = `800 ${h * .12}px Bricolage, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MISION', w / 2, h * .74, w * .86); g.fillText('MEDICA', w / 2, h * .88, w * .86); }, 2.2, 3.4, 256); poner(G, mm, S, 15.9, Y(4.15), .08); S.K('metal', 15.9, Y(2.42), .03, 2.26, 3.46, .06, 0xb02824);
  // antejardín con reja negra de forja y pilarcitos azules
  o.caja('losa', 13.62, Y(-1.4), 27.6, 1.72, 1.4, 21.6, 0xb7b2a6, { piso: true }); const RX = 12.86, pil = [16.9, 20.2, 23.5, 26.8, 28.95, 30.85, 33.4, 35.9, 38.3]; for (const z of pil) { o.caja('estuco', RX, Y(-.6), z, .16, 1.9, .16, COB); o.choque(RX, z, .2, .2, Y(-1), Y(1.3)); }
  const F = cara(o, RX, 0, -PI / 2), L = (a, b, r = .012) => F.B('metal', NEG, a, b, r); for (let i = 0; i + 1 < pil.length; i++) { if (i === 4) continue; const a = pil[i] + .08, b = pil[i + 1] - .08, w = b - a; F.K('metal', (a + b) / 2, Y(.05), 0, w, .34, .02, NEG); for (const q of [.04, .4, 1.12]) L([a, Y(q)], [b, Y(q)], .018); const n = Math.max(1, Math.round(w / 1.5)); for (let k = 0; k < n; k++) { const c = a + (k + .5) * w / n, y = Y(.76), r = .34; for (const [p, q] of [[r, r * .45], [r * .45, r]]) { const P = [[c - p, y], [c, y + q], [c + p, y], [c, y - q]]; P.forEach((A, j) => L(A, P[(j + 1) % 4], .01)); } } const m = Math.round(w / .24); for (let k = 0; k <= m; k++) { const u = a + k * w / m, enS = Math.abs(((u - a) / (w / n)) % 1 - .5) < .3; if (!enS) L([u, Y(.4)], [u, Y(1.12)], .009); L([u, Y(1.12)], [u, Y(1.27)], .009); } o.choque(RX, (a + b) / 2, .1, w, Y(-.6), Y(1.25)); }
  hoja(o, RX + .06, 28.9, .15, .9, 1.25, Y(.03), NEG); for (const [z, r] of [[36.7, .55], [32.4, .3], [25.4, .45], [22, .4], [18.4, .45]]) follaje(o, [[13.62, Y(r * .95), z, Math.min(r, .5), r]], 130, .1, [0x3f5a2c, 0x4d6b36], z | 0);
}

// ---------- vecinos y contorno ----------
function vecinos(o) {
  const M = o.M, h = (x, z) => M.altura(...en(x, z)) - o.y, E = cara(o, 0, 0, PI / 2);
  { // local de un piso: dos persianas, puerta metálica y antepecho con tramos de laja
    const z0 = 58.4, z1 = 68.2, m = (z0 + z1) / 2, L = z1 - z0, y = h(0, 60) + .2, v = [[-60.1, 2.4, y, 2.5], [-62.6, 2.4, y + .95, 1.55], [-64.5, .95, y, 2.45], [-66.5, 2.4, y + .95, 1.55]], PE = 0x8d8d80; o.caja('concreto', -5, y - 1.2, m, 9.4, 4.4, L - .1, 0xb4b0a8); E.muro('estuco', -z1, -z0, y - 1.2, 4.2, 0xd2cfc6, v, .25); o.choque(-4.9, m, 9.8, L, y - 1.5, y + 4);
    for (const [u, w, q, a] of v) { E.K('metal', u, q, -.18, w, a, .05, PE); const n = Math.round(a / .18); if (w > 1) for (let i = 1; i < n; i++) E.K('metal', u, q + i * a / n, -.145, w, .02, .03, 0x6d6d62); else for (let i = 1; i < 6; i++) E.K('metal', u - w / 2 + i * w / 6, q, -.145, .02, 2, .03, 0x6d6d62); }
    E.K('estuco', -m, y + 3, -.02, L, .75, .2, 0xd2cfc6); E.K('concreto', -m, y + 2.92, .1, L, .1, .4, CONC); for (const [a, b] of [[58.5, 60.7], [63, 66]]) E.K('laja', -(a + b) / 2, y + 3.02, .12, b - a, .95, .16, 0xa9a69b); o.caja('concreto', .55, y - 1, m, 1.1, .94, L, CONC, { piso: true });
  }
  { // casa esquinera de la Calle 20, con la puerta en el ochave
    const y = h(0, 70) + .2, CR = 0xe3cb8e, TE = 0xa5512f, z0 = 68.35, z1 = 77.4, k = 75.5, S = cara(o, 0, z1, 0), D = cara(o, -.95, 76.45, PI / 4), l = 1.9 * Math.SQRT2, v = [[-70.3, 1.1, y + 1.1, 1.35], [-73, 1.1, y + 1.1, 1.35]], vs = [[-4.2, 1.2, y + 1.1, 1.35], [-7.4, 1.2, y + 1.1, 1.35]], pd = [0, 1.15, y, 2.3];
    o.caja('estuco', -5.3, y - 1.2, (z0 + k) / 2 - .1, 9.8, 4.4, k - z0 - .3, CR); o.caja('estuco', -6, y - 1.2, 76.2, 7.6, 4.4, 2, CR); E.muro('estuco', -k, -z0, y - 1.4, 4.6, CR, v, .25); S.muro('estuco', -10.2, -1.9, y - 1.4, 4.6, CR, vs, .25); D.muro('estuco', -l / 2, l / 2, y - 1.4, 4.6, CR, [pd], .2);
    o.choque(-5.1, (z0 + k) / 2, 10.2, k - z0, y - 1.6, y + 4); o.choque(-6.05, 76.4, 8.3, 2, y - 1.6, y + 4); o.choque(-1.45, 75.95, l, 1.2, y - 1.6, y + 4, PI / 4);
    for (const q of v) ventana(E, q, { marco: TE, a: .05, reja: 0x5a5a56 }); for (const q of vs) ventana(S, q, { marco: TE, a: .05, reja: 0x5a5a56 }); D.K('liso', 0, y, -.16, 1.15, 2.3, .04, 0x3a3c3e); for (let i = 0; i <= 8; i++) D.K('metal', -.56 + i * .14, y, -.1, .025, 2.3, .025, 0x74777a); for (const q of [0, .6, 1.2, 1.8, 2.26]) D.K('metal', 0, y + q, -.1, 1.15, .04, .03, 0x74777a);
    const F = [[E, -k, -z0], [S, -10.2, -1.9], [D, -l / 2, l / 2]]; for (const [f, a, b] of F) { f.K('estuco', (a + b) / 2, y + 3.12, .0, b - a + .06, .8, .24, CR); f.K('estuco', (a + b) / 2, y + 3.08, .1, b - a + .1, .08, .4, 0xc9a96c); } E.K('estuco', -(k + z0) / 2, y - 1.4, .03, k - z0, 2.4, .08, TE); S.K('estuco', -6.05, y - 1.4, .03, 8.3, 2.4, .08, TE); for (const s of [-1, 1]) D.K('estuco', s * (l / 4 + .29), y - 1.4, .03, l / 2 - .58, 2.4, .08, TE);
    const rombo = (f, u, q) => f.geo(new T.BoxGeometry(q, q, .05).rotateZ(PI / 4), 'liso', u, y + 3.56, .13, TE); for (const u of [-69.6, -71.9, -74.2]) rombo(E, u, .3); rombo(D, 0, .4); for (const u of [-3.4, -6, -8.6]) rombo(S, u, .3);
    prisma(o, 'teja', 0x9a938a, [[-.4, y + 3.1], [-.4, y + 3.35], [-5, y + 4.7], [-10.1, y + 3.35], [-10.1, y + 3.1]], z0 + .05, k - .2); prisma(o, 'teja', 0x9a938a, [[-2.2, y + 3.1], [-2.2, y + 3.8], [-5, y + 4.7], [-10.1, y + 3.35], [-10.1, y + 3.1]], k - .2, z1 - .3); for (const [x, z, a, b] of [[.55, (z0 + z1) / 2, 1.1, z1 - z0], [-5, z1 + .4, 11.2, .8]]) o.caja('concreto', x, y - 1.2, z, a, 1.1, b, CONC, { piso: true }); o.caja('concreto', -.95, y - 1.2, 76.45, 1.9, 1.1, 1.9, CONC, { piso: true });
  }
  // enfrente, al sur: tapia de ladrillo hasta la Calle 20, con hierba y piedras al pie
  const tapia = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(l / 4), ry = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = h(x, z); o.caja('visto', x, y - .8, z, l / n + .02, 3, .16, 0xbf826a, { ry, choca: true }); o.caja('concreto', x, y + 2.2, z, l / n + .02, .07, .22, CONC, { ry }); } }; tapia(13.6, 38.5, 13.6, 78); tapia(13.6, 78, 30, 78);
  manto(o, 'pasto', 0x6f8c46, 12.5, 13.5, 39, 78, .05); for (let i = 0; i < 16; i++) { const x = 12.8 + azar(i, 71) * .55, z = 40 + azar(i, 72) * 36, r = .16 + azar(i, 73) * .2; o.esfera('roca', x, h(x, z) + r * .3, z, r, 0xa9a59c, { seg: 7, seg2: 5, esc: [1, .7, 1.2] }); }
  { // enfrente, al norte: caseta de tablas verdes con toldo de malla
    const y = h(16.5, 9) + .05, F = cara(o, 14.6, 0, -PI / 2), VE = 0x4d7a4a; o.caja('madera', 17.4, y - .5, 9, 5.4, 2.8, 7, VE, { choca: true }); o.caja('liso', 17.4, y + 2.3, 9, 5.8, .08, 7.4, 0x8f9694); F.K('madera', 7.6, y, .03, .9, 2, .05, 0x3b5f3a); F.K('cristal', 10.4, y + 1, .02, 1.4, .8, .04, VID); for (const z of [5.6, 12.4]) o.cil('madera', 12.95, h(12.95, z) - .3, z, .05, .05, 2.4, 0x6b5a44, 6, { choca: true });
    prisma(o, 'hoja', 0x3f7a55, [[12.85, y + 2.02], [12.85, y + 2.05], [14.7, y + 2.35], [14.7, y + 2.32]], 5.4, 12.6);
  }
  { const y = h(13.6, 14.8); o.caja('metal', 13.7, y - .3, 14.75, .08, 2.7, 3.9, 0x33383d, { choca: true }); for (let i = 1; i < 8; i++) o.caja('metal', 13.65, y, 12.8 + i * .49, .04, 2.35, .03, 0x24282c); }
  // postes y cables de la acera oriental
  const P = [15.2, 44, 76].map(z => { const x = 12.35; return posteLuz(o, x, h(x, z), z, 0, 8.6); }); cables(o, P[0], P[1]); cables(o, P[1], P[2]); cables(o, [P[1][0]], [[-6.9, 3.2, 36.4]], .35);
  // potrero del norte: talud con setos y eucaliptos altos al fondo
  for (let i = 0; i < 11; i++) { const x = -32.5 + i * 2.8, z = -12.4 - azar(i, 81) * .8, y = h(x, z); follaje(o, [[x, y + .45, z, 1.3, .6]], 110, .2, [0x5c7a3c, 0x4a6632, 0x6d8a48], i + 20); }
  for (const [x, z, a] of [[-31, -31, 15], [-26, -36, 18], [-21.5, -32, 16], [-16, -38, 19], [-11, -33, 15.5], [-6, -37, 17], [-28.5, -41, 17]]) eucalipto(o, x, z, a, Math.round(-x * 3));
}

export function ips(M, mats0, y, X) {
  const o = new Obra2(propios(mats0), M, O.x, y.ips, O.z, GIRO), G = []; clinica(o, G); redonda(o); lote(o, G); administrativa(o, G, X); vecinos(o);
  const [px, pz] = en(-5.6, PZ); X.metas.ips = [px, pz, 3]; const g = o.fin(); for (const m of G) { m.receiveShadow = true; g.add(m); } return g;
}
