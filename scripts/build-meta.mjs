// Version du jeu d'ou viennent les donnees : data/meta.json { buildId, gameUpdated, extracted, counts }.
// Lit le manifeste Steam du jeu (appmanifest_1422450.acf, a cote du dossier common/Deadlock).
//   node scripts/build-meta.mjs [chemin du jeu]
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const GAME = process.argv[2] ?? process.env.DEADLOCK_DIR ?? 'F:/SteamLibrary/steamapps/common/Deadlock';
// Installation Steam normale (steamapps/common/Deadlock) ou SteamCMD avec force_install_dir (<dossier>/steamapps).
const acf = [path.resolve(GAME, '..', '..', 'appmanifest_1422450.acf'), path.join(GAME, 'steamapps', 'appmanifest_1422450.acf')]
  .find((f) => fs.existsSync(f)) ?? path.resolve(GAME, '..', '..', 'appmanifest_1422450.acf');

let buildId = null, gameUpdated = null;
if (fs.existsSync(acf)) {
  const src = fs.readFileSync(acf, 'utf8');
  buildId = /"buildid"\s+"(\d+)"/i.exec(src)?.[1] ?? null;
  const t = /"lastupdated"\s+"(\d+)"/i.exec(src)?.[1];
  gameUpdated = t ? new Date(Number(t) * 1000).toISOString() : null;
} else {
  console.warn(`manifeste Steam introuvable : ${acf}`);
}

const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
const heroes = read('heroes.json').filter((h) => h.playable);
const items = Object.keys(read('items.json').items ?? {});
const abilities = Object.keys(read('abilities.json').abilities ?? {});
const langs = fs.readdirSync(path.join(ROOT, 'data', 'i18n')).filter((d) => fs.statSync(path.join(ROOT, 'data', 'i18n', d)).isDirectory());

const meta = {
  buildId,
  gameUpdated,
  extracted: new Date().toISOString(),
  counts: { heroes: heroes.length, items: items.length, abilities: abilities.length, languages: langs.length },
};
fs.writeFileSync(path.join(ROOT, 'data', 'meta.json'), JSON.stringify(meta, null, 1));
console.log('meta.json', JSON.stringify(meta));
