// Statistiques de parties, suite : objets, details par heros, chiffres de la partie (deadlock-api.com, parties classees, 30 jours).
//   data/stats-items.json   : par objet, achats, victoires, moment d'achat moyen, revente, impact (WPA) ; toutes les parties et Phantom 1+
//   data/stats-heroes.json  : par heros, objets les plus achetes (avec impact), ordre d'amelioration des capacites, capacite montee
//                             en premier, courbe de partie (valeur nette, morts...), victoires par rang
//   data/stats-game.json    : moyennes de la partie, sources d'ames, repartition des rangs
// Chaque fichier est une section independante : si un appel echoue, l'ancien fichier reste (code de sortie 0).
// Les routes d'analyse partagent un budget cote API : le script l'etale (dl-api.mjs) et journalise le cout.
//   node scripts/build-stats-more.mjs [--force]
import { get, costSummary, loadHeroes, loadClassNames, section, dataFile, HIGH, MODE, rate, round } from './dl-api.mjs';

const { list: heroList, known } = loadHeroes();
const must = (cond, what) => { if (!cond) throw new Error(`reponse anormale : ${what}`); };
let names; // identifiants -> noms de classe, charge a la demande
const classNames = async () => (names ??= await loadClassNames());

const SETS = [['all', ''], ['high', `&min_average_badge=${HIGH}`]];
const GRADES = new Set(['clearly_better', 'better', 'unclear', 'worse', 'clearly_worse']);
const MIN_ITEM = 200; // achats minimum pour figurer
const TOP_ITEMS = 14; // objets gardes par heros

// ---- objets -------------------------------------------------------------------------------------------------------
await section('objets', dataFile('stats-items.json'), 20, async () => {
  const { item } = await classNames();
  const sets = {};
  let games = {};
  for (const [key, q] of SETS) {
    const [stats, wpa, gs] = await Promise.all([
      get(`/v1/analytics/item-stats?${MODE}&min_matches=${MIN_ITEM}${q}`),
      get(`/v1/analytics/item-wpa-stats?${MODE}${q}`),
      get(`/v1/analytics/game-stats?${MODE}${q}`),
    ]);
    must(Array.isArray(stats) && stats.length > 50, 'item-stats');
    must(Array.isArray(wpa) && wpa.length > 50, 'item-wpa-stats');
    games[key] = (gs[0]?.total_matches ?? 0) * 12; // parties de joueur : 12 par partie
    must(games[key] > 1000, 'game-stats');
    const by = {};
    for (const r of stats) {
      const cls = item.get(r.item_id);
      if (!cls) continue;
      by[cls] = { matches: r.matches, wins: r.wins, players: r.players, buy: Math.round(r.avg_buy_time_s), sold: r.sold };
    }
    for (const r of wpa) {
      const cls = item.get(r.item_id);
      if (!cls || !by[cls] || !GRADES.has(r.grade)) continue;
      Object.assign(by[cls], { wpa: round(r.wpa, 2), lo: round(r.wpa_low, 2), hi: round(r.wpa_high, 2), grade: r.grade });
    }
    must(Object.keys(by).length > 100, 'objets reconnus');
    sets[key] = by;
  }
  return { playerGames: games, sets };
});

// ---- heros --------------------------------------------------------------------------------------------------------
await section('heros', dataFile('stats-heroes.json'), 20, async () => {
  const { item, ability } = await classNames();
  const out = {};
  const slot = (id) => (out[id] ??= {});

  // objets de chaque heros, en un seul appel chacun (regroupement par heros cote API)
  const [istats, iwpa] = await Promise.all([
    get(`/v1/analytics/item-stats?${MODE}&bucket=hero&min_matches=${MIN_ITEM}`),
    get(`/v1/analytics/item-wpa-stats?${MODE}&bucket=hero&min_purchases=${MIN_ITEM}`),
  ]);
  must(Array.isArray(istats) && istats.length > 1000, 'item-stats par heros');
  const wpaBy = new Map();
  for (const r of Array.isArray(iwpa) ? iwpa : []) if (GRADES.has(r.grade)) wpaBy.set(`${r.bucket}:${r.item_id}`, r);
  const perHero = {};
  for (const r of istats) {
    const cls = item.get(r.item_id);
    if (!cls || !known.has(r.bucket)) continue;
    const w = wpaBy.get(`${r.bucket}:${r.item_id}`);
    (perHero[r.bucket] ??= []).push([cls, r.matches, r.wins, Math.round(r.avg_buy_time_s), w ? round(w.wpa, 2) : null, w ? w.grade : null]);
  }
  for (const [id, rows] of Object.entries(perHero)) slot(id).items = rows.sort((a, b) => b[1] - a[1]).slice(0, TOP_ITEMS);

  // victoires par rang (une tranche par rang, sous-rangs regroupes)
  const hs = await get(`/v1/analytics/hero-stats?${MODE}&bucket=avg_badge`);
  must(Array.isArray(hs) && hs.length > 500, 'hero-stats par rang');
  const tiers = {};
  for (const r of hs) {
    const tier = Math.floor(r.bucket / 10);
    if (!known.has(r.hero_id) || tier < 1 || tier > 11) continue;
    const t = ((tiers[r.hero_id] ??= {})[tier] ??= [0, 0]);
    t[0] += r.matches; t[1] += r.wins;
  }
  for (const [id, t] of Object.entries(tiers)) slot(id).ranks = Object.entries(t).map(([tier, [m, w]]) => [+tier, m, w]).sort((a, b) => a[0] - b[0]);

  // capacites et courbe : un appel par heros chacun
  for (const h of heroList) {
    const id = h.heroId;
    try {
      const orders = await get(`/v1/analytics/ability-order-stats?${MODE}&hero_id=${id}&min_matches=300`);
      const best = (Array.isArray(orders) ? orders : []).filter((o) => o.abilities?.every((a) => ability.has(a))).sort((a, b) => b.matches - a.matches)[0];
      if (best) slot(id).order = { abilities: best.abilities.map((a) => ability.get(a)), times: best.avg_upgrade_times_s.map((t) => Math.round(t)), matches: best.matches, wins: best.wins };
      const first = await get(`/v1/analytics/ability-max-first-stats?${MODE}&hero_id=${id}`);
      if (Array.isArray(first)) slot(id).first = first.map((r) => [r.ability_id == null ? null : ability.get(r.ability_id), r.matches, r.wins]).filter((r) => r[0] !== undefined);
      const curve = await get(`/v1/analytics/player-performance-curve?${MODE}&hero_id=${id}`);
      if (Array.isArray(curve) && curve.length) {
        // game_time : part de la partie, de 0 a 100 %
        slot(id).curve = curve.map((c) => [c.game_time, Math.round(c.net_worth_avg), round(c.kills_avg, 2), round(c.deaths_avg, 2), round(c.assists_avg, 2), Math.round(c.player_damage_avg)]);
      }
    } catch (e) {
      console.warn(`heros : ${h.id ?? id} ignore (${e.message})`);
    }
  }
  must(Object.keys(out).length >= known.size * 0.9, 'heros couverts');
  return { heroes: out };
});

// ---- chiffres de la partie ----------------------------------------------------------------------------------------
await section('partie', dataFile('stats-game.json'), 20, async () => {
  const [gs, badges, ranks] = await Promise.all([
    get(`/v1/analytics/game-stats?${MODE}`),
    get(`/v1/analytics/badge-distribution?${MODE}`),
    get('/v1/assets/ranks'),
  ]);
  const g = gs?.[0];
  must(g && g.total_matches > 1000, 'game-stats');
  const keep = [
    'total_matches', 'avg_duration_s', 'avg_kills', 'avg_assists', 'avg_net_worth', 'avg_last_hits', 'avg_denies', 'avg_player_damage',
    'avg_boss_damage', 'avg_player_healing', 'avg_accuracy', 'avg_crit_rate', 'avg_ending_level', 'avg_creep_kills', 'avg_neutral_kills',
    'avg_first_mid_boss_time_s', 'avg_first_objective_destroyed_time_s', 'mid_boss_kill_rate', 'abandon_rate', 'avg_permanent_buffs',
    'avg_first_permanent_buff_time_s', 'avg_gold_player', 'avg_gold_lane_creep', 'avg_gold_neutral_creep', 'avg_gold_boss', 'avg_gold_treasure',
    'avg_gold_assists', 'avg_gold_team_bonus', 'avg_gold_breakable', 'avg_gold_denied', 'avg_gold_death_loss',
  ];
  const game = Object.fromEntries(keep.filter((k) => g[k] != null).map((k) => [k, round(g[k], Math.abs(g[k]) < 5 ? 4 : 1)]));
  // repartition des rangs : un joueur par rang (badge = rang * 10 + sous-rang 1..6)
  must(Array.isArray(badges) && badges.length > 10, 'badge-distribution');
  const byTier = {};
  for (const b of badges) {
    const tier = Math.floor(b.badge_level / 10);
    if (tier >= 1 && tier <= 11) byTier[tier] = (byTier[tier] ?? 0) + b.unique_players;
  }
  const names = Object.fromEntries((Array.isArray(ranks) ? ranks : []).map((r) => [r.tier, r.name]));
  return { game, ranks: Object.entries(byTier).map(([tier, players]) => ({ tier: +tier, name: names[tier] ?? `Rank ${tier}`, players })).sort((a, b) => a.tier - b.tier) };
});

// ---- tendances ----------------------------------------------------------------------------------------------------
// Parties et victoires de chaque heros, semaine par semaine, sur 4 mois (semaines completes seulement).
await section('tendances', dataFile('stats-trends.json'), 20, async () => {
  const WEEK = 7 * 86400, now = Math.floor(Date.now() / 1000);
  const from = now - 120 * 86400;
  const rows = await get(`/v1/analytics/hero-stats?${MODE}&bucket=start_time_week&min_unix_timestamp=${from}`);
  must(Array.isArray(rows) && rows.length > 200, 'hero-stats par semaine');
  const weeks = [...new Set(rows.map((r) => r.bucket))].filter((w) => w >= from && w + WEEK <= now).sort((a, b) => a - b);
  must(weeks.length > 4, 'semaines completes');
  const at = new Map(weeks.map((w, i) => [w, i]));
  const heroes = {}, picks = weeks.map(() => 0);
  for (const r of rows) {
    const i = at.get(r.bucket);
    if (i == null || !known.has(r.hero_id)) continue;
    (heroes[r.hero_id] ??= weeks.map(() => [0, 0]))[i] = [r.matches, r.wins];
    picks[i] += r.matches;
  }
  return { windowDays: 120, weeks, games: picks.map((p) => Math.round(p / 12)), heroes };
});

// ---- contre-objets ------------------------------------------------------------------------------------------------
// Objets qui marchent mieux que d'habitude contre un heros. Taux de victoire brut corrige deux fois : de la valeur propre
// de l'objet, et de la force du heros adverse (sinon les objets achetes tard et les heros faibles fausseraient tout).
// Appel couteux (plusieurs Go lus) : une fois par semaine.
const MIN_VERSUS = 2000, TOP_COUNTERS = 10;
await section('contre-objets', dataFile('stats-counters.json'), 160, async () => {
  const { item } = await classNames();
  const base = await get(`/v1/analytics/item-stats?${MODE}&min_matches=${MIN_ITEM}`);
  const rows = await get(`/v1/analytics/item-stats?${MODE}&bucket=enemy_hero&min_matches=${MIN_VERSUS}`);
  must(Array.isArray(base) && base.length > 50, 'item-stats');
  must(Array.isArray(rows) && rows.length > 1000, 'item-stats par heros adverse');
  const own = new Map(base.map((r) => [r.item_id, r.wins / r.matches]));
  const mean = (l) => l.reduce((a, r) => a + r.wins, 0) / l.reduce((a, r) => a + r.matches, 0);
  const overall = mean(base);
  const by = {};
  for (const r of rows) if (known.has(r.bucket) && item.has(r.item_id) && own.has(r.item_id)) (by[r.bucket] ??= []).push(r);
  const heroes = {};
  for (const [id, l] of Object.entries(by)) {
    const vs = mean(l);
    heroes[id] = l.map((r) => [item.get(r.item_id), r.matches, rate(r.wins, r.matches), round((r.wins / r.matches - vs) - (own.get(r.item_id) - overall), 4)])
      .filter((r) => r[3] > 0).sort((a, b) => b[3] - a[3]).slice(0, TOP_COUNTERS);
  }
  must(Object.keys(heroes).length >= known.size * 0.9, 'heros couverts');
  return { heroes };
}, { ignoreForce: true });

console.log(`statistiques supplementaires : ${costSummary()}`);
