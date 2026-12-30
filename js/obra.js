// Constructor de piezas: junta cajas, cilindros y muros por material, y registra sus choques y pisos.
import * as T from 'three';
import { mergeGeometries } from './lib-geo.js';
import { rect, aMundo } from './util.js';

const col = new T.Color(), ESCALA = { piedra: 3.2, teja: 2.4, adoquin: 2.6, ladrillo: 2.35, cesped: 4, madera: 1.6, roca: 4, estuco: 3, petroglifo: 0 };
export class Obra {
  constructor(mats, M = null, x = 0, y = 0, z = 0, giro = 0) { Object.assign(this, { mats, M, x, y, z, giro, l: {}, muros: [] }); this.marco = rect(x, z, 0, 0, giro); }
  pieza(g, mat, color = 0xffffff, mtx = null) {
    if (g.index) g = g.toNonIndexed(); if (mtx) g.applyMatrix4(mtx);
    const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), e = ESCALA[mat]; col.set(color);
    for (let i = 0; i < p.count; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    if (e) { const uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i += 3) { // proyección según la cara
      let ax = 0, ay = 0, az = 0; for (let k = 0; k < 3; k++) { ax += n.getX(i + k); ay += n.getY(i + k); az += n.getZ(i + k); } ax = Math.abs(ax); ay = Math.abs(ay); az = Math.abs(az);
      for (let k = i; k < i + 3; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k); let u, v; if (ay > ax * 1.3 && ay > az * 1.3) { u = X; v = Z; } else if (ax > az) { u = Z; v = mat === 'teja' ? -X : Y; } else { u = X; v = Y; } if (mat === 'teja' && ay > .5) { const t = ax > az; u = t ? Z : X; v = t ? X : Z; } uv[k * 2] = u / e; uv[k * 2 + 1] = v / e; } }
      g.setAttribute('uv', new T.BufferAttribute(uv, 2)); }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    g.morphAttributes = {}; (this.l[mat] ||= []).push(g); return this;
  }
  m(x, y, z, ry = 0, rx = 0, rz = 0) { return new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(1, 1, 1)); }
  /** Caja apoyada en y (no centrada en altura). o: {ry,rx,rz,choca,piso} */
  caja(mat, x, y, z, w, h, d, color, o = {}) {
    this.pieza(new T.BoxGeometry(w, h, d), mat, color, this.m(x, y + h / 2, z, o.ry, o.rx, o.rz));
    if (o.choca) this.choque(x, z, w, d, y, y + h, o.ry); if (o.piso) this.piso(x, z, w, d, y + h, o.ry); return this;
  }
  cil(mat, x, y, z, r1, r2, h, color, seg = 12, o = {}) { this.pieza(new T.CylinderGeometry(r2, r1, h, seg, 1, !!o.abierto), mat, color, this.m(x, y + h / 2, z, o.ry, o.rx, o.rz)); if (o.choca) this.choque(x, z, r1 * 1.8, r1 * 1.8, y, y + h); return this; }
  esfera(mat, x, y, z, r, color, o = {}) { const g = new T.SphereGeometry(r, o.seg || 14, o.seg2 || 10, 0, 7, 0, o.media ? Math.PI / 2 : Math.PI); if (o.esc) g.scale(...o.esc); return this.pieza(g, mat, color, this.m(x, y, z, o.ry, o.rx, o.rz)); }
  /** Muro en el plano XY con vanos: cada vano es {x,y,w,h,arco}. */
  muro(mat, x, y, z, w, h, esp, color, vanos = [], o = {}) {
    const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); if (o.pico) s.lineTo(0, h + o.pico); s.lineTo(-w / 2, h);
    for (const v of vanos) { const p = new T.Path(), a = v.w / 2, b = Math.max(v.y, .002), t = v.arco === false ? v.y + v.h : v.y + v.h - a; p.moveTo(v.x - a, b); p.lineTo(v.x - a, t); if (v.arco === false) p.lineTo(v.x + a, t); else p.absarc(v.x, t, a, Math.PI, 0, true); p.lineTo(v.x + a, b); s.holes.push(p); }
    const g = new T.ExtrudeGeometry(s, { depth: esp, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -esp / 2); return this.pieza(g, mat, color, this.m(x, y, z, o.ry));
  }
  /** Techo a dos aguas, cumbrera a lo largo de z. */
  techo(mat, x, y, z, w, d, alto, color, o = {}) {
    const a = w / 2, b = d / 2, P = [[-a, 0, b], [-a, 0, -b], [0, alto, -b], [0, alto, b], [a, 0, b], [a, 0, -b]], q = (i, j, k, l) => [P[i], P[j], P[k], P[i], P[k], P[l]];
    const v = [...q(1, 0, 3, 2), ...q(4, 5, 2, 3), P[0], P[4], P[3], P[5], P[1], P[2], ...q(0, 1, 5, 4)], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(v.length * 2, 2)); g.computeVertexNormals(); return this.pieza(g, mat, color, this.m(x, y, z, o.ry));
  }
  choque(x, z, w, d, y0, y1, ry = 0) { if (this.M) { const [a, b] = aMundo(this.marco, x, z); this.M.muro(rect(a, b, w, d, this.giro + ry), this.y + y0, this.y + y1); } }
  piso(x, z, w, d, y, ry = 0) { if (this.M) { const [a, b] = aMundo(this.marco, x, z); this.M.piso(rect(a, b, w, d, this.giro + ry), this.y + y); } }
  aMundo(x, z) { return aMundo(this.marco, x, z); }
  fin(sombra = true) {
    const G = new T.Group(); G.position.set(this.x, this.y, this.z); G.rotation.y = this.giro;
    for (const k in this.l) { const g = mergeGeometries(this.l[k]), me = new T.Mesh(g, this.mats[k]); me.castShadow = sombra; me.receiveShadow = true; me.name = k; G.add(me); } this.l = {}; return G;
  }
}
