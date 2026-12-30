// Reparte casas a lado y lado de las calles reales. OSM casi no tiene edificios de Cumbal:
// las vías y los edificios con nombre son reales; las demás casas son una recreación.
import { azar, rect, seCruzan, Rejilla, esquinas, aLocal, aMundo } from './util.js';
import { ANCHO } from './mundo.js';

// Casas de la plaza vistas en fotos e imagen aérea: [x, z, frente, fondo, giro, pisos, muro, zócalo, techo (0 teja, 1 terraza)]
const G = -6 * Math.PI / 180, PLAZA = [
  [-24, -71, 21, 12, G, 1, 0xeef0ea, 0x6fbf2a, 0], [-59, -73, 14, 12, G, 1, 0x4fc0cc, 0xc0562c, 0],
  [-66.5, 60, 13, 12, Math.PI + G, 2, 0xecd58a, 0xd9685a, 1], [66, 9.5, 9, 13, -Math.PI / 2 + G, 2, 0x7cc4b4, 0xe8e6de, 0], [67, -2, 13, 13, -Math.PI / 2 + G, 3, 0xe9ddbb, 0x9a8a74, 1],
  [50, 68, 14, 10, Math.PI + G, 1, 0xefe2a0, 0xd9782c, 0]];
export function repartirCasas(M) {
  const casas = [], rej = new Rejilla(32);
  const meter = c => { const e = esquinas(c.r), xs = e.map(p => p[0]), zs = e.map(p => p[1]); rej.meter(c, Math.min(...xs) - 1, Math.min(...zs) - 1, Math.max(...xs) + 1, Math.max(...zs) + 1); casas.push(c); };
  const libre = (r, id) => {
    const es = esquinas(r);
    for (const [x, z] of [...es, [r.x, r.z]]) for (const c of rej.en(x, z)) if (seCruzan(r, c.r, -.05)) return false;
    for (const q of M.reservas) if (seCruzan(r, q)) return false;
    for (let i = 0; i < 4; i++) {
      const a = es[i], b = es[(i + 1) % 4];
      for (const t of [0, .33, .66]) { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, v = M.via(x, z); if (v && v.d < v.w + 1.1) return false; if (M.enLaguna(x, z)) return false; }
    }
    return Math.abs(M.altura(...es[0]) - M.altura(...es[2])) < 4.5 && Math.abs(M.altura(...es[1]) - M.altura(...es[3])) < 4.5;
  };
  for (const e of M.d.edificios) {
    const [x, z, w, d, a] = e.r; if (Math.min(w, d) < 3) continue; const r = rect(x, z, w, d, -a);
    if (M.reservas.some(q => seCruzan(r, q))) continue;
    meter({ r, pisos: w * d > 900 ? 1 : 2, real: true, n: e.n, tono: azar(x, z), techo: 1, semilla: casas.length });
  }
  for (const [x, z, w, d, g, pisos, muro, zocalo, techo] of PLAZA) { const r = rect(x, z, w, d, g); if (libre(r)) meter({ r, pisos, muro, zocalo, techo, urbano: true, tono: 0, semilla: casas.length }); }
  M.d.vias.forEach((v, id) => {
    const casco = v.t === 'residential' || v.t === 'tertiary', campo = v.t === 'unclassified' || v.t === 'track' || v.t === 'tertiary';
    if (!casco && !campo) return;
    const p = v.p;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], L = Math.hypot(dx, dz); if (L < 6) continue;
      const ux = dx / L, uz = dz / L;
      for (const lado of [-1, 1]) {
        const nx = -uz * lado, nz = ux * lado; let s = 1;
        while (s < L - 4) {
          const k = azar(id * 131 + i, Math.round(s * 10), lado + 7), mx = p[i] + ux * s, mz = p[i + 1] + uz * s, centro = Math.hypot(mx, mz);
          const urbano = v.t === 'residential' || (v.t === 'tertiary' && centro < 750);
          if (!urbano) { s += 60 + k * 200; if (k > .8 || s > L) continue; }
          const w = urbano ? 6 + k * 4.5 : 7 + k * 4, d = urbano ? 8 + azar(id, i, Math.round(s)) * 5 : 6.5;
          const f = ANCHO[v.t] / 2 + (urbano ? 1.7 : 6 + k * 8) + d / 2;
          if (urbano && s + w > L + 2) break;
          const cx = p[i] + ux * (s + w / 2) + nx * f, cz = p[i + 1] + uz * (s + w / 2) + nz * f;
          // la fachada (+z local) mira a la calle
          const r = rect(cx, cz, w, d, Math.atan2(-nx, -nz)), h = M.altura(cx, cz);
          const lote = urbano && centro > 380 && azar(id, i * 7, Math.round(s) + lado) < Math.min(.55, (centro - 380) / 900);
          if (!lote && h < 3700 && libre(r, id)) {
            const q = azar(Math.round(cx), Math.round(cz));
            meter({ r, pisos: !urbano ? 1 : centro < 260 ? 1 + (q > .5) + (q > .92) : 1 + (q > .68), tono: azar(Math.round(cx * 3), Math.round(cz)), techo: urbano ? q * 7 % 1 < .5 ? 0 : 1 : 0, urbano, semilla: casas.length });
          }
          s += urbano ? w + (k > .93 ? 3 : .05) : 12;
        }
      }
    }
  });
  for (const c of casas) {
    const h = [...esquinas(c.r), [c.r.x, c.r.z]].map(e => M.altura(...e)); c.base = Math.min(...h); c.y = Math.max(...h) + .08;
    c.alto = c.y + c.pisos * 2.9 + .2;
    // costados que dan a otra calle: llevan fachada y no culata
    c.calle = [[c.r.mx, 0], [-c.r.mx, 0], [0, -c.r.mz]].map(([a, b]) => { return [3, 5, 7.5].some(e => { const f = 1 + e / (Math.abs(a) + Math.abs(b)), [x, z] = aMundo(c.r, a * f, b * f), v = M.via(x, z); return !!v && v.d < v.w + .3; }); }); M.muro(c.r, c.base - 1, c.alto + 1);
  }
  return casas;
}
