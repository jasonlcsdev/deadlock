// Garde-fou avant publication : les donnees reconstruites ne doivent rien perdre par rapport au site en ligne,
// et chaque heros jouable doit avoir son modele 3D et ses images. Code de sortie 1 au moindre probleme.
//   node deploy/gate.mjs [dossier data/ en ligne]
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const LIVE = process.argv[2];
const problems = [];

function counts(dir) {
  const read = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  return {
    heroes: read('heroes.json').filter((h) => h.playable).length,
    items: Object.keys(read('items.json').items).length,
    abilities: Object.keys(read('abilities.json').abilities).length,
    languages: fs.readdirSync(path.join(dir, 'i18n')).length,
  };
}

const now = counts(path.join(ROOT, 'data'));
if (LIVE && fs.existsSync(path.join(LIVE, 'heroes.json'))) {
  const before = counts(LIVE);
  // un heros ou une langue en moins, ou plus de 10 % d'objets ou de capacites en moins : a verifier a la main
  if (now.heroes < before.heroes) problems.push(`heros jouables : ${before.heroes} -> ${now.heroes}`);
  if (now.languages < before.languages) problems.push(`langues : ${before.languages} -> ${now.languages}`);
  for (const k of ['items', 'abilities']) if (now[k] < before[k] * 0.9) problems.push(`${k} : ${before[k]} -> ${now[k]}`);
  console.log('avant', before);
}
console.log('apres', now);

// medias : modele de chaque heros jouable, et chaque image referencee
const heroes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/heroes.json'), 'utf8')).filter((h) => h.playable);
const manifestFile = path.join(ROOT, 'media/models/manifest.json');
const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};
const noModel = heroes.filter((h) => !manifest[h.id] || !fs.existsSync(path.join(ROOT, 'media', manifest[h.id].file)));
if (noModel.length) problems.push(`modele 3D absent : ${noModel.map((h) => h.id).join(', ')}`);

const wanted = new Set();
const walk = (o) => {
  if (!o || typeof o !== 'object') return;
  for (const [k, v] of Object.entries(o)) if (k === 'png' && typeof v === 'string') wanted.add(v); else walk(v);
};
walk(heroes);
walk(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/items.json'), 'utf8')).items);
walk(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/abilities.json'), 'utf8')).abilities);
const noImage = [...wanted].filter((p) => !fs.existsSync(path.join(ROOT, 'media/images', p.replace(/\.png$/i, '.webp'))));
if (noImage.length) problems.push(`images absentes (${noImage.length}) : ${noImage.slice(0, 5).join(', ')}`);

if (problems.length) {
  console.error('GARDE-FOU :\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`garde-fou : ok (${wanted.size} images, ${heroes.length} modeles)`);
