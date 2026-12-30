// Lugares y archivos: todo lo que la página pide existe y usa rutas relativas (GitHub Pages sirve en una subcarpeta).
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { mundo } from './base.mjs'; import { SITIOS } from '../js/lugares.js';
const R = new URL('../', import.meta.url), leer = f => fs.readFileSync(new URL(f, R), 'utf8'), M = mundo();
test('los sitios caen dentro del mundo y tienen ficha', () => { assert.equal(new Set(SITIOS.map(s => s.id)).size, SITIOS.length); for (const s of SITIOS) { assert.ok(s.x > M.x0 + 300 && s.x < M.x0 + M.lado - 300 && s.z > M.z0 + 300 && s.z < M.z0 + M.lado - 300, s.id); assert.ok(s.texto && s.reto && s.nombre && s.radio, s.id); } });
test('los archivos enlazados existen y las rutas son relativas', () => {
  const h = leer('index.html') + leer('estilos.css') + leer('como-jugar.html') + leer('guia.css'), re = /(?:src|href|content)="([^"#]+\.(?:html|js|css|svg|woff2|jpg|webp))"|url\(([^)]+)\)/g; let n = 0;
  for (const m of h.matchAll(re)) { const u = m[1] || m[2]; n++; assert.ok(!u.startsWith('/'), u); if (!u.startsWith('http')) assert.ok(fs.existsSync(new URL(u, R)), 'falta ' + u); } assert.ok(n >= 5);
});
test('la guía nombra todos los sitios con su reto', () => { const g = leer('como-jugar.html'); for (const s of SITIOS) assert.ok(g.includes(`<a href="./?lugar=${s.id}">${s.nombre}</a><span>${s.reto}</span>`), s.id); assert.equal(g.match(/\?lugar=/g).length, SITIOS.length); });
test('los módulos importados existen, con mayúsculas exactas', () => { const l = new Set(fs.readdirSync(new URL('js/', R))); for (const f of l) for (const [, u] of leer('js/' + f).matchAll(/from '\.\/([^']+)'/g)) assert.ok(l.has(u), `${f} → ${u}`); });
test('nada queda por encima de los límites de GitHub', () => { for (const d of ['datos', 'lib', 'js', 'herramientas/fuente']) for (const f of fs.readdirSync(new URL(d + '/', R))) assert.ok(fs.statSync(new URL(d + '/' + f, R)).size < 50e6, f); });
