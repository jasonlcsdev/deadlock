// Statistiques de parties (taux de victoire, de selection, de bannissement, matchups, synergies) : data/stats.json.
// Source : deadlock-api.com (donnees de Valve collectees par la communaute, echantillon de parties classees, 30 derniers jours).
// Appels groupes et peu nombreux (reponses mises en cache 1 h cote API). En cas d'erreur reseau ou de reponse
// anormale, data/stats.json reste intact (code de sortie 0 : la chaine continue avec l'existant).
//   node scripts/build-stats.mjs [--force]
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const FILE = path.join(ROOT, 'data', 'stats.json');
const API = 'https://api.deadlock-api.com';
const HIGH = 91; // rang Phantom 1 et au-dela (tier 9, sous-rang 1)
const MODE = 'match_mode=ranked';
const MIN_PAIR = 300; // parties minimum pour un matchup ou une synergie
const TOP = 5;

const get = async (p) => {
  for (let i = 0; i < 3; i++) {
    const res = await fetch(API + p, { signal: AbortSignal.timeout(120000), headers: { 'user-agent': 'deadlock-companion-build' } });
    if (res.ok) return res.json();
    if (res.status === 429 || res.status === 503) { await new Promise((r) => setTimeout(r, (+res.headers.get('retry-after') || 2) * 1000 + 500)); continue; }
    throw new Error(`${p} : HTTP ${res.status}`);
  }
  throw new Error(`${p} : trop de tentatives`);
};

const heroes = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'heroes.json'), 'utf8'));
const list = Array.isArray(heroes) ? heroes : Object.values(heroes.heroes ?? heroes);
const known = new Set(list.filter((h) => h.playable).map((h) => h.heroId));

const old = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : null;
if (old && !process.argv.includes('--force') && Date.now() - Date.parse(old.fetchedAt) < 20 * 3600 * 1000) {
  console.log('stats : deja a jour (moins de 20 h)');
  process.exit(0);
}

try {
  const sets = {};
  for (const [key, q] of [['all', `?${MODE}`], ['high', `?${MODE}&min_average_badge=${HIGH}`]]) {
    const hs = await get(`/v1/analytics/hero-stats${q}`);
    const bans = await get(`/v1/analytics/hero-ban-stats${q}`);
    const banTotal = Math.max(0, ...bans.map((b) => b.matches)); // parties dont les bannissements sont connus
    const by = {};
    for (const h of hs) if (known.has(h.hero_id)) by[h.hero_id] = { matches: h.matches, wins: h.wins };
    for (const b of bans) if (by[b.hero_id]) by[b.hero_id].bans = b.bans;
    // 12 joueurs par partie : le total de parties se deduit des parties de chaque heros
    const total = Math.round(Object.values(by).reduce((a, h) => a + h.matches, 0) / 12);
    sets[key] = { total, banTotal, heroes: by };
  }
  if (!sets.all.total || Object.keys(sets.all.heroes).length < known.size * 0.9) throw new Error('reponse incomplete');

  const rate = (w, n) => Math.round((w / n) * 10000) / 10000;
  const counters = {}, synergies = {};
  const cs = await get(`/v1/analytics/hero-counter-stats?${MODE}&min_matches=${MIN_PAIR}`);
  for (const r of cs) {
    if (!known.has(r.hero_id) || !known.has(r.enemy_hero_id) || r.matches_played < MIN_PAIR) continue;
    (counters[r.hero_id] ??= []).push([r.enemy_hero_id, rate(r.wins, r.matches_played), r.matches_played]);
  }
  for (const id of Object.keys(counters)) {
    const a = counters[id].sort((x, y) => y[1] - x[1]);
    counters[id] = { strong: a.slice(0, TOP), weak: a.slice(-TOP).reverse() };
  }
  const ss = await get(`/v1/analytics/hero-synergy-stats?${MODE}&min_matches=${MIN_PAIR}`);
  for (const r of ss) {
    if (!known.has(r.hero_id1) || !known.has(r.hero_id2) || r.matches_played < MIN_PAIR) continue;
    (synergies[r.hero_id1] ??= []).push([r.hero_id2, rate(r.wins, r.matches_played), r.matches_played]);
    (synergies[r.hero_id2] ??= []).push([r.hero_id1, rate(r.wins, r.matches_played), r.matches_played]);
  }
  for (const id of Object.keys(synergies)) synergies[id] = synergies[id].sort((x, y) => y[1] - x[1]).slice(0, TOP);

  const out = {
    source: 'deadlock-api.com',
    url: 'https://deadlock-api.com',
    fetchedAt: new Date().toISOString(),
    windowDays: 30,
    mode: 'ranked',
    highFrom: 'Phantom 1',
    sets, counters, synergies,
  };
  fs.writeFileSync(FILE, JSON.stringify(out) + '\n');
  console.log(`stats : ${Object.keys(sets.all.heroes).length} heros, ${sets.all.total} parties (toutes), ${sets.high.total} (Phantom 1+)`);
} catch (e) {
  console.warn(`stats indisponibles (${e.message}) : data/stats.json inchange`);
}
