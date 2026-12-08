// Verifie que tous les .vdata et tous les fichiers de langue se lisent.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseKV3, parseKV1 } from './kv.mjs';

const [scripts, loc] = process.argv.slice(2);
let bad = 0;
for (const f of readdirSync(scripts, { recursive: true }).filter((f) => f.endsWith('.vdata'))) {
  try { const o = parseKV3(readFileSync(join(scripts, f), 'utf8')); if (f.split(/[\\/]/).length === 1) console.log(f, Object.keys(o).length); }
  catch (e) { bad++; console.log('ECHEC', f, e.message); }
}
let langs = 0;
for (const f of readdirSync(loc, { recursive: true }).filter((f) => f.endsWith('.txt'))) {
  try { const o = parseKV1(readFileSync(join(loc, f), 'utf8')); if (f.includes('french')) console.log(f, Object.keys(o.Tokens ?? {}).length); langs++; }
  catch (e) { bad++; console.log('ECHEC', f, e.message); }
}
console.log(`fichiers de langue lus : ${langs}, echecs : ${bad}`);
