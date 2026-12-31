// Los sitios turísticos, modelados a mano. Primero preparar() allana el terreno; después construir() levanta todo.
import * as T from 'three';
import { azar, rect, aMundo, soltarMallas } from './util.js';
import { porId, SITIOS } from './lugares.js';
import { crearPersona } from './personas.js';
import { montanas } from './montanas.js';
import { G6 } from './piezas.js';
import { templo, prepararTemplo } from './templo.js';
import { laguna, aguaLaguna, prepararLaguna } from './laguna.js';
import { termales, prepararTermales } from './termales.js';
import { alcaldia, prepararAlcaldia } from './alcaldia.js';
import { cabildo, prepararCabildo } from './cabildo.js';
import { machines, prepararMachines } from './machines.js';
import { piedra, prepararPiedra } from './piedra.js';
import { ips, prepararIps } from './ips.js';
import { hospital, prepararHospital } from './hospital.js';
import { polideportivo, prepararPolideportivo } from './polideportivo.js';
import { divino, prepararDivino } from './divino.js';
import { llorente, prepararLlorente } from './llorente.js';
import { parque, PUNTOS, nivel } from './parque.js';

const S = porId;

export function preparar(M) {
  const y = {}; y.casco = M.explanada(-22, 0, 236, 112, G6, 45, M.altura(0, 0), u => nivel(u - 21.9)); y.templo = y.casco + nivel(-70); y.alcaldia = y.casco + nivel(72);
  prepararTemplo(M, y); M.reservar(0, 0, 90, 84, G6); prepararAlcaldia(M, y);
  prepararCabildo(M, y);
  prepararPiedra(M, y); prepararIps(M, y); prepararHospital(M, y); prepararPolideportivo(M, y); prepararDivino(M, y); prepararLlorente(M, y);
  prepararLaguna(M, y);
  prepararMachines(M, y);
  prepararTermales(M, y);
  y.chiles = M.explanada(S.chiles.x, S.chiles.z, 5, 5, 0, 6);
  for (const s of SITIOS) { const l = s.llegada; if (l.rel) s.llegada = { x: s.x + l.x, z: s.z + l.z, a: l.a, i: l.i }; }
  return y;
}
/** Lagunas Verdes y demás espejos de agua pequeños de OpenStreetMap. */
function lagunasAltas(M, mats, escena) { const mt = new T.MeshStandardMaterial({ color: 0x173f37, roughness: .12, normalMap: mats.tx.olas, normalScale: new T.Vector2(.1, .1), envMapIntensity: 1.3 }); for (const a of M.d.aguas) { if (a.y == null) continue; const s = new T.Shape(), x0 = a.p[0], z0 = a.p[1]; for (let i = 0; i < a.p.length; i += 2) s[i ? 'lineTo' : 'moveTo'](a.p[i] - x0, z0 - a.p[i + 1]); const g = new T.ShapeGeometry(s).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 14, u.getY(i) / 14); const m = new T.Mesh(g, mt); m.position.set(x0, a.y, z0); escena.add(m); } }
/** Lo que se ve al llegar se construye de una vez; el resto queda en cola y se arma por partes con X.paso(), o de inmediato con X.construir(id). */
export function construir(M, mats, y, escena) {
  const X = { gente: [], vapores: [], toldos: [], lanchas: [], fumarola: [], petroglifo: [1e9, 1e9], enTermal: () => false, metas: { alcaldia: [71.3, 34, 5] }, alListo: null }, GR = [], P = [], marco = rect(0, 0, 0, 0, G6);
  const sumar = q => { for (const g of [q].flat()) { escena.add(g); GR.push(g); } };
  // gente: puestos fijos y paseantes del parque
  const alta = p => { p.g = crearPersona(mats, p.s, p.papel === 'autoridad' ? { ruana: 0x7c1f2b, sombrero: true, mujer: false } : p.papel === 'bañista' ? { bano: [0x1f3f7a, 0xb02a3a, 0x20242c, 0x2a8a94, 0xd8702a, 0x5a2a6a][p.s % 6], sombrero: false } : {}); escena.add(p.g); if (!p.fijo) { p.k = Math.floor(azar(p.s, 1) * PUNTOS.length); [p.x, p.z] = aMundo(marco, ...PUNTOS[p.k]); p.pausa = azar(p.s, 2) * 6; } p.y = M.apoyo(p.x, p.z, M.altura(p.x, p.z) + 1.5, 1); P.push(p); };
  let puestos = 0; const poblar = () => { for (; puestos < X.gente.length; puestos++) { const [x, z, a, papel] = X.gente[puestos]; alta({ x, z, a, papel, fijo: true, s: puestos + 3 }); } };
  const cola = [['templo', templo, y.templo], ['parque', parque, y.casco], ['alcaldia', alcaldia, y.alcaldia], ['cabildo', cabildo, y], ['piedra', piedra, y], ['ips', ips, y], ['hospital', hospital, y], ['polideportivo', polideportivo, y], ['divino', divino, y], ['llorente', llorente, y], ['laguna', laguna, y], ['machines', machines, y], ['termales', termales, y], ['montanas', (M, mats, y, X, extra, escena) => montanas(M, mats, y, X, escena, S), y]].map(([id, f, y]) => ({ id, f, y, extra: [] }));
  function avanzar(e, todo) {
    try {
      e.obra ??= e.f(M, mats, e.y, X, e.extra, escena); let r;
      do r = typeof e.obra.next === 'function' ? e.obra.next() : { done: true, value: e.obra }; while (todo && !r.done);
      if (!r.done) return;
      sumar(r.value); for (const [m, o] of e.extra) { const g = new T.Group(); g.position.set(o.x, o.y, o.z); g.rotation.y = o.giro; g.add(m); escena.add(g); GR.push(g); } poblar();
    } catch (err) { if (!X.alListo) throw err; console.error('No se pudo construir ' + e.id, err); } // con el juego abierto, un sitio con error no detiene a los demás
    cola.splice(cola.indexOf(e), 1); if (!cola.length) soltarMallas(); X.alListo?.(e.id);
  }
  lagunasAltas(M, mats, escena); sumar(aguaLaguna(M, mats, X)); for (const id of ['templo', 'parque', 'alcaldia', 'cabildo']) avanzar(cola.find(e => e.id === id), true);
  for (let i = 0; i < 16; i++) alta({ x: 0, z: 0, a: 0, papel: 'vecino', s: i + 40, t: i * 3 });
  const etapa = id => ['volcan', 'chiles', 'paramo'].includes(id) ? 'montanas' : id;
  X.construir = id => { const e = cola.find(e => e.id === etapa(id)); if (e) avanzar(e, true); };
  X.cercanos = (x, z) => { for (const s of SITIOS) if (Math.hypot(s.x - x, s.z - z) < (etapa(s.id) === 'montanas' ? 5000 : 1500)) X.construir(s.id); };
  X.paso = () => { if (cola.length) avanzar(cola[0], false); return cola.length > 0; };
  X.personas = P; X.grupos = GR;
  X.mover = (dt, cam, j) => {
    X.agua.mover(dt); for (const g of GR) g.visible = g === X.agua.malla || cam.distanceTo(g.position) < 5000;
    for (const p of P) {
      const d = Math.hypot(p.x - j.x, p.z - j.z); p.g.visible = d < 260; if (!p.g.visible) continue; let v = 0;
      if (!p.fijo && !(d < 2.4)) { if (p.pausa > 0) p.pausa -= dt; else { if (!p.meta) { const c = PUNTOS.map((q, i) => [i, Math.hypot(q[0] - PUNTOS[p.k][0], q[1] - PUNTOS[p.k][1])]).filter(q => q[1] > 1 && q[1] < 24); p.k = c[Math.floor(Math.random() * c.length)][0]; p.meta = aMundo(marco, ...PUNTOS[p.k]); } const dx = p.meta[0] - p.x, dz = p.meta[1] - p.z, l = Math.hypot(dx, dz); if (l < .4) { p.meta = null; p.pausa = Math.random() * 5; } else { v = 1.15; let x = p.x + dx / l * v * dt, z = p.z + dz / l * v * dt; const [a, b, c] = M.empujar(x, z, p.y, .3); if (c && Math.hypot(a - p.x, b - p.z) < v * dt * .25) { p.meta = null; p.pausa = 1; } p.x = a; p.z = b; p.a = Math.atan2(dx, dz); p.y = M.apoyo(p.x, p.z, p.y + .3); } } }
      const mira = d < 4.5 ? Math.atan2(j.x - p.x, j.z - p.z) : p.a; let g = mira - p.g.rotation.y; g = Math.atan2(Math.sin(g), Math.cos(g)); p.g.rotation.y += g * Math.min(1, dt * 6); p.g.position.set(p.x, p.y, p.z); p.g.animar(dt, v, d < 4.5 && p.saluda > 0 ? 'saludo' : 'pie'); if (p.saluda > 0) p.saluda -= dt;
    }
  }; return X;
}
