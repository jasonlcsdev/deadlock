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
    p = fetch(url).then((r) => {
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
};

export interface NewsItem { gid: string; date: string; title: string; body: string }
export interface NewsFile { items: NewsItem[] }

/** Statistiques de parties (deadlock-api.com), cles = identifiant numerique du heros. */
export interface HeroMatchStats { matches: number; wins: number; bans?: number }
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
}

export const playableHeroes = (all: Hero[]) => all.filter((h) => h.playable);

/** Identifiant d'URL : hero_inferno -> inferno. */
export const heroSlug = (h: Hero) => h.id.replace(/^hero_/, '');

/** Identifiant d'URL d'un objet : upgrade_magic_burst -> magic_burst. */
export const itemSlug = (id: string) => id.replace(/^upgrade_/, '');
export const itemIdFromSlug = (slug: string) => (slug.startsWith('upgrade_') ? slug : `upgrade_${slug}`);

/** Statistiques de parties, facultatives : la page s'affiche sans elles si le fichier manque. */
export function useStats(): StatsFile | null {
  const [v, setV] = useState<StatsFile | null>(() => cachedJson<StatsFile>(URLS.stats) ?? null);
  useEffect(() => {
    if (v) return;
    let live = true;
    loadJson<StatsFile>(URLS.stats).then((d) => live && setV(d)).catch(() => undefined);
    return () => { live = false; };
  }, [v]);
  return v;
}

export const pct = (x: number) => Math.round(x * 1000) / 10;
