// Movimiento a pie, a nado, al volante, en lancha y en vuelo de cóndor, con su cámara.
import * as T from 'three';
import { limitar, giroCorto, paso } from './util.js';
import { crearPersona, crearCondor } from './personas.js';
const SUELO = .02;
export class Jugador {
  constructor(M, mats, escena, audio) {
    Object.assign(this, { M, audio, x: 0, z: 0, y: 0, vy: 0, a: 0, vel: 0, modo: 'pie', auto: null, energia: 1, aire: false, nado: false, giroCam: 0, incl: .16, dist: 6, primera: false, sentado: false, sacude: 0 });
    this.figura = crearPersona(mats, 7, { ruana: 0x7c1f2b, mujer: false, mochila: true }); escena.add(this.figura); this.condor = crearCondor(mats); this.condor.visible = false; escena.add(this.condor); this.pc = new T.Vector3(); this.mira = new T.Vector3(); this.planeo = 0; this.v2 = new T.Vector3();
  }
  ir(x, z, a = this.a) { const M = this.M; Object.assign(this, { x: limitar(x, M.x0 + 200, M.x0 + M.lado - 200), z: limitar(z, M.z0 + 200, M.z0 + M.lado - 200), a, vel: 0, vy: 0, aire: false, giroCam: a }); this.y = M.apoyo(this.x, this.z, M.altura(this.x, this.z) + 1.2, .3); this.pc.set(1e9, 0, 0); }
  /** t: teclas {ade, lado, correr, salto, sube, baja}; dt en segundos */
  mover(dt, t, cam) {
    const M = this.M; if (this.modo === 'pie') this.andar(dt, t); else if (this.modo === 'auto') this.manejar(dt, t); else if (this.modo === 'lancha') this.navegar(dt, t); else this.volar(dt, t);
    const L = M.lado; this.x = limitar(this.x, M.x0 + 200, M.x0 + L - 200); this.z = limitar(this.z, M.z0 + 200, M.z0 + L - 200); this.camara(dt, cam, t);
  }
  andar(dt, t) {
    const M = this.M, h = M.altura(this.x, this.z), agua = M.enLaguna(this.x, this.z) && this.y < M.nivelLaguna - .2, quiere = Math.hypot(t.ade, t.lado) > .1; this.nado = agua && M.nivelLaguna - h > 1.25;
    const alto = paso(3300, 4700, this.y), corre = t.correr && this.energia > .02 && quiere; let meta = !quiere ? 0 : this.nado ? 1.7 : corre ? 6.6 : 2.6; if (agua && !this.nado) meta *= .6;
    if (quiere) { const d = this.giroCam + Math.atan2(t.lado, t.ade); this.a += giroCorto(d - this.a) * Math.min(1, dt * 10); const e = 1.2, s = (M.altura(this.x + Math.sin(this.a) * e, this.z - Math.cos(this.a) * e) - h) / e; meta *= limitar(1 - Math.max(0, s - .12) * .75, .25, 1); }
    this.vel += (meta - this.vel) * Math.min(1, dt * 9); if (this.vel < .02) this.vel = 0;
    this.energia = limitar(this.energia + dt * (corre ? -(.02 + alto * .06) : this.termal ? .12 : this.vel > .3 ? .006 : .025), 0, 1);
    let x = this.x + Math.sin(this.a) * this.vel * dt, z = this.z - Math.cos(this.a) * this.vel * dt;[x, z] = M.empujar(x, z, this.y, .32); const real = Math.hypot(x - this.x, z - this.z); this.x = x; this.z = z;
    let s = M.apoyo(x, z, this.y); if (this.nado) s = Math.max(s, M.nivelLaguna - 1.25);
    if (!this.aire && t.salto && !this.nado) { this.vy = 4.6; this.aire = true; } if (!this.aire && this.y - s > .7) { this.aire = true; this.vy = 0; }
    if (this.aire) { this.vy -= 13 * dt; this.y += this.vy * dt; if (this.y <= s && this.vy <= 0) { if (this.vy < -7) this.sacude = Math.min(.4, -this.vy * .02); this.y = s; this.vy = 0; this.aire = false; } } else { this.y += (s - this.y) * Math.min(1, dt * 18); this.audio.paso(real * (corre ? .72 : 1), agua); }
    const f = this.figura; f.position.set(this.x, this.y + SUELO, this.z); f.rotation.set(0, Math.PI - this.a, 0); f.animar(dt, this.vel, this.nado ? 'nado' : this.aire ? 'aire' : 'pie');
  }
  manejar(dt, t) {
    const M = this.M, g = this.auto, D = g.d, v = M.via(g.x, g.z), enVia = v && v.d < v.w + .8, max = D.max * (enVia ? (['track', 'unclassified'].includes(v.v.t) ? .72 : 1) : .42);
    const fx = Math.sin(g.a), fz = -Math.cos(g.a), y0 = M.altura(g.x + fx * D.eje, g.z + fz * D.eje), y1 = M.altura(g.x - fx * D.eje, g.z - fz * D.eje), pend = (y0 - y1) / (2 * D.eje);
    let ac = 0; if (t.ade > 0) ac = g.vel < -.5 ? 14 : D.ac * (1 - limitar(g.vel / max, 0, 1.4)); else if (t.ade < 0) ac = g.vel > .5 ? -13 : -D.ac * .7 * (1 + limitar(g.vel / 6, -1.2, 0)); else ac = -g.vel * .5 - Math.sign(g.vel) * .4; if (t.salto) ac = -g.vel * 4; else if (Math.abs(g.vel) > .3 || t.ade) ac -= 6.5 * limitar(pend, -.7, .7) * (t.ade > 0 && pend > 0 ? .7 : 1); if (g.vel > max) ac -= (g.vel - max) * 1.5;
    const an = g.vel; g.vel += ac * dt; if (!t.ade && an * g.vel < 0) g.vel = 0; if (Math.abs(g.vel) < .04 && !t.ade) g.vel = 0;
    const dir = D.giro / (1 + Math.abs(g.vel) * .085); g.dir = (g.dir || 0) + (limitar(t.lado, -1, 1) * dir - (g.dir || 0)) * Math.min(1, dt * 7); g.a += g.vel / (2 * D.eje) * Math.tan(g.dir) * dt;
    let x = g.x + Math.sin(g.a) * g.vel * dt, z = g.z - Math.cos(g.a) * g.vel * dt, ch = false; for (const s of [1, -1]) { const ox = Math.sin(g.a) * D.largo * s, oz = -Math.cos(g.a) * D.largo * s, [a, b, c] = M.empujar(x + ox, z + oz, g.y, D.via + .15, 1.8); if (c) { x = a - ox; z = b - oz; ch = true; } } if (ch) { if (Math.abs(g.vel) > 5) this.sacude = Math.min(.5, Math.abs(g.vel) * .03); g.vel *= Math.exp(-dt * 9); }
    if (M.enLaguna(x + Math.sin(g.a) * D.eje * Math.sign(g.vel), z - Math.cos(g.a) * D.eje * Math.sign(g.vel))) { g.vel = 0; x = g.x; z = g.z; } g.x = x; g.z = z; this.posar(g, dt); Object.assign(this, { x, z, y: g.y, a: g.a, vel: Math.abs(g.vel) }); this.energia = Math.min(1, this.energia + dt * .02);
    this.sentar(g, dt); this.giroCam += giroCorto(g.a - this.giroCam) * (this.libre > 0 ? 0 : Math.min(1, dt * 2.4)) * Math.min(1, Math.abs(g.vel) / 3);
  }
  posar(g, dt = 1) {
    const M = this.M, D = g.d, s = Math.sin(g.a), c = Math.cos(g.a), H = (l, f) => M.apoyo(g.x + s * f * D.eje + c * l * D.via, g.z - c * f * D.eje + s * l * D.via, (g.y ?? 1e9) + .1, .45), a = H(-1, 1), b = H(1, 1), d = H(-1, -1), e = H(1, -1), y = (a + b + d + e) / 4 + .1; g.y = g.y == null ? y : g.y + (y - g.y) * Math.min(1, dt * 14);
    const px = Math.atan2(a + b - d - e, 4 * D.eje), pz = Math.atan2(b + e - a - d, 4 * D.via); g.position.set(g.x, g.y, g.z); g.rotation.set(-px, Math.PI - g.a, 0, 'YXZ'); g.rotation.z = -pz; g.gr = (g.gr || 0) + (g.vel || 0) * dt / D.r; g.ruedas.forEach((r, i) => { r.giro.rotation.x = g.gr; if (i < 2) r.rotation.y = -(g.dir || 0); });
  }
  sentar(g, dt) { const [x, y, z] = g.d.silla; g.updateMatrixWorld(); this.v2.set(x, y - .42, z).applyMatrix4(g.matrixWorld); this.figura.position.copy(this.v2); this.figura.quaternion.copy(g.quaternion); this.figura.animar(dt, 0, 'sentado'); }
  navegar(dt, t) {
    const M = this.M, g = this.auto, D = g.d; g.vel += (t.ade > 0 ? D.ac : t.ade < 0 ? -D.ac * .7 : 0) * dt - g.vel * dt * (t.salto ? 1.6 : .24); g.dir = (g.dir || 0) + (t.lado * .75 - (g.dir || 0)) * Math.min(1, dt * 3); g.a += g.dir * dt * Math.min(1, Math.abs(g.vel) / 3) * Math.sign(g.vel || 1);
    let x = g.x + Math.sin(g.a) * g.vel * dt, z = g.z - Math.cos(g.a) * g.vel * dt; const pr = (D.largo || 2) * Math.sign(g.vel), ok = (a, b) => M.enLaguna(a, b) && M.altura(a, b) < M.nivelLaguna - .45; if (!ok(x + Math.sin(g.a) * pr, z - Math.cos(g.a) * pr) || !ok(x, z)) { g.vel *= -.25; x = g.x; z = g.z; }
    // muelles, jaulas y botes quietos
    for (const s of [.7, 0, -.7]) { const ox = Math.sin(g.a) * D.largo * s, oz = -Math.cos(g.a) * D.largo * s, [a, b, c] = M.empujar(x + ox, z + oz, g.y, .8, 1.2); if (c && ok(a - ox, b - oz)) { x = a - ox; z = b - oz; g.vel *= Math.exp(-dt * 3); } }
    g.x = x; g.z = z; this.flotar(g, dt); Object.assign(this, { x, z, y: g.y, a: g.a, vel: Math.abs(g.vel) }); this.sentar(g, dt); this.giroCam += giroCorto(g.a - this.giroCam) * (this.libre > 0 ? 0 : Math.min(1, dt * 1.8)) * Math.min(1, Math.abs(g.vel) / 2);
  }
  flotar(g, dt) { g.t = (g.t || g.x) + dt; g.y = this.M.nivelLaguna + .02 + Math.sin(g.t * 1.3) * .035; g.position.set(g.x, g.y, g.z); g.rotation.set(Math.sin(g.t * 1.1) * .015 - limitar((g.vel || 0) * .012, -.05, .1), Math.PI - g.a, Math.sin(g.t * .9) * .025 + (g.dir || 0) * limitar((g.vel || 0) * .025, 0, .2), 'YXZ'); }
  volar(dt, t) {
    const M = this.M, meta = t.correr ? 130 : t.ade < 0 ? 16 : t.ade > 0 ? 62 : 34; this.vel += (meta - this.vel) * Math.min(1, dt * 1.1); if (t.lado) this.giroCam += t.lado * dt * 1.05; const d = giroCorto(this.giroCam - this.a); this.a += d * Math.min(1, dt * 2.6); this.alab = (this.alab || 0) + (limitar(d * 1.6, -.95, .95) - (this.alab || 0)) * Math.min(1, dt * 4);
    const sube = (t.salto ? .55 : 0) - (t.baja ? .55 : 0) - (this.incl - .1) * 1.25, s = limitar(sube, -1, .8); this.pit = (this.pit || 0) + (s - (this.pit || 0)) * Math.min(1, dt * 2.5); const c = Math.cos(this.pit); this.x += Math.sin(this.a) * c * this.vel * dt; this.z -= Math.cos(this.a) * c * this.vel * dt; this.y += Math.sin(this.pit) * this.vel * dt;
    const m = Math.max(M.altura(this.x, this.z), M.nivelLaguna * (M.enLaguna(this.x, this.z) ? 1 : 0)) + 5; if (this.y < m) { this.y += (m - this.y) * Math.min(1, dt * 9); this.pit = Math.max(this.pit, .15); } this.y = Math.min(this.y, 7200);
    const k = this.condor; k.position.set(this.x, this.y, this.z); k.rotation.set(-this.pit, Math.PI - this.a, -this.alab, 'YXZ'); k.rotation.z = this.alab; k.animar(dt, limitar(this.pit * 1.3 + (t.correr ? .7 : 0), 0, 1)); this.energia = Math.min(1, this.energia + dt * .03);
  }
  camara(dt, cam, t) {
    this.libre = Math.max(0, (this.libre || 0) - dt); this.sacude *= Math.exp(-dt * 6); const M = this.M, vuelo = this.modo === 'condor', base = this.modo === 'pie' ? this.dist : vuelo ? 9 : this.auto.d.cam * this.dist / 6, p1 = this.primera && !vuelo, y = this.y + (this.modo === 'pie' ? (this.nado ? 1.35 : 1.62) : vuelo ? .6 : this.auto.d.silla[1] + .75);
    this.figura.visible = !p1 && !vuelo; this.condor.visible = vuelo; const a = this.giroCam, i = this.incl, ci = Math.cos(i), dx = Math.sin(a) * ci, dz = -Math.cos(a) * ci, dy = -Math.sin(i);
    let ox = this.x, oy = y, oz = this.z; if (p1 && this.modo !== 'pie') { const g = this.auto, [sx, sy, sz] = g.d.silla; this.v2.set(sx, sy + .8, sz + .12).applyMatrix4(g.matrixWorld); ox = this.v2.x; oy = this.v2.y; oz = this.v2.z; }
    if (p1) { cam.position.set(ox + dx * .1, oy, oz + dz * .1); this.mira.set(ox + dx * 9, oy + dy * 9, oz + dz * 9); }
    else { let d = base; if (!vuelo) for (let k = .6; k < base; k += .35) { const X = ox - dx * k, Z = oz - dz * k, Y = oy - dy * k; const [, , c] = M.empujar(X, Z, Y - .1, .2, .3); if (c) { d = Math.max(.7, k - .4); break; } } this.dr = this.dr == null || this.pc.x === 1e9 || d < this.dr ? d : this.dr + (d - this.dr) * Math.min(1, dt * 4); d = this.dr; const lado = this.modo === 'pie' ? .16 * d : 0; let X = ox - dx * d + Math.cos(a) * lado, Z = oz - dz * d + Math.sin(a) * lado, Y = oy - dy * d + (vuelo ? 1.4 : .12); const s = M.altura(X, Z) + .35; if (Y < s) Y = s; if (M.enLaguna(X, Z)) Y = Math.max(Y, M.nivelLaguna + .25); cam.position.set(X, Y, Z); this.mira.set(ox + dx * 8 + Math.cos(a) * lado, oy + dy * 8 + (vuelo ? .8 : 0), oz + dz * 8 + Math.sin(a) * lado); }
    if (this.pc.x !== 1e9 && !p1) { const k = 1 - Math.exp(-dt * (vuelo ? 9 : 24)); if (this.pc.distanceTo(cam.position) < 30) cam.position.lerpVectors(this.pc, cam.position, k); } this.pc.copy(cam.position); if (this.sacude > .01) cam.position.y += Math.sin(performance.now() * .06) * this.sacude * .25; cam.lookAt(this.mira);
    const f = (vuelo ? 58 : 50) + (cam.aspect < 1 ? 12 : 0) + (this.modo === 'auto' ? this.vel * .45 : vuelo ? limitar((this.vel - 40) * .12, 0, 12) : 0); if (Math.abs(cam.fov - f) > .05) { cam.fov += (f - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix(); }
  }
}
