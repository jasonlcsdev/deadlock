// Acces commun a deadlock-api.com pour les scripts de statistiques (build-stats.mjs, build-stats-more.mjs).
// - nouvelle tentative sur 429/503 ;
// - le budget de l'API (« ratelimit-remaining », partage entre les routes d'analyse) est surveille : sous le seuil, on attend la
//   remise a zero de la fenetre plutot que de se faire refuser ;
// - le cout cumule de la lecture (en-tete X-CH-Read-Compressed-Bytes) est tenu pour que le journal dise ce que coute une passe.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
export const API = 'https://api.deadlock-api.com';
export const HIGH = 91; // rang Phantom 1 et au-dela (tier 9, sous-rang 1)
export const MODE = 'match_mode=ranked';

const cost = { calls: 0, bytes: 0 };
let remaining = Infinity;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function get(p) {
  for (let i = 0; i < 4; i++) {
    if (remaining < 3000) { await sleep(61000); remaining = Infinity; } // fenetre de 60 s
    const res = await fetch(API + p, { signal: AbortSignal.timeout(180000), headers: { 'user-agent': 'deadlock-companion-build' } });
    const left = Number(res.headers.get('ratelimit-remaining'));
    if (Number.isFinite(left)) remaining = left;
    cost.calls++;
    cost.bytes += Number(res.headers.get('x-ch-read-compressed-bytes')) || 0;
    if (res.ok) return res.json();
    if (res.status === 429 || res.status === 503) { await sleep((+res.headers.get('retry-after') || 5) * 1000 + 500); remaining = Infinity; continue; }
    throw new Error(`${p} : HTTP ${res.status}`);
  }
  throw new Error(`${p} : trop de tentatives`);
}

export const costSummary = () => `${cost.calls} appels, ${(cost.bytes / 1e6).toFixed(0)} Mo lus cote API`;

export const readJson = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);
export const dataFile = (name) => path.join(ROOT, 'data', name);
export const rate = (w, n) => Math.round((w / n) * 10000) / 10000;
export const round = (x, d = 1) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);

/** Heros jouables de heroes.json : { known: Set des heroId, list }. */
export function loadHeroes() {
  const heroes = readJson(dataFile('heroes.json'));
  const list = (Array.isArray(heroes) ? heroes : Object.values(heroes.heroes ?? heroes)).filter((h) => h.playable);
  return { list, known: new Set(list.map((h) => h.heroId)) };
}

/** Correspondance identifiant numerique de l'API -> nom de classe, pour nos objets (upgrade_*) et nos capacites (ability_*). */
export async function loadClassNames() {
  const ai = await get('/v1/assets/items');
  const items = new Set(Object.keys(readJson(dataFile('items.json')).items));
  const abilities = new Set(Object.keys(readJson(dataFile('abilities.json')).abilities));
  const item = new Map(), ability = new Map();
  for (const x of ai) {
    if (items.has(x.class_name)) item.set(x.id, x.class_name);
    else if (abilities.has(x.class_name)) ability.set(x.id, x.class_name);
  }
  return { item, ability };
}

/** Ecrit un fichier de donnees seulement si `build` reussit ; sinon l'ancien reste (et la chaine continue). */
// `ignoreForce` : section couteuse qui garde son rythme meme quand la chaine passe --force.
export async function section(name, file, maxAgeH, build, { ignoreForce = false } = {}) {
  const old = readJson(file);
  if (old && (ignoreForce || !process.argv.includes('--force')) && Date.now() - Date.parse(old.fetchedAt) < maxAgeH * 3600 * 1000) {
    console.log(`${name} : deja a jour`);
    return;
  }
  try {
    const out = await build();
    fs.writeFileSync(file, JSON.stringify({ source: 'deadlock-api.com', url: 'https://deadlock-api.com', fetchedAt: new Date().toISOString(), windowDays: 30, mode: 'ranked', ...out }) + '\n');
    console.log(`${name} : ecrit (${(fs.statSync(file).size / 1024).toFixed(0)} Ko)`);
  } catch (e) {
    console.warn(`${name} indisponible (${e.message}) : ${path.basename(file)} inchange`);
  }
}
