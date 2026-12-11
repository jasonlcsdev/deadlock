import { URLS, pct, useOptionalJson, type HistoryFile, type TrendsFile } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { useMore } from './StatBits';
import './matchstats.css';
import './heroinsights.css';

const W = 320, H = 90, PAD = 8;

/** Taux de victoire et de selection d'un heros semaine par semaine ; les semaines ou un patch l'a touche sont marquees. */
export default function Trend({ heroId, hero }: { heroId: number; hero: string }) {
  const { lang, n } = useI18n();
  const m = useMore();
  const file = useOptionalJson<TrendsFile>(URLS.statsTrends);
  const history = useOptionalJson<HistoryFile>(URLS.history);
  const rows = file?.heroes[String(heroId)];
  if (!file || !rows || file.weeks.length < 3) return null;

  const day = new Intl.DateTimeFormat(lang.bcp47, { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const p = (x: number) => `${n(pct(x))} %`;
  const x = (i: number) => PAD + (i / (file.weeks.length - 1)) * (W - 2 * PAD);
  const patched = new Set((history?.heroes[hero] ?? []).map(([gid]) => gid));
  const marks = (history?.patches ?? []).filter((q) => patched.has(q.gid)).flatMap((q) => {
    const t = Date.parse(q.date) / 1000;
    const i = file.weeks.findIndex((w) => t >= w && t < w + 7 * 86400);
    return i < 0 ? [] : [{ i, title: `${day.format(new Date(q.date))} · ${q.title}` }];
  });

  const chart = (label: string, values: (number | null)[], base: number | null) => {
    const known = values.filter((v): v is number => v != null);
    if (known.length < 3) return null;
    const lo = Math.min(...known, base ?? Infinity), hi = Math.max(...known, base ?? -Infinity);
    const y = (v: number) => H - PAD - ((v - lo) / (hi - lo || 1)) * (H - 2 * PAD);
    const last = known[known.length - 1];
    return (
      <figure className="hi-trend">
        <figcaption><span>{label}</span><b>{p(last)}</b><small>{p(Math.min(...known))} – {p(Math.max(...known))}</small></figcaption>
        <svg className="hi-curve" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`${label} : ${p(known[0])} → ${p(last)}`}>
          {base != null && <line className="hi-base" x1={0} x2={W} y1={y(base)} y2={y(base)} />}
          {marks.map((k, j) => <line className="hi-mark" key={j} x1={x(k.i)} x2={x(k.i)} y1={0} y2={H}><title>{k.title}</title></line>)}
          <polyline fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke"
            points={values.flatMap((v, i) => (v == null ? [] : [`${x(i)},${y(v)}`])).join(' ')} />
        </svg>
      </figure>
    );
  };

  return (
    <section className="pane hi">
      <h2><span className="disp">{m.trendTitle}</span></h2>
      <div className="hi-block">
        <div className="hi-trends">
          {chart(m.winRate, rows.map(([g, w]) => (g > 200 ? w / g : null)), 0.5)}
          {chart(m.pickRate, rows.map(([g], i) => (file.games[i] ? g / file.games[i] : null)), null)}
        </div>
        <div className="hi-axis"><span>{day.format(new Date(file.weeks[0] * 1000))}</span><span>{marks.length > 0 && m.trendMarks}</span><span>{day.format(new Date((file.weeks[file.weeks.length - 1] + 6 * 86400) * 1000))}</span></div>
      </div>
      <p className="ms-note"><a href={file.url} rel="noopener">{file.source}</a></p>
    </section>
  );
}
