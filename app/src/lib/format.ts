// Nombres, rangs, numeros d'arcane et HTML des textes du jeu.

const fmtCache = new Map<string, Intl.NumberFormat>();

/** Nombre dans la langue, sans arrondi au-dela de 3 decimales (bruit flottant des donnees). */
export function num(n: number, bcp47: string): string {
  let f = fmtCache.get(bcp47);
  if (!f) {
    f = new Intl.NumberFormat(bcp47, { maximumFractionDigits: 3 });
    fmtCache.set(bcp47, f);
  }
  return f.format(n);
}

/** Numero d'arcane en chiffres romains (identifiant du heros dans le jeu). */
export function roman(n: number): string {
  if (!Number.isInteger(n) || n <= 0 || n >= 4000) return String(n);
  const table: [number, string][] = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let out = '';
  for (const [v, s] of table) while (n >= v) { out += s; n -= v; }
  return out;
}

export interface Rank { rank: number; of: number; pos: number; ties: number }

/**
 * Rang d'une valeur parmi celles de tous les heros jouables. Les ex aequo partagent le rang.
 * `higherIsBetter` : rang 1 pour la plus grande valeur (sinon la plus petite).
 * `pos` : position 0..1 sur l'echelle fixe min..max (petite valeur a gauche).
 */
export function rankOf(value: number, all: number[], higherIsBetter = true): Rank {
  const vals = all.filter((v) => Number.isFinite(v));
  const better = vals.filter((v) => (higherIsBetter ? v > value : v < value)).length;
  const min = Math.min(...vals), max = Math.max(...vals);
  const ties = vals.filter((v) => v === value).length;
  return { rank: better + 1, of: vals.length, ties, pos: max === min ? 0.5 : (value - min) / (max - min) };
}

const ALLOWED = new Set(['span', 'br', 'b', 'i', 'em', 'strong']);

/**
 * HTML des textes du jeu reduit a quelques balises sures, sans attributs hormis class.
 * Les textes viennent des fichiers du jeu ; ce filtre empeche tout de meme script, style, liens et
 * gestionnaires d'evenements de passer.
 */
export function gameHtml(src: string): string {
  return src
    .replace(/<\s*(\/?)\s*([a-z0-9]+)([^>]*)>/gi, (_w, close: string, tag: string, attrs: string) => {
      const t = tag.toLowerCase();
      if (!ALLOWED.has(t)) return '';
      if (close) return `</${t}>`;
      const cls = /\bclass\s*=\s*"([\w\s-]*)"/i.exec(attrs)?.[1];
      return cls ? `<${t} class="${cls}">` : `<${t}>`;
    })
    .replace(/&(?!(?:[a-z]+|#\d+);)/gi, '&amp;');
}

/** Texte sans HTML (pour copier, aria-label, title). */
export function plain(src: string): string {
  return src.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}
