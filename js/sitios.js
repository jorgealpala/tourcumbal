// Los sitios turísticos, modelados a mano. Primero preparar() allana el terreno; después construir() levanta todo.
import * as T from 'three';
import { azar, rect, aMundo } from './util.js';
import { porId, SITIOS } from './lugares.js';
import { crearPersona } from './personas.js';
import { montanas } from './montanas.js';
import { G6 } from './piezas.js';
import { templo, prepararTemplo } from './templo.js';
import { laguna, prepararLaguna } from './laguna.js';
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
export function construir(M, mats, y, escena) {
  const X = { gente: [], vapores: [], toldos: [], metas: { alcaldia: [71.3, 34, 5] } }, extra = [], GR = []; const sumar = q => { for (const g of [q].flat()) { escena.add(g); GR.push(g); } };
  lagunasAltas(M, mats, escena); sumar(templo(M, mats, y.templo, X, extra)); sumar(parque(M, mats, y.casco, X, extra)); sumar(alcaldia(M, mats, y.alcaldia, X, extra)); sumar(cabildo(M, mats, y, X, extra)); for (const f of [piedra, ips, hospital, polideportivo, divino, llorente]) sumar(f(M, mats, y, X, extra)); sumar(laguna(M, mats, y, X, extra, escena)); sumar(machines(M, mats, y, X, extra)); sumar(termales(M, mats, y, X, extra, escena)); sumar(montanas(M, mats, y, X, escena, S));
  for (const [m, o] of extra) { const g = new T.Group(); g.position.set(o.x, o.y, o.z); g.rotation.y = o.giro; g.add(m); escena.add(g); GR.push(g); }
  // gente: puestos fijos y paseantes del parque
  const P = []; X.gente.forEach(([x, z, a, papel], i) => P.push({ x, z, a, papel, fijo: true, s: i + 3 })); for (let i = 0; i < 16; i++) P.push({ x: 0, z: 0, a: 0, papel: 'vecino', s: i + 40, t: i * 3 });
  const marco = rect(0, 0, 0, 0, G6);
  for (const p of P) { p.g = crearPersona(mats, p.s, p.papel === 'autoridad' ? { ruana: 0x7c1f2b, sombrero: true, mujer: false } : p.papel === 'bañista' ? { bano: [0x1f3f7a, 0xb02a3a, 0x20242c, 0x2a8a94, 0xd8702a, 0x5a2a6a][p.s % 6], sombrero: false } : {}); escena.add(p.g); if (!p.fijo) { p.k = Math.floor(azar(p.s, 1) * PUNTOS.length); [p.x, p.z] = aMundo(marco, ...PUNTOS[p.k]); p.pausa = azar(p.s, 2) * 6; } p.y = M.apoyo(p.x, p.z, M.altura(p.x, p.z) + 1.5, 1); }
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
