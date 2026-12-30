import fs from 'node:fs'; import zlib from 'node:zlib'; import { Mundo } from '../js/mundo.js';
const D = new URL('../datos/', import.meta.url);
export const mundo = () => new Mundo(JSON.parse(fs.readFileSync(new URL('mundo.json', D))), new Uint8Array(zlib.gunzipSync(fs.readFileSync(new URL('relieve.bin.gz', D)))));
