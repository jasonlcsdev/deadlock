// Historique des patchs par heros et par objet : data/history.json, tire des notes de patch de Valve (data/news.json, en anglais).
// Les notes sont faites de lignes « - Nom : changement » ; le nom est rapproche des noms anglais des heros, des capacites
// (rattachees a leur heros) et des objets. Les lignes qui ne correspondent a rien sont comptees et leurs prefixes affiches.
//   node scripts/build-history.mjs [--unmatched]
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const read = (...p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', ...p), 'utf8'));
const heroesRaw = read('heroes.json');
const heroes = (Array.isArray(heroesRaw) ? heroesRaw : Object.values(heroesRaw.heroes ?? heroesRaw)).filter((h) => h.playable);
const items = Object.values(read('items.json').items).filter((i) => !i.excluded);
const ht = read('i18n', 'english', 'heroes.json'), it = read('i18n', 'english', 'items.json'), at = read('i18n', 'english', 'abilities.json');

const key = (s) => s.toLowerCase().replace(/^the\s+/, '').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
// Noms utilises dans les notes qui different du nom actuel dans le jeu.
const ALIASES = { geist: 'ladygeist', nurse: 'nurseharrow', vindcita: 'vindicta' };

const names = new Map(); // cle du nom -> [genre, identifiant, nom de la capacite]
for (const i of items) if (it[i.id]?.name) names.set(key(it[i.id].name), ['items', i.id]);
for (const h of heroes) {
  for (const id of h.abilities.signature) if (id && at[id]?.name) names.set(key(at[id].name), ['heroes', h.id, at[id].name]);
  if (ht[h.id]?.name) names.set(key(ht[h.id].name), ['heroes', h.id]);
}

/** BBCode d'une annonce -> lignes de texte. */
const lines = (body) => body
  .replace(/\[\/(p|h\d|\*|list)\]|\[br\]|\[\*\]/gi, '\n')
  .replace(/(?<!\\)\[\/?[a-z*][^\]]*\]/gi, '')
  .replace(/\\([[\]])/g, '$1')
  .split('\n').map((l) => l.trim()).filter(Boolean);

const out = { heroes: {}, items: {}, patches: [] };
const unmatched = new Map();
let matched = 0, total = 0;
for (const n of read('news.json').items) {
  const found = { heroes: new Map(), items: new Map() };
  for (const line of lines(n.body)) {
    const m = /^(?:[-•–]\s*)?([^:]{2,40}):\s*(\S.*)$/.exec(line);
    if (!m || !/^[-•–]/.test(line)) continue;
    total++;
    const k = key(m[1]);
    const hit = names.get(ALIASES[k] ?? k);
    if (!hit) { unmatched.set(m[1], (unmatched.get(m[1]) ?? 0) + 1); continue; }
    matched++;
    const [kind, id, ability] = hit;
    if (!found[kind].has(id)) found[kind].set(id, []);
    found[kind].get(id).push(ability ? `${ability}: ${m[2]}` : m[2]);
  }
  if (!found.heroes.size && !found.items.size) continue;
  out.patches.push({ gid: n.gid, date: n.date, title: n.title, heroes: [...found.heroes.keys()], items: [...found.items.keys()] });
  for (const kind of ['heroes', 'items']) for (const [id, l] of found[kind]) (out[kind][id] ??= []).push([n.gid, l]);
}
fs.writeFileSync(path.join(ROOT, 'data', 'history.json'), JSON.stringify(out) + '\n');
// Accueil : seulement le dernier patch et les dernieres annonces (l'historique et les annonces entieres sont lourds).
const news = read('news.json').items.slice(0, 4).map(({ gid, date, title }) => ({ gid, date, title }));
fs.writeFileSync(path.join(ROOT, 'data', 'home.json'), JSON.stringify({ patch: out.patches[0] ?? null, news }) + '\n');
console.log(`historique : ${out.patches.length} patchs, ${matched}/${total} lignes rattachees, ${Object.keys(out.heroes).length} heros, ${Object.keys(out.items).length} objets`);
if (process.argv.includes('--unmatched')) console.log([...unmatched].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => `${k} (${v})`).join(', '));
