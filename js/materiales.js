// Texturas dibujadas con canvas y materiales compartidos. Casi todas son grises claras: el color lo pone cada vértice.
import * as T from 'three';
import { azar, tablaAzar, motear } from './util.js';

const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); f(g, w, h); return c; };
const textura = (c, rep = true, color = true) => { const t = new T.CanvasTexture(c); if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const gris = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
function grano(g, w, h, f, n = w * h / 14, r = 2) { motear(g, n, f, i => { const s = 1 + azar(i, 3) * r; g.fillRect(azar(i, 1) * w, azar(i, 2) * h, s, s); }); }

/** Ruido que se repite sin costuras, para el detalle del suelo y las olas. */
function ruidoRepetido(n, octavas, semilla) {
  const a = new Float32Array(n * n); let amp = 1, tot = 0;
  for (const c of octavas) {
    const t = tablaAzar(c, semilla + c), z = (a, b) => t[(b % c) * c + a % c];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * c, v = y / n * c, i = u | 0, j = v | 0; let p = u - i, q = v - j; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q);
      a[y * n + x] += amp * ((z(i, j) * (1 - p) + z(i + 1, j) * p) * (1 - q) + (z(i, j + 1) * (1 - p) + z(i + 1, j + 1) * p) * q);
    }
    tot += amp; amp *= .62;
  }
  return a.map(v => v / tot);
}

export function crearMateriales() {
  const tx = {};
  tx.piedra = textura(lienzo(512, 512, (g, w, h) => { // sillares de piedra volcánica con junta clara
    g.fillStyle = '#d9d6d0'; g.fillRect(0, 0, w, h); const H = 64;
    for (let f = 0; f < 8; f++) { let x = -(f % 2) * 50 - azar(f, 1) * 20, x0 = x, i = 0; while (x < w) { let L = 78 + azar(f, i, 2) * 50; const v = 118 + azar(f, i, 3) * 70; for (const o of [0, w]) { g.fillStyle = `rgb(${v},${v - 2},${v - 5})`; g.fillRect(x + 2.5 + o, f * H + 2.5, L - 5, H - 5); g.fillStyle = gris(255, .13); g.fillRect(x + 3 + o, f * H + 3, L - 6, 3); g.fillStyle = gris(0, .2); g.fillRect(x + 3 + o, f * H + H - 7, L - 6, 4); } x += L; i++; } }
    grano(g, w, h, .22);
  }));
  tx.estuco = textura(lienzo(256, 256, (g, w, h) => { g.fillStyle = '#efefef'; g.fillRect(0, 0, w, h); grano(g, w, h, .07, 9000, 3); }));
  tx.madera = textura(lienzo(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = gris(185 + azar(i, 4) * 50); g.fillRect(i * 32, 0, 32, h); for (let k = 0; k < 26; k++) { g.fillStyle = gris(60, .1); g.fillRect(i * 32 + azar(i, k) * 30, 0, 1, h); } g.fillStyle = gris(20, .6); g.fillRect(i * 32, 0, 2, h); } }));
  tx.teja = textura(lienzo(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { const v = 165 + azar(x, y, 8) * 70, d = g.createLinearGradient(x * 16, 0, x * 16 + 16, 0); d.addColorStop(0, gris(v * .45)); d.addColorStop(.5, gris(v)); d.addColorStop(1, gris(v * .45)); g.fillStyle = d; g.fillRect(x * 16, y * 32, 16, 32); g.fillStyle = gris(0, .4); g.fillRect(x * 16, y * 32 + 29, 16, 3); } }));
  tx.adoquin = textura(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#8d857c'; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { const v = 172 + azar((x + 8) % 8, y, 6) * 70; g.fillStyle = gris(v); g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } grano(g, w, h, .14); }));
  tx.ladrillo = textura(lienzo(512, 512, (g, w, h) => { // tableta roja de la plaza, con junta ancha de gravilla
    g.fillStyle = '#a39c90'; g.fillRect(0, 0, w, h); grano(g, w, h, .5, 16000, 2); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const a = azar(x, y, 41), b = azar(x, y, 42) > .86 ? 26 : 0; g.fillStyle = `rgb(${112 + a * 36 + b * 1.2},${50 + a * 17 + b * .7},${47 + a * 14 + b * .1})`; g.fillRect(x * 64 + 6, y * 64 + 6, 53, 53); g.fillStyle = gris(255, .05 + azar(x, y, 43) * .07); g.fillRect(x * 64 + 6, y * 64 + 6, 53, 9); } grano(g, w, h, .09, 9000, 3); }));
  tx.cesped = textura(lienzo(512, 512, (g, w, h) => { const a = ruidoRepetido(w, [4, 16, 64, 256], 71), d = g.createImageData(w, w); for (let i = 0; i < a.length; i++) { const v = 120 + a[i] * 190; d.data.set([v, v, v * .96, 255], i * 4); } g.putImageData(d, 0, 0); for (let i = 0; i < 9000; i++) { g.fillStyle = gris(azar(i, 6) > .5 ? 255 : 0, .12); g.fillRect(azar(i, 1) * w, azar(i, 2) * h, 1.5, 3 + azar(i, 3) * 6); } }));
  tx.roca = textura(lienzo(512, 512, (g, w) => { const a = ruidoRepetido(w, [4, 8, 16, 32, 64, 128], 3), d = g.createImageData(w, w); for (let i = 0; i < a.length; i++) { const v = 90 + a[i] * 190 - (Math.abs(a[i] - .5) < .012 ? 45 : 0); d.data.set([v, v, v * .98, 255], i * 4); } g.putImageData(d, 0, 0); }));
  tx.pavimento = textura(lienzo(512, 512, (g, w, h) => { g.fillStyle = '#8b8a87'; g.fillRect(0, 0, w, h); grano(g, w, h, .2, 26000, 3); g.fillStyle = gris(40, .4); g.fillRect(0, 0, w, 2); g.fillRect(w / 2 - 1, 0, 2, h); for (let i = 0; i < 7; i++) { g.fillStyle = gris(50, .1); g.beginPath(); g.ellipse(azar(i, 1) * w, azar(i, 2) * h, 20 + azar(i, 3) * 50, 14 + azar(i, 4) * 30, 0, 0, 7); g.fill(); } }));
  tx.tierra = textura(lienzo(512, 512, (g, w, h) => { const a = ruidoRepetido(w, [8, 16, 32, 64, 128], 9), d = g.createImageData(w, w); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, huella = Math.exp(-(((u - .27) / .1) ** 2)) + Math.exp(-(((u - .73) / .1) ** 2)), v = .62 + a[y * w + x] * .6 + huella * .1; const k = (y * w + x) * 4; d.data.set([150 * v, 129 * v, 101 * v, 255], k); } g.putImageData(d, 0, 0); }));
  tx.culata = textura(lienzo(512, 512, (g, w, h) => { // muro de ladrillo sin pañetar, con viga y columna de concreto
    g.fillStyle = '#9c8f80'; g.fillRect(0, 0, w, h); for (let y = 0; y < 26; y++) for (let x = -1; x < 14; x++) { const v = azar((x + 14) % 14, y, 61); g.fillStyle = `rgb(${150 + v * 34},${88 + v * 26},${66 + v * 20})`; g.fillRect(x * 38 + (y % 2) * 19 + 1.5, y * 19.7 + 1.5, 35, 16.7); }
    for (let i = 0; i < 14; i++) { g.fillStyle = gris(205, .1); g.fillRect(azar(i, 1) * w, azar(i, 2) * h, 30 + azar(i, 3) * 90, 8 + azar(i, 4) * 30); } g.fillStyle = '#a19c93'; g.fillRect(0, 0, 40, h); g.fillRect(0, 0, w, 36); grano(g, w, h, .16, 16000, 3); g.fillStyle = gris(30, .12); for (let i = 0; i < 9; i++) g.fillRect(azar(i, 6) * w, 36, 5 + azar(i, 7) * 14, 60 + azar(i, 8) * 200);
  }));
  // Fachadas: 4×4 módulos (dos filas de primer piso, dos de pisos altos) y la misma lámina para las luces de noche.
  const fach = (g, luz) => {
    g.fillStyle = luz ? '#000' : '#f1efea'; g.fillRect(0, 0, 1024, 1024); if (!luz) grano(g, 1024, 1024, .06, 40000, 3);
    const vidrio = (x, y, w, h, on, marco = '#5d4a3a') => { if (luz) { if (on) { g.fillStyle = '#ffc878'; g.fillRect(x, y, w, h); g.fillStyle = '#6b4a22'; g.fillRect(x + w / 2 - 3, y, 6, h); } return; } g.fillStyle = marco; g.fillRect(x - 8, y - 8, w + 16, h + 16); const d = g.createLinearGradient(x, y, x + w, y + h); d.addColorStop(0, '#6f8794'); d.addColorStop(.5, '#33434d'); d.addColorStop(1, '#4d626e'); g.fillStyle = d; g.fillRect(x, y, w, h); g.fillStyle = marco; g.fillRect(x + w / 2 - 3, y, 6, h); g.fillRect(x, y + h * .4, w, 5); g.fillStyle = '#cfcabf'; g.fillRect(x - 14, y + h + 8, w + 28, 9); };
    const puerta = (x, y, w, h, c) => { if (luz) return; g.fillStyle = '#3a2c22'; g.fillRect(x - 6, y - 6, w + 12, h + 6); g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = gris(0, .22); for (let i = 0; i < 4; i++) g.fillRect(x + 8 + (i % 2) * (w / 2 - 2), y + 12 + (i >> 1) * h / 2, w / 2 - 14, h / 2 - 22); };
    for (let i = 0; i < 16; i++) {
      const x = i % 4 * 256, y = (i >> 2) * 256, on = i % 2 === 0;
      if (!luz) { g.fillStyle = gris(0, .16); g.fillRect(x, y + 246, 256, 10); }
      if (i < 8) {
        if (!luz) { g.fillStyle = gris(60, .5); g.fillRect(x, y + 218, 256, 38); }
        const c = ['#6b3f26', '#2f5a4a', '#7a2f2a', '#35506e', '#8a5a2c', '#4a4a4a', '#5a2f45', '#3c6b52'][i];
        if (i === 2 || i === 5) { if (!luz) { g.fillStyle = '#7f8a8f'; g.fillRect(x + 26, y + 58, 204, 198); for (let k = 0; k < 14; k++) { g.fillStyle = gris(0, .18); g.fillRect(x + 26, y + 58 + k * 14, 204, 3); } g.fillStyle = c; g.fillRect(x + 14, y + 16, 228, 32); g.fillStyle = '#f6eed8'; g.font = '700 22px sans-serif'; g.textAlign = 'center'; g.fillText(i === 2 ? 'TIENDA' : 'PANADERÍA', x + 128, y + 40); } else { g.fillStyle = '#c9a368'; g.fillRect(x + 14, y + 16, 228, 32); } }
        else { puerta(x + 28, y + 76, 72, 180, c); vidrio(x + 140, y + 86, 84, 88, on); }
      } else if (i % 4 === 3) { puerta(x + 90, y + 62, 76, 150, '#6b4a30'); if (!luz) { g.fillStyle = '#2f2a26'; g.fillRect(x + 40, y + 150, 176, 6); for (let k = 0; k < 15; k++) g.fillRect(x + 42 + k * 12, y + 150, 4, 66); g.fillRect(x + 36, y + 212, 184, 12); } }
      else { vidrio(x + 34, y + 66, 74, 100, on); vidrio(x + 148, y + 66, 74, 100, !on && i > 9); }
    }
  };
  tx.fachada = textura(lienzo(1024, 1024, g => fach(g, false)), false); tx.fachadaLuz = textura(lienzo(1024, 1024, g => fach(g, true)), false);
  const grabado = () => { // Sol de los Pastos: 3 × 2,44 m de piedra grabada. Las medidas del dibujo van en centímetros desde el centro del sol, con «y» hacia el borde lejano.
    const W = 1024, H = 832, E = W / 300, cx = W / 2 - 5 * E, cy = H / 2 - 3 * E, n = 512, a = ruidoRepetido(n, [4, 8, 16, 32, 64, 128], 12), b = ruidoRepetido(n, [3, 6, 12], 47);
    const surco = lienzo(W, H, g => {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.translate(cx, cy); g.scale(E, -E); g.lineCap = g.lineJoin = 'round';
      const T = (f, w = 1.5) => { for (const k of [1.35, 1, .68, .36]) { g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = w * k; g.beginPath(); f(); g.stroke(); } }, L = (...p) => p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)), en = (x, y, giro, e, f) => { g.save(); g.translate(x, y); g.rotate(giro); g.scale(e, Math.abs(e)); f(); g.restore(); };
      T(() => g.arc(0, 0, 20, 0, 7), 1.5); T(() => g.arc(0, 0, 17.4, 0, 7), 1.2); T(() => { L([-2.5, -2.5], [2.5, -2.5], [2.5, 2.5], [-2.5, 2.5], [-2.5, -2.5]); }, .9);
      for (let i = 0; i < 4; i++) en(0, 0, i * Math.PI / 2, 1, () => { for (const s of [-1, 1]) T(() => L([s * 1.1, 2.5], [s * 4.1, 7.6], [s * 3.9, 16.4], [s * .9, 7.4], [s * 1.1, 2.5]), .95); });
      // monos de perfil, mirando a la derecha: cabeza, lomo, patas quebradas y cola
      const mono = (cola, pata = 0) => { T(() => { g.moveTo(10.6, 5); g.arc(8.4, 5, 2.2, 0, 7); }, 1.5); T(() => { g.moveTo(6.6, 4); g.quadraticCurveTo(1, 5.5, -4, 2.4); }, 2.4); T(() => L([5.6, 3.2], [7.6, -1.6], [6, -7.6], [8, -7.8]), 1.4); T(() => L([3.6, 3.4], [2.6 + pata, -2.4], [3.4, -7.8]), 1.4); T(() => L([-4, 2.2], [-2, -3], [-4, -8], [-2.2, -8]), 1.4); T(() => L([-4.4, 2.4], [-7, -2.6], [-7.6, -8]), 1.4); T(cola, 1.3); };
      const alta = () => { g.moveTo(-4.4, 2.6); g.bezierCurveTo(-13, 1, -14, 9, -10.4, 9.6); g.bezierCurveTo(-7.6, 9.8, -8, 6.4, -9.8, 6.8); }, baja = () => { g.moveTo(-4.4, 2.6); g.bezierCurveTo(-9, 5, -13, 3, -13, -1.6); g.bezierCurveTo(-13, -5, -10, -5, -10.2, -2.6); };
      en(-55, 27, 0, 1, () => mono(alta)); en(-31, 19, 0, -.68, () => mono(alta, 1)); en(-13, 36, .5, .92, () => mono(alta, -1)); en(11, 38, 0, -1, () => mono(baja));
      const humano = h => { T(() => { g.moveTo(1.9, h - 2); g.arc(0, h - 2, 1.9, 0, 7); }, 1.3); T(() => L([0, h - 4], [0, h * .4]), 2); T(() => L([-5.4, h * .52], [-3, h * .7], [0, h * .74], [3, h * .68], [4.8, h * .48]), 1.3); T(() => L([-3, 0], [-2.2, h * .2], [0, h * .4], [2.2, h * .2], [3, 0]), 1.4); T(() => L([-6.4, 0], [-6, h * .95]), 1.1); };
      en(43, -5, 0, 1, () => humano(18)); en(41, -35.5, 0, 1, () => humano(21)); T(() => L([58, -34], [58.6, -14]), 2.6);
      const hoyo = (x, y, r) => { for (const k of [1, .92, .84]) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x, y, r * k, r * k * .86, .3, 0, 7); g.fill(); } }; for (let i = 0; i < 6; i++) hoyo(58 + i * 7.6, -66 - i * 2.6, 2); hoyo(38, -50, 4); hoyo(49, -56, 3.6);
    }), R = surco.getContext('2d').getImageData(0, 0, W, H).data, alto = new Float32Array(W * H), rn = (m, x, y) => m[(y & 511) * n + (x & 511)], hondo = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { // el surco, gastado: borde temblado y tramos casi borrados
      const X = Math.min(W - 1, Math.max(0, Math.round(x + (rn(a, x * 2 + 40, y * 2) - .5) * 11))), Y = Math.min(H - 1, Math.max(0, Math.round(y + (rn(a, x * 2, y * 2 + 200) - .5) * 11))); hondo[y * W + x] = R[(Y * W + X) * 4] / 255 * Math.min(1, .5 + rn(b, x + 77, y + 30) * .75) * (.75 + rn(a, x * 2, y * 2) * .5) * (x > cx + 32 * E && y < cy + 40 * E ? .68 : 1);
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) alto[y * W + x] = rn(a, x, y) * 5.5 + rn(a, x * 3, y * 3) * 3.4 - hondo[y * W + x] * 5;
    tx.petroglifo = textura(lienzo(W, H, g => {
      const d = g.createImageData(W, H), mez = (c, q, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; for (let i = 0; i < 3; i++) c[i] += (q[i] - c[i]) * t; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const k = y * W + x, X = (x - cx) / E, Y = (cy - y) / E, m = rn(b, x >> 1, y >> 1), f = rn(a, x, y), r = rn(a, x * 3 + 90, y * 3), c = [160, 148, 140];
        mez(c, [184, 172, 161], (m - .55) * 2.2); mez(c, [112, 103, 100], (.42 - m) * 2.6); mez(c, [192, 134, 84], Math.max(0, 1 - Math.abs(X - 27 - Y * .35 - (m - .5) * 26) / 7) * .7 * Math.max(0, 1 - Math.abs(Y) / 75) * (.5 + f)); // veta anaranjada junto al sol
        mez(c, [160, 158, 84], (1 - Math.abs(Y + 47 + X * .12 + (m - .5) * 44) / 13) * (r - .28) * 2.1); mez(c, [96, 84, 88], (-Y - 72 + (m - .5) * 60) / 26 * .85); mez(c, [204, 206, 188], (rn(a, x * 2 + y, y * 2 - x) * .7 + f * .8 - .92) * 8 * (m > .5 ? 1 : .35)); // liquen y borde violáceo
        const v = (.74 + f * .34 + r * .18) * (1 - .42 * hondo[k]); d.data.set([c[0] * v, c[1] * v, c[2] * v, 255], k * 4);
      } g.putImageData(d, 0, 0);
    }), false);
    tx.petroglifoRelieve = textura(lienzo(W, H, g => { const d = g.createImageData(W, H), h = (x, y) => alto[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const nx = (h(x - 1, y) - h(x + 1, y)) * .55, ny = (h(x, y + 1) - h(x, y - 1)) * .55, l = Math.hypot(nx, ny, 1); d.data.set([(nx / l * .5 + .5) * 255, (ny / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], (y * W + x) * 4); } g.putImageData(d, 0, 0); }), false, false);
  };
  const det = ruidoRepetido(512, [8, 16, 32, 64, 128, 256], 21), det2 = ruidoRepetido(512, [4, 8, 16, 32, 64], 33);
  tx.detalle = textura(lienzo(512, 512, g => { const d = g.createImageData(512, 512); for (let i = 0; i < det.length; i++) d.data.set([det[i] * 255, det2[i] * 255, 0, 255], i * 4); g.putImageData(d, 0, 0); }), true, false);
  const ola = ruidoRepetido(256, [5, 10, 20, 40], 50);
  tx.olas = textura(lienzo(256, 256, g => { const n = 256, d = g.createImageData(n, n), a = (x, y) => ola[((y + n) % n) * n + (x + n) % n]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (a(x - 1, y) - a(x + 1, y)) * 5, dy = (a(x, y - 1) - a(x, y + 1)) * 5, l = Math.hypot(dx, dy, 1); d.data.set([(dx / l * .5 + .5) * 255, (dy / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], (y * n + x) * 4); } g.putImageData(d, 0, 0); }), true, false);
  tx.humo = textura(lienzo(128, 128, g => { const d = g.createRadialGradient(64, 64, 4, 64, 64, 62); d.addColorStop(0, 'rgba(255,255,255,.55)'); d.addColorStop(.5, 'rgba(255,255,255,.22)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }), false);

  const std = (o) => new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, ...o });
  const m = {
    tx,
    piedra: std({ map: tx.piedra }), estuco: std({ map: tx.estuco }), madera: std({ map: tx.madera, roughness: .75 }), teja: std({ map: tx.teja }), adoquin: std({ map: tx.adoquin }), ladrillo: std({ map: tx.ladrillo, roughness: .78 }), cesped: std({ map: tx.cesped }), culata: std({ map: tx.culata }), roca: std({ map: tx.roca }),
    liso: std({}), metal: std({ roughness: .45, metalness: .55 }), oro: std({ roughness: .35, metalness: .8 }), pintura: std({ roughness: .35, metalness: .15 }),
    vidrio: std({ roughness: .12, metalness: .3, emissive: 0xffc070, emissiveIntensity: 0 }), foco: std({ emissive: 0xffd090, emissiveIntensity: 0 }), vela: std({ emissive: 0xffb050, emissiveIntensity: 1.6 }),
    fachada: std({ map: tx.fachada, emissiveMap: tx.fachadaLuz, emissive: 0xffffff, emissiveIntensity: 0 }),
    hoja: std({ side: T.DoubleSide }), 
    pavimento: std({ map: tx.pavimento, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), tierra: std({ map: tx.tierra, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    anden: std({ map: tx.estuco, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
  };
  /** La piedra grabada sólo se dibuja al construir los Machines. */
  m.grabado = () => { if (!m.petroglifo) { grabado(); m.petroglifo = std({ map: tx.petroglifo, normalMap: tx.petroglifoRelieve }); } };
  m.ponerNoche = n => { m.vidrio.emissiveIntensity = n * .9; m.foco.emissiveIntensity = n * 3; m.fachada.emissiveIntensity = n * 1.1; };
  return m;
}
