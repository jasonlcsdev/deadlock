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
  abilities: { weapon: string; melee: string; signature: string[] };
  weapon: {
    bulletDamage: number;
    bulletsPerShot: number;
    shotsPerSecond: number;
    dps: number;
    clipSize: number;
    reloadDuration: number;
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

export interface AbilityProp { value?: number | string; css?: string; scale?: unknown }

export interface Ability {
  id: string;
  activation: string;
  cooldown?: number;
  charges?: number;
  image?: ImageRef;
  sections?: { locKey?: string; blocks?: { headerKey?: string; properties?: Record<string, string> }[]; basic?: string[] }[];
  properties: Record<string, AbilityProp>;
  upgrades?: { tier: number; changes: { property: string; bonus: number }[] }[];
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

export function loadJson<T>(url: string): Promise<T> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url} : ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return p as Promise<T>;
}

export type Loaded<T> = { state: 'loading' } | { state: 'error'; error: string } | { state: 'ok'; data: T };

/** Charge plusieurs fichiers JSON ; renvoie l'etat de l'ensemble. */
export function useJsonAll<T extends unknown[]>(urls: string[]): Loaded<T> {
  const key = urls.join('|');
  const [res, setRes] = useState<Loaded<T>>({ state: 'loading' });
  useEffect(() => {
    let live = true;
    setRes({ state: 'loading' });
    Promise.all(urls.map((u) => loadJson(u)))
      .then((data) => live && setRes({ state: 'ok', data: data as T }))
      .catch((e) => live && setRes({ state: 'error', error: String(e) }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return res;
}

export const URLS = {
  heroes: '/data/heroes.json',
  abilities: '/data/abilities.json',
  models: '/media/models/manifest.json',
  heroText: (game: string) => `/data/i18n/${game}/heroes.json`,
  abilityText: (game: string) => `/data/i18n/${game}/abilities.json`,
  ui: (game: string) => `/data/i18n/${game}/ui.json`,
};

export const playableHeroes = (all: Hero[]) => all.filter((h) => h.playable);

/** Identifiant d'URL : hero_inferno -> inferno. */
export const heroSlug = (h: Hero) => h.id.replace(/^hero_/, '');
