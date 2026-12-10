// Statistiques de parties (taux de victoire, de selection, de bannissement, matchups, synergies) : data/stats.json.
// Source : deadlock-api.com (donnees de Valve collectees par la communaute, echantillon de parties classees, 30 derniers jours).
// Appels groupes et peu nombreux (reponses mises en cache 1 h cote API). En cas d'erreur reseau ou de reponse
// anormale, data/stats.json reste intact (code de sortie 0 : la chaine continue avec l'existant).
//   node scripts/build-stats.mjs [--force]
import fs from 'node:fs';
import { get, costSummary, loadHeroes, dataFile, HIGH, MODE, rate, round } from './dl-api.mjs';

const FILE = dataFile('stats.json');
const MIN_PAIR = 300; // parties minimum pour un matchup ou une synergie
const TOP = 5;

const { known } = loadHeroes();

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
    // moyennes par partie : KDA, valeur nette, derniers coups, degats, precision (tirs au but), ameliorations permanentes
    const avg = (h, k, d = 1) => round(h[k] / h.matches, d);
    for (const h of hs) {
      if (!known.has(h.hero_id)) continue;
      const shots = h.total_shots_hit + h.total_shots_missed;
      by[h.hero_id] = {
        matches: h.matches, wins: h.wins,
        kills: avg(h, 'total_kills', 2), deaths: avg(h, 'total_deaths', 2), assists: avg(h, 'total_assists', 2),
        netWorth: avg(h, 'total_net_worth', 0), lastHits: avg(h, 'total_last_hits', 1), denies: avg(h, 'total_denies', 1),
        damage: avg(h, 'total_player_damage', 0), damageTaken: avg(h, 'total_player_damage_taken', 0), bossDamage: avg(h, 'total_boss_damage', 0),
        creepDamage: avg(h, 'total_creep_damage', 0), maxHealth: avg(h, 'total_max_health', 0),
        accuracy: shots ? rate(h.total_shots_hit, shots) : null,
        buffs: h.permanent_buff_matches ? round(h.total_permanent_buffs / h.permanent_buff_matches, 1) : null,
      };
    }
    for (const b of bans) if (by[b.hero_id]) by[b.hero_id].bans = b.bans;
    // 12 joueurs par partie : le total de parties se deduit des parties de chaque heros
    const total = Math.round(Object.values(by).reduce((a, h) => a + h.matches, 0) / 12);
    sets[key] = { total, banTotal, heroes: by };
  }
  if (!sets.all.total || Object.keys(sets.all.heroes).length < known.size * 0.9) throw new Error('reponse incomplete');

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

  // changements de heros : choix avant la partie, heros pris en cours de partie (et leur taux de victoire), heros quittes
  const swaps = {};
  try {
    const sw = await get(`/v1/analytics/hero-swap-stats?${MODE}`);
    for (const r of Array.isArray(sw) ? sw : []) {
      if (!known.has(r.hero_id) || !r.matches) continue;
      swaps[r.hero_id] = { pregame: r.pregame_picks, swappedIn: r.swapped_in, swappedInWins: r.swapped_in_wins, swappedAway: r.swapped_away, matches: r.matches };
    }
  } catch (e) { console.warn(`changements de heros indisponibles (${e.message})`); }

  const out = {
    source: 'deadlock-api.com',
    url: 'https://deadlock-api.com',
    fetchedAt: new Date().toISOString(),
    windowDays: 30,
    mode: 'ranked',
    highFrom: 'Phantom 1',
    sets, counters, synergies, swaps,
  };
  fs.writeFileSync(FILE, JSON.stringify(out) + '\n');
  console.log(`stats : ${costSummary()} ; ${Object.keys(sets.all.heroes).length} heros, ${sets.all.total} parties (toutes), ${sets.high.total} (Phantom 1+)`);
} catch (e) {
  console.warn(`stats indisponibles (${e.message}) : data/stats.json inchange`);
}
