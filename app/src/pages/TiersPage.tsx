import { Link, useSearchParams } from 'react-router-dom';
import {
  URLS, heroSlug, mediaUrl, pct, playableHeroes, useJsonAll,
  type GameStatsFile, type Hero, type HeroText, type HeroesStatsFile,
} from '../lib/data';
import { useI18n } from '../lib/i18n';
import { BANDS, GRADES, tierList } from '../lib/tiers';
import { SourceNote, useMore } from '../components/StatBits';
import StatsTabs from '../components/StatsTabs';
import './stats.css';

type Data = [Hero[], Record<string, HeroText>, HeroesStatsFile, GameStatsFile];

export default function TiersPage() {
  const { lang, n, g } = useI18n();
  const m = useMore();
  const [params, setParams] = useSearchParams();
  const res = useJsonAll<Data>([URLS.heroes, URLS.heroText(lang.game), URLS.statsHeroes, URLS.statsGame]);
  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (res.state !== 'ok') return <div className="boot" aria-busy="true" />;
  const [heroes, htext, file, game] = res.data;
  const band = BANDS.find((b) => b.id === params.get('rank')) ?? BANDS[0];
  const pool = playableHeroes(heroes);
  const byId = new Map(pool.map((h) => [h.heroId, h]));
  const { rows, games } = tierList(file, band.tiers, pool.map((h) => h.heroId));
  const rankName = (t: number) => game.ranks.find((r) => r.tier === t)?.name ?? String(t);
  const bandLabel = (b: (typeof BANDS)[number]) =>
    b.id === 'all' ? m.allRanks : b.tiers.length === 1 ? rankName(b.tiers[0]) : `${rankName(b.tiers[0])} – ${rankName(b.tiers[b.tiers.length - 1])}`;
  const p = (x: number) => `${n(pct(x))} %`;

  return (
    <main className="stats-page">
      <header className="st-head">
        <h1 className="disp">{m.tiersTab}</h1>
        <p>{m.tierLead}</p>
      </header>
      <StatsTabs />
      <div className="tl-ranks" role="group" aria-label={m.rankDist}>
        {BANDS.map((b) => (
          <button type="button" key={b.id} aria-pressed={b.id === band.id}
            onClick={() => setParams(b.id === 'all' ? {} : { rank: b.id }, { replace: true })}>
            {bandLabel(b)}
          </button>
        ))}
      </div>
      <p className="tl-count">{m.games.replace('{n}', n(games))}{games < 20000 && <b>{m.fewGames}</b>}</p>
      <div className="tl">
        {GRADES.map((grade) => {
          const list = rows.filter((r) => r.grade === grade);
          if (!list.length) return null;
          return (
            <section className={`tl-row tl-${grade}`} key={grade} aria-labelledby={`tl-${grade}`}>
              <h2 className="disp" id={`tl-${grade}`}>{grade}</h2>
              <ul>
                {list.map((r) => {
                  const h = byId.get(r.id)!;
                  return (
                    <li key={r.id}>
                      <Link to={`/${lang.url}/heroes/${heroSlug(h)}`}>
                        <img src={mediaUrl(h.images.small ?? h.images.card)} alt="" width={56} height={56} loading="lazy" decoding="async" />
                        <span>{htext[h.id]?.name ?? h.id}</span>
                        <small title={`${m.winRate} · ${m.pickRate}`}><b className={r.win >= 0.5 ? 'up' : 'down'}>{p(r.win)}</b> · {p(r.pick)}</small>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <p className="tl-note">{m.tierNote}</p>
      <p className="tl-note"><Link to={`/${lang.url}/compare?g=match`}>{g('citadel_voicelines_heroes')} · {m.matchTab} →</Link></p>
      <SourceNote file={file} />
    </main>
  );
}
