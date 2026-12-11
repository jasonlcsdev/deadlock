// Index leger de la recherche globale : data/i18n/<langue>/search.json, une ligne par heros, objet et capacite
// [genre, adresse, nom, image, emplacement de la capacite]. Charge seulement quand on ouvre la recherche.
//   node scripts/build-search.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const read = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', ...p), 'utf8'));
const heroesRaw = read('heroes.json');
const heroes = (Array.isArray(heroesRaw) ? heroesRaw : Object.values(heroesRaw.heroes ?? heroesRaw)).filter((h) => h.playable);
const items = Object.values(read('items.json').items).filter((i) => !i.excluded);
const abilities = read('abilities.json').abilities;

let langs = 0;
for (const lang of fs.readdirSync(path.join(ROOT, 'data', 'i18n'))) {
  const dir = ['i18n', lang];
  const ht = read(...dir, 'heroes.json'), it = read(...dir, 'items.json'), at = read(...dir, 'abilities.json');
  const out = [];
  for (const h of heroes) {
    const slug = h.id.replace(/^hero_/, '');
    if (ht[h.id]?.name) out.push(['h', slug, ht[h.id].name, h.images?.small?.png ?? h.images?.card?.png ?? null]);
    h.abilities.signature.forEach((id, k) => {
      if (id && at[id]?.name) out.push(['a', slug, at[id].name, abilities[id]?.image?.png ?? null, k]);
    });
  }
  for (const i of items) if (it[i.id]?.name) out.push(['i', i.id.replace(/^upgrade_/, ''), it[i.id].name, i.icon?.png ?? null]);
  fs.writeFileSync(path.join(ROOT, 'data', ...dir, 'search.json'), JSON.stringify(out) + '\n');
  langs++;
}
console.log(`recherche : ${langs} langues`);
