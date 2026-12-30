// El reparto de casas no invade calles, ni el agua, ni otras casas.
import test from 'node:test'; import assert from 'node:assert/strict'; import { mundo } from './base.mjs'; import { repartirCasas } from '../js/casas.js'; import { esquinas, seCruzan } from '../js/util.js';
const M = mundo(); M.reservar(0, 0, 90, 84, -.1); const C = repartirCasas(M), hechas = C.filter(c => !c.real);
test('hay un pueblo', () => { assert.ok(C.filter(c => Math.hypot(c.r.x, c.r.z) < 900).length > 1500); });
test('ninguna casa pisa una calle ni la laguna', () => { for (const c of hechas) for (const e of esquinas(c.r)) { const v = M.via(...e); assert.ok(!v || v.d >= v.w + 1, `casa ${c.semilla} sobre ${v?.v.n}`); assert.ok(!M.enLaguna(...e)); } });
test('ninguna casa se monta sobre otra', () => { const s = hechas.slice().sort((a, b) => a.r.x - b.r.x); for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length && s[j].r.x - s[i].r.x < 16; j++) if (Math.abs(s[i].r.z - s[j].r.z) < 16) assert.ok(!seCruzan(s[i].r, s[j].r, -.1)); });
test('el parque queda libre', () => { assert.ok(!C.some(c => Math.abs(c.r.x) < 38 && Math.abs(c.r.z) < 36)); });
test('siempre sale el mismo pueblo', () => { const N = mundo(); N.reservar(0, 0, 90, 84, -.1); assert.deepEqual(repartirCasas(N).slice(0, 500).map(c => c.r), C.slice(0, 500).map(c => c.r)); });
