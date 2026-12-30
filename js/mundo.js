// Datos del municipio: relieve, vías, laguna y choques. Sin Three.js, para poder probarlo en Node.
import { limitar, paso, ruido, Rejilla, aLocal, aMundo, esquinas, rect } from './util.js';

const LAT0 = .90966, LON0 = -77.79247, KX = 111306, KZ = 110574;
export const deGeo = (lat, lon) => [(lon - LON0) * KX, -(lat - LAT0) * KZ];
export const aGeo = (x, z) => [LAT0 - z / KZ, LON0 + x / KX];
export const ANCHO = { trunk: 8, trunk_link: 6, primary: 8, secondary: 7.5, tertiary: 7, residential: 6.5, unclassified: 5, service: 4, track: 3.4, path: 1.5, footway: 1.8 };

export class Mundo {
  /** @param {object} d mundo.json  @param {Uint8Array} bytes relieve.bin ya descomprimido */
  constructor(d, bytes) {
    Object.assign(this, { d, x0: d.x0, z0: d.z0, lado: d.lado, n: d.n, celda: d.lado / (d.n - 1), nivelLaguna: d.laguna.nivel });
    const n = d.n, H = this.H = new Float32Array(n * n), T = n * n;
    if (bytes.length !== T * 2) throw new Error('relieve.bin: tamaño inesperado');
    let fila = 0;
    for (let j = 0; j < n; j++) {
      let v = 0;
      for (let i = 0; i < n; i++) {
        const k = j * n + i; let dif = bytes[k] | bytes[T + k] << 8; if (dif > 32767) dif -= 65536;
        if (i === 0) { fila += dif; v = fila; } else v += dif;
        H[k] = d.base + v / 10;
      }
    }
    this.explanadas = []; this.muros = new Rejilla(24); this.pisos = new Rejilla(24); this.reservas = [];
    const p = d.laguna.p, c = [1e9, 1e9, -1e9, -1e9];
    for (let i = 0; i < p.length; i += 2) { c[0] = Math.min(c[0], p[i]); c[1] = Math.min(c[1], p[i + 1]); c[2] = Math.max(c[2], p[i]); c[3] = Math.max(c[3], p[i + 1]); }
    this.cajaLaguna = c;
    this.charcas = (d.aguas || []).filter(a => a.p).map(a => { const X = a.p.filter((_, i) => i % 2 === 0), Z = a.p.filter((_, i) => i % 2); return [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), a.p]; });
    this.tramos = new Rejilla(64);
    d.vias.forEach((v, id) => {
      const w = ANCHO[v.t] / 2, q = v.p;
      for (let i = 0; i + 3 < q.length; i += 2) {
        const s = { x: q[i], z: q[i + 1], dx: q[i + 2] - q[i], dz: q[i + 3] - q[i + 1], w, v, id };
        s.l2 = s.dx * s.dx + s.dz * s.dz; if (s.l2 < .01) continue;
        const M = 22; // hasta esta distancia se garantiza encontrar la vía
        const pasos = Math.ceil(Math.sqrt(s.l2) / 48);
        const vistas = new Set();
        for (let k = 0; k < pasos; k++) {
          const xa = s.x + s.dx * k / pasos, za = s.z + s.dz * k / pasos, xb = s.x + s.dx * (k + 1) / pasos, zb = s.z + s.dz * (k + 1) / pasos;
          for (let a = Math.floor((Math.min(xa, xb) - M) / 64); a <= Math.floor((Math.max(xa, xb) + M) / 64); a++)
            for (let b = Math.floor((Math.min(za, zb) - M) / 64); b <= Math.floor((Math.max(za, zb) + M) / 64); b++) {
              const c = this.tramos.clave(a, b); if (vistas.has(c)) continue; vistas.add(c);
              const l = this.tramos.m.get(c); l ? l.push(s) : this.tramos.m.set(c, [s]);
            }
        }
      }
    });
  }

  /** Relieve del satélite, con interpolación cúbica para que no se noten las celdas. */
  terreno(x, z) {
    const n = this.n, H = this.H, u = limitar((x - this.x0) / this.celda, 1, n - 3.001), v = limitar((z - this.z0) / this.celda, 1, n - 3.001);
    const i = u | 0, j = v | 0, a = u - i, b = v - j, a2 = a * a, a3 = a2 * a, b2 = b * b, b3 = b2 * b;
    // B-spline cúbico: continuo hasta la segunda derivada
    const w0 = (1 - 3 * a + 3 * a2 - a3) / 6, w1 = (4 - 6 * a2 + 3 * a3) / 6, w2 = (1 + 3 * a + 3 * a2 - 3 * a3) / 6, w3 = a3 / 6;
    const f = k => H[k - 1] * w0 + H[k] * w1 + H[k + 1] * w2 + H[k + 2] * w3, k = j * n + i;
    let h = f(k - n) * (1 - 3 * b + 3 * b2 - b3) / 6 + f(k) * (4 - 6 * b2 + 3 * b3) / 6 + f(k + n) * (1 + 3 * b + 3 * b2 - 3 * b3) / 6 + f(k + 2 * n) * b3 / 6;
    if (h > 3950) { const r = paso(3950, 4300, h); h += r * ((ruido(x / 21, z / 21) - .5) * 4.5 + (ruido(x / 7, z / 7) - .5) * 1.4); }
    return h;
  }
  /** Altura del suelo en metros sobre el mar, ya con las explanadas de los sitios. */
  altura(x, z) {
    let h = this.terreno(x, z);
    for (const e of this.explanadas) {
      const dx = x - e.r.x, dz = z - e.r.z; if (dx * dx + dz * dz > e.radio2) continue;
      const u = dx * e.r.c - dz * e.r.s, lx = Math.abs(u) - e.r.mx, lz = Math.abs(dx * e.r.s + dz * e.r.c) - e.r.mz;
      const f = Math.hypot(Math.max(lx, 0), Math.max(lz, 0)); if (f < e.borde) h += (e.y + (e.perfil ? e.perfil(u) : 0) - h) * (1 - paso(0, e.borde, f));
    }
    return h;
  }
  /** perfil: desnivel opcional a lo largo del ancho, para que una explanada larga conserve la caída del terreno. */
  explanada(x, z, ancho, fondo, giro, borde = 12, y = null, perfil = null) {
    const r = rect(x, z, ancho, fondo, giro); y ??= this.altura(x, z);
    this.explanadas.push({ r, y, borde, perfil, radio2: (Math.hypot(r.mx, r.mz) + borde) ** 2 }); return y;
  }
  /** Zona donde no se siembra ni se construye. */
  reservar(x, z, ancho, fondo, giro) { this.reservas.push(rect(x, z, ancho, fondo, giro)); }
  reservado(x, z, m = 0) { return this.reservas.some(r => { const [a, b] = aLocal(r, x, z); return Math.abs(a) < r.mx + m && Math.abs(b) < r.mz + m; }); }
  pendiente(x, z, e = 2) { return Math.hypot(this.altura(x + e, z) - this.altura(x - e, z), this.altura(x, z + e) - this.altura(x, z - e)) / (2 * e); }
  /** ¿Hay agua aquí? Dentro del contorno, o en la franja de orilla que quedó bajo el nivel. */
  enLaguna(x, z) {
    const c = this.cajaLaguna; if (x < c[0] - 25 || x > c[2] + 25 || z < c[1] - 25 || z > c[3] + 25) return false;
    if (this.enContorno(x, z)) return true;
    return this.altura(x, z) < this.nivelLaguna - .08 && [[18, 0], [-18, 0], [0, 18], [0, -18], [12, 12], [-12, 12], [12, -12], [-12, -12]].some(([a, b]) => this.enContorno(x + a, z + b));
  }
  /** ¿Cae dentro de una laguna pequeña de montaña? */
  enCharca(x, z) { return this.charcas.some(c => x > c[0] && x < c[2] && z > c[1] && z < c[3] && this.enContorno(x, z, c[4])); }
  enContorno(x, z, p = this.d.laguna.p) {
    let d = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
      if (p[i + 1] > z !== p[j + 1] > z && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) d = !d;
    return d;
  }
  /** Vía más cercana (hasta 22 m): {d: distancia al eje, w: medio ancho, v, dx, dz}. */
  via(x, z, menos = -1) {
    let m = null, md = 1e9;
    for (const s of this.tramos.en(x, z)) {
      if (s.id === menos) continue;
      const t = limitar(((x - s.x) * s.dx + (z - s.z) * s.dz) / s.l2, 0, 1), d = Math.hypot(x - s.x - s.dx * t, z - s.z - s.dz * t);
      if (d - s.w < md) { md = d - s.w; m = { d, w: s.w, v: s.v, dx: s.dx, dz: s.dz, x: s.x + s.dx * t, z: s.z + s.dz * t }; }
    }
    return m;
  }
  enVia(x, z, m = 0) { const v = this.via(x, z); return !!v && v.d < v.w + m; }
  muro(r, y0, y1) {
    const o = { ...r, y0, y1 }; const e = esquinas(r), xs = e.map(p => p[0]), zs = e.map(p => p[1]);
    this.muros.meter(o, Math.min(...xs) - 2, Math.min(...zs) - 2, Math.max(...xs) + 2, Math.max(...zs) + 2); return o;
  }
  piso(r, y) {
    const o = { ...r, y }; const e = esquinas(r), xs = e.map(p => p[0]), zs = e.map(p => p[1]);
    this.pisos.meter(o, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)); return o;
  }
  /** Altura donde se apoyan los pies: el suelo o el piso construido que quede al alcance. */
  apoyo(x, z, y, escalon = .55) {
    let h = this.altura(x, z);
    for (const p of this.pisos.en(x, z)) {
      if (p.y <= h || p.y > y + escalon) continue;
      const [a, b] = aLocal(p, x, z); if (Math.abs(a) <= p.mx && Math.abs(b) <= p.mz) h = p.y;
    }
    return h;
  }
  /** Saca un círculo de radio R de los muros. Devuelve [x, z, chocó]. */
  empujar(x, z, y, R, alto = 1.6) {
    let choco = false;
    for (let vuelta = 0; vuelta < 3; vuelta++) {
      let movio = false;
      for (const m of this.muros.en(x, z)) {
        if (y > m.y1 - .3 || y + alto < m.y0) continue;
        const [a, b] = aLocal(m, x, z), px = m.mx + R - Math.abs(a), pz = m.mz + R - Math.abs(b);
        if (px <= 0 || pz <= 0) continue;
        const na = px < pz ? Math.sign(a || 1) * (m.mx + R + .001) : a, nb = px < pz ? b : Math.sign(b || 1) * (m.mz + R + .001);
        [x, z] = aMundo(m, na, nb); movio = choco = true;
      }
      if (!movio) break;
    }
    return [x, z, choco];
  }
  lugarCercano(x, z, max = 2200) {
    let m = null, md = max;
    for (const l of this.d.lugares) { const d = Math.hypot(l.x - x, l.z - z); if (d < md) { md = d; m = l; } }
    return m;
  }
}

export async function cargarMundo(base = 'datos/', aviso = () => { }) {
  const [d, r] = await Promise.all([
    fetch(base + 'mundo.json').then(r => { if (!r.ok) throw new Error('mundo.json ' + r.status); return r.json(); }),
    fetch(base + 'relieve.bin.gz').then(async r => {
      if (!r.ok) throw new Error('relieve ' + r.status);
      const b = new Uint8Array(await r.arrayBuffer());
      // algunos servidores ya entregan el .gz descomprimido
      if (b[0] !== 0x1f || b[1] !== 0x8b) return b;
      return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    })]);
  aviso(); return new Mundo(d, r);
}
