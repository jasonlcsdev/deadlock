// Ecrit data/raw/<nom>.json pour chaque scripts/*.vdata decompile (sans les sous-dossiers).
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseKV3 } from './kv.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2] ?? join(root, 'extract/scripts');
const out = join(root, 'data/raw');
mkdirSync(out, { recursive: true });
for (const f of readdirSync(src).filter((f) => f.endsWith('.vdata'))) {
  const o = parseKV3(readFileSync(join(src, f), 'utf8'));
  writeFileSync(join(out, f.replace('.vdata', '.json')), JSON.stringify(o, null, 1));
}
console.log('ecrit dans', out);
