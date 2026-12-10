import { minSec, pct, useItemsStats } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { Impact, SourceNote, useMore } from './StatBits';
import './matchstats.css';
import './statbits.css';

/** Achats, victoires, moment d'achat et impact d'un objet en parties classees, pour tous les rangs et pour Phantom 1+. */
export default function ItemMatchStats({ id }: { id: string }) {
  const { n } = useI18n();
  const m = useMore();
  const file = useItemsStats();
  if (!file) return null;
  const cols = (['all', 'high'] as const).flatMap((k) => {
    const r = file.sets[k][id];
    return r ? [{ k, r, games: file.playerGames[k] }] : [];
  });
  if (!cols.length) return null;
  const p = (x: number) => `${n(pct(x))} %`;
  const hasImpact = cols.some((c) => c.r.wpa != null);
  return (
    <section className="ip-sec ms ims">
      <h3>{m.matchStats}</h3>
      <table className="ms-table">
        <thead>
          <tr>
            <td />
            {cols.map((c) => <th scope="col" key={c.k}>{c.k === 'all' ? m.allRanks : 'Phantom 1+'}</th>)}
          </tr>
        </thead>
        <tbody>
          {hasImpact && (
            <tr>
              <th scope="row" title={m.impactInfo}>{m.impact}</th>
              {cols.map((c) => (
                <td key={c.k} title={c.r.lo != null && c.r.hi != null ? `${n(c.r.lo)} … ${n(c.r.hi)}` : undefined}>
                  <Impact wpa={c.r.wpa} grade={c.r.grade} />
                </td>
              ))}
            </tr>
          )}
          <tr><th scope="row">{m.boughtIn}</th>{cols.map((c) => <td key={c.k}>{p(c.r.matches / c.games)}</td>)}</tr>
          <tr><th scope="row">{m.avgBuy}</th>{cols.map((c) => <td key={c.k}>{minSec(c.r.buy)}</td>)}</tr>
          <tr><th scope="row">{m.soldLater}</th>{cols.map((c) => <td key={c.k}>{p(c.r.sold / c.r.matches)}</td>)}</tr>
          <tr><th scope="row">{m.winRate}</th>{cols.map((c) => <td key={c.k} className={c.r.wins / c.r.matches >= 0.5 ? 'up' : 'down'}>{p(c.r.wins / c.r.matches)}</td>)}</tr>
          <tr className="ms-n"><th scope="row" />{cols.map((c) => <td key={c.k}>{m.games.replace('{n}', n(c.r.matches))}</td>)}</tr>
        </tbody>
      </table>
      <p className="ims-help">{m.impactInfo} {m.rawWinNote}</p>
      <SourceNote file={file} />
    </section>
  );
}
