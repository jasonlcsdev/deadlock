// Prepare les medias pour le web, dans media/ :
//   media/models/<heros>.glb   un fichier autonome par heros : geometrie quantifiee (KHR_mesh_quantization),
//                              textures WebP integrees, au plus TEXTURE_SIZE px. Lisible par three.js sans
//                              decodeur supplementaire (pas de Draco / Meshopt / KTX2).
//   media/models/manifest.json { hero_x: { file, idle, animations } }
//   media/images/...           chaque image referencee par data/*.json, en WebP (les .svg sont copies tels quels).
//                              Meme chemin que dans les donnees, extension .webp au lieu de .png.
//
//   node scripts/optimize-media.mjs [--models] [--images]   sans option : les deux
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEXTURE_SIZE = 1024;
const IMAGE_QUALITY = 85;
const args = process.argv.slice(2);
const doModels = !args.length || args.includes('--models');
const doImages = !args.length || args.includes('--images');
const mb = (n) => `${(n / 1048576).toFixed(1)} Mo`;

if (doModels) {
  const manifest = JSON.parse(readFileSync(join(root, 'extract/models/manifest.json'), 'utf8'));
  const outDir = join(root, 'media/models');
  mkdirSync(outDir, { recursive: true });
  const cli = join(root, 'node_modules/@gltf-transform/cli/bin/cli.js');
  const web = {};
  let before = 0, after = 0;
  for (const [id, m] of Object.entries(manifest)) {
    const src = join(root, 'extract/models', m.glb);
    const file = `${id.replace(/^hero_/, '')}.glb`;
    execFileSync(process.execPath, [cli, 'optimize', src, join(outDir, file),
      '--compress', 'quantize', '--texture-compress', 'webp', '--texture-size', String(TEXTURE_SIZE),
      // squelettes, noms de maillages et extras des materiaux a garder intacts
      '--simplify', 'false', '--join', 'false', '--flatten', 'false', '--instance', 'false', '--palette', 'false'],
    { stdio: 'pipe' });
    const texDir = dirname(src);
    const textures = JSON.parse(readFileSync(src).subarray(20, 20 + readFileSync(src).readUInt32LE(12)).toString('utf8'))
      .images?.map((i) => i.uri).filter(Boolean) ?? [];
    before += statSync(src).size + textures.reduce((s, u) => s + (existsSync(join(texDir, u)) ? statSync(join(texDir, u)).size : 0), 0);
    after += statSync(join(outDir, file)).size;
    web[id] = { file: `models/${file}`, idle: m.idle, animations: m.animations };
    console.log(`${id.padEnd(18)} ${mb(statSync(join(outDir, file)).size)}`);
  }
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(web, null, 1));
  console.log(`modeles : ${Object.keys(web).length}, ${mb(before)} -> ${mb(after)}`);
}

if (doImages) {
  // toutes les images referencees par les donnees (champ png, y compris les .svg)
  const wanted = new Set();
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (k === 'png' && typeof v === 'string') wanted.add(v); else walk(v);
    }
  };
  walk(JSON.parse(readFileSync(join(root, 'data/heroes.json'), 'utf8')).filter((h) => h.playable));
  walk(JSON.parse(readFileSync(join(root, 'data/items.json'), 'utf8')).items);
  walk(JSON.parse(readFileSync(join(root, 'data/abilities.json'), 'utf8')).abilities);
  let before = 0, after = 0, missing = 0;
  for (const p of wanted) {
    const src = join(root, 'extract/images', p);
    if (!existsSync(src)) { missing++; console.log('absente :', p); continue; }
    const dest = join(root, 'media/images', p.replace(/\.png$/i, '.webp'));
    mkdirSync(dirname(dest), { recursive: true });
    if (/\.svg$/i.test(p)) copyFileSync(src, dest);
    else await sharp(src).webp({ quality: IMAGE_QUALITY, alphaQuality: 90 }).toFile(dest);
    before += statSync(src).size; after += statSync(dest).size;
  }
  console.log(`images : ${wanted.size - missing}/${wanted.size}, ${mb(before)} -> ${mb(after)}`);
  if (missing) process.exitCode = 1;
}
