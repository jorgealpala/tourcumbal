// Personas con ruana y sombrero, y sus movimientos.
import * as T from 'three';
import { Obra } from './obra.js';
import { azar } from './util.js';
const RUANA = [0x7c1f2b, 0x2d4a6b, 0x4d3423, 0x5e6b4a, 0x8a5a2a, 0x36302e, 0x9a3b52, 0xb8a88a], PIEL = [0xa8714a, 0x94603d, 0xb98258, 0x855235], PANT = [0x2a2f3a, 0x3b3128, 0x4a4a50, 0x1f2430], SOMBRERO = [0x3a2f26, 0x211d1b, 0xd8c79a, 0x6b5a48];
export function crearPersona(mats, s = 0, op = {}) {
  const e = (l, k) => l[Math.floor(azar(s, k) * l.length)], ruana = op.ruana ?? e(RUANA, 1), piel = e(PIEL, 2), pant = op.bano ? piel : e(PANT, 3), mujer = op.mujer ?? azar(s, 4) > .5, G = new T.Group(), un = f => { const o = new Obra(mats); f(o); const g = o.fin(); return g.children.length === 1 ? g.children[0] : g; };
  const cuerpo = new T.Group(); G.add(cuerpo);
  const tronco = un(o => {
    o.cil('liso', 0, .82, 0, .17, .19, .3, op.bano ?? pant, 10); // cadera
  if (op.bano) { o.esfera('liso', 0, 1.24, 0, .2, mujer ? op.bano : piel, { esc: [1, 1.15, .62] }); o.esfera('liso', 0, 1.38, 0, .2, piel, { esc: [1.25, .42, .6] }); } else {
    const perfil = [[.0, 1.5], [.1, 1.49], [.2, 1.44], [.29, 1.32], [.35, 1.12], [.39, .92], [.37, .91], [.3, 1.05]].map(p => new T.Vector2(...p)), g = new T.LatheGeometry(perfil.reverse(), 18); g.scale(1, 1, .72); o.pieza(g, 'hoja', ruana);
    for (const y of [1.0, 1.06]) { const f = new T.LatheGeometry([new T.Vector2(.375 - (y - 1) * .3, y + .018), new T.Vector2(.385 - (y - 1) * .3, y - .008)].reverse(), 18); f.scale(1.01, 1, .73); o.pieza(f, 'hoja', 0xe8d8b0); } }
    o.cil('liso', 0, 1.44, 0, .065, .06, .14, piel, 8); o.esfera('liso', 0, 1.67, 0, .115, piel, { esc: [.92, 1.12, 1] }); o.esfera('liso', 0, 1.7, -.022, .12, 0x15110f, { esc: [.98, 1.02, .98], media: true }); o.esfera('liso', 0, 1.655, .115, .02, piel, { seg: 6, seg2: 5 });
    for (const x of [-.042, .042]) o.esfera('liso', x, 1.69, .1, .014, 0x120d0a, { seg: 6, seg2: 5 });
    if (mujer) { o.cil('liso', 0, 1.25, -.11, .03, .045, .38, 0x15110f, 7); if (!op.bano) o.cil('liso', 0, .42, 0, .3, .2, .5, e([0x1d2438, 0x4a1f2a, 0x24382c], 7), 14); }
    if (op.sombrero !== false) { const c = e(SOMBRERO, 5); o.cil('liso', 0, 1.745, 0, .215, .21, .018, c, 20); o.cil('liso', 0, 1.755, 0, .125, .105, .115, c, 16); o.cil('liso', 0, 1.76, 0, .128, .126, .025, 0x1a1412, 16); }
    if (op.mochila) { o.caja('liso', 0, 1.02, -.32, .32, .42, .17, 0x2f6b5a); o.caja('liso', 0, 1.08, -.42, .22, .2, .07, 0xd8902e); }
  }); cuerpo.add(tronco);
  const brazo = x => { const g = new T.Group(); g.position.set(x, 1.36, 0); g.add(un(o => { o.cil('liso', 0, -.33, 0, .05, .062, .33, op.bano ? piel : ruana, 8); o.cil('liso', 0, -.56, .0, .038, .047, .25, op.bano ? piel : 0xd8d0c0, 8); o.esfera('liso', 0, -.6, 0, .05, piel, { seg: 8, seg2: 6, esc: [.8, 1.2, 1] }); })); cuerpo.add(g); return g; };
  const pierna = x => { const g = new T.Group(), r = new T.Group(); g.position.set(x, .86, 0); r.position.y = -.41; g.add(un(o => o.cil('liso', 0, -.42, 0, .068, .09, .44, pant, 9)), r); r.add(un(o => { o.cil('liso', 0, -.37, 0, .055, .068, .39, pant, 9); o.caja('liso', 0, -.45, .045, .11, .1, .27, op.bano ? piel : 0x241a14); })); cuerpo.add(g); g.rod = r; return g; };
  const B = [brazo(-.27), brazo(.27)], P = [pierna(-.1), pierna(.1)]; let f = azar(s, 9) * 6;
  G.animar = (dt, v, modo = 'pie') => {
    f += dt * (v > 0 ? 3.2 + v * 1.55 : 1.4); const a = Math.min(v / 5, 1) * .75 + (v > .1 ? .22 : 0), w = Math.sin(f);
    cuerpo.rotation.set(0, 0, 0); cuerpo.position.y = v > .1 ? Math.abs(Math.cos(f)) * .035 * (1 + v * .15) : Math.sin(f) * .004;
    if (modo === 'nado') { cuerpo.rotation.x = 1.25; cuerpo.position.set(0, .35, -.6); B[0].rotation.set(-2.4 + Math.sin(f) * .8, 0, -.4 - Math.cos(f) * .4); B[1].rotation.set(-2.4 + Math.sin(f) * .8, 0, .4 + Math.cos(f) * .4); P[0].rotation.x = Math.sin(f * 2) * .3; P[1].rotation.x = -Math.sin(f * 2) * .3; return; } cuerpo.position.z = 0;
    if (modo === 'sentado') { cuerpo.position.y = -.42; for (const i of [0, 1]) { P[i].rotation.x = -1.45; P[i].rod.rotation.x = 1.35; B[i].rotation.set(-.95, 0, i ? -.12 : .12); } return; }
    if (modo === 'aire') { P[0].rotation.x = -.5; P[0].rod.rotation.x = .8; P[1].rotation.x = .25; P[1].rod.rotation.x = .4; B[0].rotation.set(-.4, 0, -.7); B[1].rotation.set(-.4, 0, .7); return; }
    P[0].rotation.x = w * a; P[1].rotation.x = -w * a; P[0].rod.rotation.x = Math.max(0, -Math.cos(f)) * a * 1.4; P[1].rod.rotation.x = Math.max(0, Math.cos(f)) * a * 1.4;
    B[0].rotation.set(-w * a * .8, 0, -.16); B[1].rotation.set(w * a * .8, 0, .16); if (v > 4) { B[0].rotation.x -= .5; B[1].rotation.x -= .5; cuerpo.rotation.x = .12; } if (modo === 'saludo') B[1].rotation.set(0, 0, 2.5 + Math.sin(f * 4) * .25);
  };
  G.animar(0, 0); return G;
}
export function crearCondor(mats) {
  const G = new T.Group(), o = new Obra(mats), N = 0x17171a, B = 0xf2f0ea; o.esfera('liso', 0, 0, 0, .34, N, { esc: [.85, .8, 2.1] }); o.cil('liso', 0, -.14, .62, .17, .13, .3, B, 9, { rx: 1.3 }); o.esfera('liso', 0, .06, .92, .11, 0xb0685a, { esc: [.85, .9, 1.4] }); o.cil('liso', 0, .0, 1.06, .05, .012, .16, 0xe8dcc0, 7, { rx: 1.8 }); for (let i = -3; i <= 3; i++) o.caja('liso', i * .09, -.02, -.95 + Math.abs(i) * .04, .12, .025, .75, N, { ry: -i * .1 }); G.add(o.fin());
  const ala = s => { const g = new T.Group(), q = new Obra(mats); g.position.set(s * .2, .1, .1); q.caja('liso', s * .75, -.02, 0, 1.5, .06, .8, N); q.caja('liso', s * .75, .042, -.1, 1.3, .02, .5, B); g.add(q.fin()); const p = new T.Group(), r = new Obra(mats); p.position.x = s * 1.45; r.caja('liso', s * .5, -.02, .02, 1.05, .05, .72, N); r.caja('liso', s * .4, .034, -.12, .8, .02, .4, B); for (let i = 0; i < 6; i++) r.caja('liso', s * 1.28, -.01, .3 - i * .14, .75, .02, .08, N, { ry: s * (-.35 + i * .17) }); p.add(r.fin()); g.add(p); g.punta = p; G.add(g); return g; }, A = [ala(-1), ala(1)]; let f = 0;
  G.animar = (dt, fuerza) => { f += dt * (1.5 + fuerza * 5); const a = .06 + fuerza * .4; for (const [i, s] of [[0, -1], [1, 1]]) { A[i].rotation.z = s * (.1 + Math.sin(f) * a); A[i].punta.rotation.z = s * (.12 + Math.sin(f - .9) * a * .8); } }; return G;
}
