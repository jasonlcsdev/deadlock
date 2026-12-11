// Classement des heros en paliers a partir des parties et victoires par rang (data/stats-heroes.json).
import type { HeroesStatsFile } from './data';

export const BANDS: { id: string; tiers: number[] }[] = [
  { id: 'all', tiers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  { id: 'low', tiers: [1, 2, 3] },
  { id: '4', tiers: [4] },
  { id: '5', tiers: [5] },
  { id: 'mid', tiers: [6, 7] },
  { id: 'high', tiers: [8, 9] },
  { id: 'top', tiers: [10, 11] },
];
export const GRADES = ['S', 'A', 'B', 'C', 'D'] as const;
/** Parties fictives a 50 % ajoutees a chaque heros : un petit echantillon reste pres de la moyenne. */
const PRIOR = 500;

export interface Ranked { id: number; games: number; win: number; pick: number; score: number; grade: (typeof GRADES)[number] }

export function tierList(file: HeroesStatsFile, tiers: number[], ids: number[]): { rows: Ranked[]; games: number } {
  const raw = ids.map((id) => {
    let m = 0, w = 0;
    for (const [t, matches, wins] of file.heroes[String(id)]?.ranks ?? []) if (tiers.includes(t)) { m += matches; w += wins; }
    return { id, m, w };
  }).filter((x) => x.m > 0);
  const games = Math.round(raw.reduce((a, x) => a + x.m, 0) / 12);
  if (!games) return { rows: [], games };
  const vals = raw.map((x) => ({ id: x.id, games: x.m, win: x.w / x.m, adj: (x.w + PRIOR / 2) / (x.m + PRIOR), pick: x.m / games }));
  const z = (k: 'adj' | 'pick') => {
    const mean = vals.reduce((a, v) => a + v[k], 0) / vals.length;
    const sd = Math.sqrt(vals.reduce((a, v) => a + (v[k] - mean) ** 2, 0) / vals.length) || 1;
    return (v: (typeof vals)[number]) => (v[k] - mean) / sd;
  };
  const zw = z('adj'), zp = z('pick');
  const rows = vals.map((v): Ranked => {
    const score = 0.7 * zw(v) + 0.3 * zp(v);
    const grade = score >= 1 ? 'S' : score >= 0.4 ? 'A' : score >= -0.4 ? 'B' : score >= -1 ? 'C' : 'D';
    return { id: v.id, games: v.games, win: v.win, pick: v.pick, score, grade };
  }).sort((a, b) => b.score - a.score);
  return { rows, games };
}
