import { useEffect, useState } from 'react';

// Formes utiles de data/*.json (voir scripts/build-heroes.mjs et scripts/build-abilities.mjs).
export interface ImageRef { source?: string; png?: string }

export interface Hero {
  id: string;
  heroId: number;
  playable: boolean;
  status: string;
  heroType: string;
  complexity: number;
  startingStats: Record<string, number>;
  levelUpBonuses: Record<string, number>;
  levels: { level: number; requiredSouls: number; standardUpgrade: boolean; abilityUnlocks: number; abilityPoints: number }[];
  maxLevel: number;
  standardUpgradeCount: number;
  abilities: { weapon: string; melee: string; signature: string[] };
  weapon: {
    bulletDamage: number;
    bulletsPerShot: number;
    shotsPerSecond: number;
    dps: number;
    clipSize: number;
    reloadDuration: number;
    bulletSpeed?: { metersPerSecond: number } | null;
    range?: { meters: number } | null;
    critBonus?: { start: number; end: number } | null;
    flags?: { canCrit?: boolean };
    falloff: { startRange: { meters: number }; endRange: { meters: number } } | null;
  } | null;
  images: Record<string, ImageRef>;
}

export interface HeroText {
  name?: string;
  role?: string;
  playstyle?: string;
  lore?: string;
  heroType?: string;
  weaponName?: string;
  tags?: string[];
}

export interface AbilityProp { value?: number | string; css?: string; scale?: { fn?: string; stat?: string; factor?: number } | null }

export interface Ability {
  id: string;
  activation: string;
  cooldown?: number;
  charges?: number;
  image?: ImageRef;
  sections?: { locKey?: string; blocks?: { headerKey?: string; properties?: Record<string, string> }[]; basic?: string[] }[];
  properties: Record<string, AbilityProp>;
  upgrades?: { tier: number; changes: { property: string; bonus: number; type?: string; scaleStat?: string }[] }[];
}

export interface PropLabel { label?: string; prefix?: string; postfix?: string }

export interface AbilityText {
  name?: string;
  desc?: string;
  headers?: Record<string, string>;
  labels?: Record<string, PropLabel>;
  upgrades?: (string | null)[];
}

export type Ui = Record<string, string>;

/** Chemin web d'une image : .png des donnees -> .webp des medias, .svg tel quel. */
export function mediaUrl(img: ImageRef | undefined): string | undefined {
  const p = img?.png;
  if (!p) return undefined;
  return '/media/images/' + p.replace(/\.png$/i, '.webp');
}

const cache = new Map<string, Promise<unknown>>();
/** Fichiers deja charges, lisibles sans attendre : la page s'affiche des le premier rendu (et cote serveur). */
const ready = new Map<string, unknown>();

/** Fournit un fichier deja lu (pre-rendu des pages, ou prechargement avant le premier rendu). */
export function seedJson(url: string, data: unknown) {
  ready.set(url, data);
  cache.set(url, Promise.resolve(data));
}

/** Fichier deja charge, ou undefined. */
export function cachedJson<T>(url: string): T | undefined {
  return ready.get(url) as T | undefined;
}

export function loadJson<T>(url: string): Promise<T> {
  let p = cache.get(url);
  if (!p) {
    // apres une mise en ligne, un ancien ui.json encore en cache afficherait les cles brutes du jeu
    p = fetch(url.startsWith('/data/') ? `${url}?v=${import.meta.env.VITE_BUILD}` : url).then((r) => {
      if (!r.ok) throw new Error(`${url} : ${r.status}`);
      return r.json();
    }).then((data) => {
      ready.set(url, data);
      return data;
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p as Promise<T>;
}

export type Loaded<T> = { state: 'loading' } | { state: 'error'; error: string } | { state: 'ok'; data: T };

function fromCache<T extends unknown[]>(urls: string[]): Loaded<T> | null {
  if (!urls.every((u) => ready.has(u))) return null;
  return { state: 'ok', data: urls.map((u) => ready.get(u)) as T };
}

/** Charge plusieurs fichiers JSON ; renvoie l'etat de l'ensemble (immediatement si tout est deja charge). */
export function useJsonAll<T extends unknown[]>(urls: string[]): Loaded<T> {
  const key = urls.join('|');
  const [res, setRes] = useState<{ key: string; value: Loaded<T> }>(() => ({ key, value: fromCache<T>(urls) ?? { state: 'loading' } }));
  const cached = fromCache<T>(urls);
  useEffect(() => {
    if (fromCache(urls)) return;
    let live = true;
    Promise.all(urls.map((u) => loadJson(u)))
      .then((data) => live && setRes({ key, value: { state: 'ok', data: data as T } }))
      .catch((e) => live && setRes({ key, value: { state: 'error', error: String(e) } }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (cached) return cached;
  return res.key === key ? res.value : { state: 'loading' };
}
export const URLS = {
  heroes: '/data/heroes.json',
  abilities: '/data/abilities.json',
  models: '/media/models/manifest.json',
  heroText: (game: string) => `/data/i18n/${game}/heroes.json`,
  abilityText: (game: string) => `/data/i18n/${game}/abilities.json`,
  ui: (game: string) => `/data/i18n/${game}/ui.json`,
  items: '/data/items.json',
  itemText: (game: string) => `/data/i18n/${game}/items.json`,
  meta: '/data/meta.json',
  news: '/data/news.json',
  stats: '/data/stats.json',
  statsItems: '/data/stats-items.json',
  statsHeroes: '/data/stats-heroes.json',
  statsGame: '/data/stats-game.json',
  statsTrends: '/data/stats-trends.json',
  statsCounters: '/data/stats-counters.json',
  history: '/data/history.json',
  home: '/data/home.json',
  map: '/data/map.json',
  search: (game: string) => `/data/i18n/${game}/search.json`,
};

export interface NewsItem { gid: string; date: string; title: string; body: string }
export interface NewsFile { items: NewsItem[] }

/** Statistiques de parties (deadlock-api.com), cles = identifiant numerique du heros. */
export interface HeroMatchStats {
  matches: number; wins: number; bans?: number;
  /** Moyennes par partie */
  kills?: number; deaths?: number; assists?: number; netWorth?: number; lastHits?: number; denies?: number;
  damage?: number; damageTaken?: number; bossDamage?: number; creepDamage?: number; maxHealth?: number;
  accuracy?: number | null; buffs?: number | null;
}
export interface StatsSet { total: number; banTotal: number; heroes: Record<string, HeroMatchStats> }
/** [heros, taux de victoire (0-1), parties] */
export type PairStat = [number, number, number];
export interface StatsFile {
  source: string;
  url: string;
  fetchedAt: string;
  windowDays: number;
  sets: { all: StatsSet; high: StatsSet };
  counters: Record<string, { strong: PairStat[]; weak: PairStat[] }>;
  synergies: Record<string, PairStat[]>;
  /** Changements de heros, par heros */
  swaps?: Record<string, { pregame: number; swappedIn: number; swappedInWins: number; swappedAway: number; matches: number }>;
}

export type Grade = 'clearly_better' | 'better' | 'unclear' | 'worse' | 'clearly_worse';
interface Fetched { source: string; url: string; fetchedAt: string; windowDays: number }
/** Objet : achats, victoires, joueurs, moment d'achat moyen (s), reventes, impact (points de victoire gagnes) et son intervalle. */
export interface ItemStat { matches: number; wins: number; players: number; buy: number; sold: number; wpa?: number; lo?: number; hi?: number; grade?: Grade }
export interface ItemsStatsFile extends Fetched {
  /** Parties de joueur analysees (12 par partie) */
  playerGames: { all: number; high: number };
  sets: { all: Record<string, ItemStat>; high: Record<string, ItemStat> };
}
/** [objet, achats, victoires, moment d'achat moyen (s), impact, note] */
export type HeroItemStat = [string, number, number, number, number | null, Grade | null];
export interface HeroDetail {
  items?: HeroItemStat[];
  /** [rang 1-11, parties, victoires] */
  ranks?: [number, number, number][];
  order?: { abilities: string[]; times: number[]; matches: number; wins: number };
  /** [capacite montee en premier (null : aucune), parties, victoires] */
  first?: [string | null, number, number][];
  /** [part de la partie en %, valeur nette, kills, morts, assistances, degats] */
  curve?: number[][];
}
export interface HeroesStatsFile extends Fetched { heroes: Record<string, HeroDetail> }
export interface GameStatsFile extends Fetched {
  game: Record<string, number>;
  ranks: { tier: number; name: string; players: number }[];
}

export const playableHeroes = (all: Hero[]) => all.filter((h) => h.playable);

/** Identifiant d'URL : hero_inferno -> inferno. */
export const heroSlug = (h: Hero) => h.id.replace(/^hero_/, '');

/** Identifiant d'URL d'un objet : upgrade_magic_burst -> magic_burst. */
export const itemSlug = (id: string) => id.replace(/^upgrade_/, '');
export const itemIdFromSlug = (slug: string) => (slug.startsWith('upgrade_') ? slug : `upgrade_${slug}`);

export interface TrendsFile extends Fetched { weeks: number[]; games: number[]; heroes: Record<string, [number, number][]> }
/** [objet, achats contre ce heros, taux de victoire, ecart par rapport a d'habitude] */
export interface CountersFile extends Fetched { heroes: Record<string, [string, number, number, number][]> }
export interface HistoryFile {
  heroes: Record<string, [string, string[]][]>;
  items: Record<string, [string, string[]][]>;
  patches: { gid: string; date: string; title: string; heroes: string[]; items: string[] }[];
}
export interface HomeFile { patch: HistoryFile['patches'][number] | null; news: { gid: string; date: string; title: string }[] }
/** [x, y, z] */
export type MapPoint = [number, number, number?];
export interface MapFile extends Fetched {
  health: Record<'tier1' | 'tier2' | 'titan' | 'barracks' | 'midBoss' | 'midBossPerMinute', number | null>;
  /** [genre, equipe, x, y, z] (x, y : part de la minimap ; z : hauteur en unites du jeu) */
  objectives: [string, number, number, number, number?][];
  camps: [string, number, number, number?][];
  points: Record<string, MapPoint[]>;
  zips: { color: string; points: MapPoint[] }[];
}

/** Fichier de statistiques facultatif : la page s'affiche sans lui s'il manque ou si le chargement echoue. */
export function useOptionalJson<T>(url: string): T | null {
  const [v, setV] = useState<T | null>(() => cachedJson<T>(url) ?? null);
  useEffect(() => {
    if (v) return;
    let live = true;
    loadJson<T>(url).then((d) => live && setV(d)).catch(() => undefined);
    return () => { live = false; };
  }, [v, url]);
  return v;
}
export const useStats = () => useOptionalJson<StatsFile>(URLS.stats);
export const useItemsStats = () => useOptionalJson<ItemsStatsFile>(URLS.statsItems);
export const useHeroesStats = () => useOptionalJson<HeroesStatsFile>(URLS.statsHeroes);
export const useGameStats = () => useOptionalJson<GameStatsFile>(URLS.statsGame);

/** 1234 s -> "20:34" */
export const minSec = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`.replace(/^(\d+):60$/, (_m, a) => `${+a + 1}:00`);

export const pct = (x: number) => Math.round(x * 1000) / 10;
