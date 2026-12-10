import { Link } from 'react-router-dom';
import {
  URLS, itemSlug, mediaUrl, minSec, pct, useGameStats, useHeroesStats, useOptionalJson,
  type Ability, type AbilityText, type HeroDetail, type ImageRef, type StatsFile,
} from '../lib/data';
import { useI18n } from '../lib/i18n';
import { Impact, SourceNote, useMore } from './StatBits';
import './statbits.css';
import './heroinsights.css';

type ItemLite = { id: string; icon?: ImageRef };
type Sig = { id: string; ab?: Ability; text: AbilityText };

/** Objets les plus achetes, ordre d'amelioration des capacites, victoires par rang et courbe d'une partie, pour un heros. */
export default function HeroInsights({ heroId, abilities, stats }: { heroId: number; abilities: Sig[]; stats: StatsFile | null }) {
  const { lang, n, g } = useI18n();
  const m = useMore();
  const file = useHeroesStats();
  const game = useGameStats();
  const items = useOptionalJson<{ items: Record<string, ItemLite> }>(URLS.items);
  const itext = useOptionalJson<Record<string, { name?: string }>>(URLS.itemText(lang.game));
  const d: HeroDetail | undefined = file?.heroes[String(heroId)];
  if (!file || !d || !(d.items?.length || d.order || d.ranks?.length || d.curve?.length)) return null;

  const heroGames = stats?.sets.all.heroes[String(heroId)]?.matches;
  const p = (x: number) => `${n(pct(x))} %`;
  const byId = new Map(abilities.map((a, k) => [a.id, { ...a, k }]));
  const rankName = (t: number) => game?.ranks.find((r) => r.tier === t)?.name ?? String(t);

  // Part de la partie -> abscisse du graphe ; valeur nette -> ordonnee
  const curve = d.curve ?? [];
  const W = 320, H = 120, PAD = 6;
  const maxNw = Math.max(1, ...curve.map((c) => c[1]));
  const pts = curve.map((c) => `${PAD + (c[0] / 100) * (W - 2 * PAD)},${H - PAD - (c[1] / maxNw) * (H - 2 * PAD)}`).join(' ');
  const at = (pc: number) => curve.find((c) => c[0] === pc);

  const first = (d.first ?? []).filter((r): r is [string, number, number] => r[0] != null && byId.has(r[0]));
  const firstTotal = first.reduce((a, r) => a + r[1], 0);

  const rankMax = Math.max(...(d.ranks ?? []).map((r) => Math.abs(r[2] / r[1] - 0.5)), 0.02);

  return (
    <section className="pane hi">
      <h2><span className="disp">{m.heroInsights}</span></h2>

      {d.items && d.items.length > 0 && items && itext && (
        <div className="hi-block">
          <h3>{m.heroItems}</h3>
          <div className="hi-scroll" tabIndex={0} role="region" aria-label={m.heroItems}>
            <table className="hi-items">
              <thead>
                <tr>
                  <th scope="col" />
                  <th scope="col" className="num">{m.boughtIn}</th>
                  <th scope="col" className="num">{m.winRate}</th>
                  <th scope="col" className="num">{m.avgBuy}</th>
                  <th scope="col" className="num" title={m.impactInfo}>{m.impact}</th>
                </tr>
              </thead>
              <tbody>
                {d.items.map(([id, matches, wins, buy, wpa, grade]) => {
                  const it = items.items[id];
                  if (!it) return null;
                  return (
                    <tr key={id}>
                      <th scope="row">
                        <Link to={`/${lang.url}/items/${itemSlug(id)}`}>
                          <img src={mediaUrl(it.icon)} alt="" width={28} height={28} loading="lazy" decoding="async" />
                          <span>{itext[id]?.name ?? id}</span>
                        </Link>
                      </th>
                      <td className="num">{heroGames ? p(matches / heroGames) : '–'}</td>
                      <td className="num">{p(wins / matches)}</td>
                      <td className="num">{minSec(buy)}</td>
                      <td className="num"><Impact wpa={wpa} grade={grade} bare /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="hi-help">{m.impactInfo}</p>
        </div>
      )}

      {d.order && d.order.abilities.length > 0 && abilities.length > 0 && (
        <div className="hi-block">
          <h3>{m.abilityOrder}</h3>
          <div className="hi-scroll" tabIndex={0} role="region" aria-label={m.abilityOrder}>
            <table className="hi-order">
              <tbody>
                {abilities.map((a, row) => (
                  <tr key={a.id}>
                    <th scope="row">
                      <span className="hi-slot">{['I', 'II', 'III', 'IV'][row]}</span>
                      <span>{a.text.name ?? a.id}</span>
                    </th>
                    {d.order!.abilities.map((x, k) => (
                      <td key={k} className={x === a.id ? 'on' : undefined} title={x === a.id ? `${k + 1} · ${minSec(d.order!.times[k] ?? 0)}` : undefined}>
                        {x === a.id ? k + 1 : ''}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="hi-help">{m.orderNote.replace('{n}', n(d.order.matches)).replace('{w}', p(d.order.wins / d.order.matches))}</p>
          {first.length > 0 && (
            <>
              <h3 className="hi-sub">{m.maxedFirst}</h3>
              <ul className="hi-first">
                {first.sort((a, b) => b[1] - a[1]).map(([id, matches, wins]) => {
                  const a = byId.get(id)!;
                  return (
                    <li key={id}>
                      <span className="hi-slot">{['I', 'II', 'III', 'IV'][a.k]}</span>
                      <span className="hi-name">{a.text.name ?? id}</span>
                      <span className="hi-bar" aria-hidden="true"><i style={{ width: `${(matches / firstTotal) * 100}%` }} /></span>
                      <b>{p(matches / firstTotal)}</b>
                      <small className={wins / matches >= 0.5 ? 'up' : 'down'}>{p(wins / matches)}</small>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      )}

      {d.ranks && d.ranks.length > 1 && (
        <div className="hi-block">
          <h3>{m.rankWin}</h3>
          <ol className="hi-ranks">
            {d.ranks.map(([tier, matches, wins]) => {
              const wr = wins / matches;
              const h = Math.max(4, Math.round((Math.abs(wr - 0.5) / rankMax) * 44));
              return (
                <li key={tier} title={`${rankName(tier)} · ${p(wr)} · ${m.games.replace('{n}', n(matches))}`}>
                  <span className="hi-col"><i className={wr >= 0.5 ? 'up' : 'down'} style={{ height: h }} /></span>
                  <b>{n(pct(wr))}</b>
                  <small>{rankName(tier)}</small>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {curve.length > 2 && (
        <div className="hi-block">
          <h3>{m.curve}</h3>
          <svg className="hi-curve" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${m.curve} · ${g('Citadel_Hero_Stats_Souls')}`} preserveAspectRatio="none">
            <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="hi-axis"><span>0 %</span><span>{m.ofGame}</span><span>100 %</span></div>
          <table className="hi-checks">
            <thead>
              <tr><td /><th scope="col">30 %</th><th scope="col">60 %</th><th scope="col">100 %</th></tr>
            </thead>
            <tbody>
              {([[g('Citadel_Hero_Stats_Souls'), 1, 0], [m.kills, 2, 1], [m.deaths, 3, 1], [m.assists, 4, 1], [m.damage, 5, 0]] as const).map(([label, col, dec]) => (
                <tr key={col}>
                  <th scope="row">{label}</th>
                  {[30, 60, 100].map((pc) => {
                    const c = at(pc);
                    return <td key={pc}>{c ? n(Math.round(c[col] * 10 ** dec) / 10 ** dec) : '–'}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <SourceNote file={file} />
    </section>
  );
}
