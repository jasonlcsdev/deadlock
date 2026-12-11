import { Link } from 'react-router-dom';
import {
  URLS, heroSlug, itemSlug, mediaUrl, minSec, pct, playableHeroes, useJsonAll,
  type GameStatsFile, type Hero, type HeroText, type ImageRef, type ItemsStatsFile, type StatsFile,
} from '../lib/data';
import { useI18n } from '../lib/i18n';
import { Impact, SourceNote, useMore } from '../components/StatBits';
import '../components/matchstats.css';
import '../components/statbits.css';
import StatsTabs from '../components/StatsTabs';
import './stats.css';

type ItemLite = { id: string; icon?: ImageRef };
type Data = [Hero[], Record<string, HeroText>, { items: Record<string, ItemLite> }, Record<string, { name?: string }>, StatsFile, ItemsStatsFile, GameStatsFile];

const TOP = 8;

export default function StatsPage() {
  const { lang, n, g } = useI18n();
  const m = useMore();
  const res = useJsonAll<Data>([
    URLS.heroes, URLS.heroText(lang.game), URLS.items, URLS.itemText(lang.game), URLS.stats, URLS.statsItems, URLS.statsGame,
  ]);
  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (res.state !== 'ok') return <div className="boot" aria-busy="true" />;
  const [heroes, htext, items, itext, stats, istats, gs] = res.data;
  const G = gs.game;
  const p1 = (x: number) => `${n(Math.round(x * 1000) / 10)} %`;
  const one = (x: number, d = 1) => n(Math.round(x * 10 ** d) / 10 ** d);

  const facts: [string, string, string?][] = [
    [m.gamesAnalysed, new Intl.NumberFormat(lang.bcp47).format(G.total_matches)],
    [m.duration, minSec(G.avg_duration_s)],
    [m.kills, one(G.avg_kills)],
    [m.assists, one(G.avg_assists)],
    [g('Citadel_Hero_Stats_Souls'), new Intl.NumberFormat(lang.bcp47, { maximumFractionDigits: 0 }).format(G.avg_net_worth)],
    [m.accuracy, p1(G.avg_accuracy)],
    [g('Objective_MidBoss') || m.midBoss, p1(G.mid_boss_kill_rate), `≈ ${minSec(G.avg_first_mid_boss_time_s)}`],
    [m.firstObjective, minSec(G.avg_first_objective_destroyed_time_s)],
    [m.leavers, p1(G.abandon_rate)],
  ];

  const ranksTotal = gs.ranks.reduce((a, r) => a + r.players, 0);
  const ranksMax = Math.max(...gs.ranks.map((r) => r.players));

  // Origine des ames : part de chaque source dans le total gagne
  const src: [string, number][] = [
    [m.srcHeroes, G.avg_gold_player + G.avg_gold_assists],
    [m.srcLane, G.avg_gold_lane_creep],
    [m.srcNeutral, G.avg_gold_neutral_creep],
    [m.srcBoss, G.avg_gold_boss],
    [m.srcTreasure, G.avg_gold_treasure + G.avg_gold_breakable],
    [m.srcOther, G.avg_gold_team_bonus + G.avg_gold_denied],
  ];
  const srcTotal = src.reduce((a, s) => a + s[1], 0);

  const set = istats.sets.all;
  const rows = Object.entries(set).map(([id, r]) => ({ id, r })).filter((x) => items.items[x.id] && itext[x.id]);
  const withImpact = rows.filter((x) => x.r.wpa != null);
  const bestImpact = [...withImpact].sort((a, b) => b.r.wpa! - a.r.wpa!).slice(0, TOP);
  const worstImpact = [...withImpact].sort((a, b) => a.r.wpa! - b.r.wpa!).slice(0, TOP);
  const mostBought = [...rows].sort((a, b) => b.r.matches - a.r.matches).slice(0, TOP);

  const pool = playableHeroes(heroes);
  const all = stats.sets.all;
  const MIN = all.total * 12 * 0.002; // heros joues assez pour que le taux de victoire compte
  const hs = pool.flatMap((h) => {
    const r = all.heroes[String(h.heroId)];
    return r?.matches ? [{ h, r }] : [];
  });
  const topWin = hs.filter((x) => x.r.matches >= MIN).sort((a, b) => b.r.wins / b.r.matches - a.r.wins / a.r.matches).slice(0, TOP);
  const topPick = [...hs].sort((a, b) => b.r.matches - a.r.matches).slice(0, TOP);
  const topBan = hs.filter((x) => x.r.bans != null).sort((a, b) => b.r.bans! - a.r.bans!).slice(0, TOP);

  const itemRow = (id: string, right: React.ReactNode) => (
    <li key={id}>
      <Link to={`/${lang.url}/items/${itemSlug(id)}`}>
        <img src={mediaUrl(items.items[id].icon)} alt="" width={28} height={28} loading="lazy" decoding="async" />
        <span>{itext[id].name}</span>
      </Link>
      {right}
    </li>
  );
  const heroRow = (h: Hero, right: React.ReactNode) => (
    <li key={h.id}>
      <Link to={`/${lang.url}/heroes/${heroSlug(h)}`}>
        <img src={mediaUrl(h.images.small ?? h.images.card)} alt="" width={28} height={28} loading="lazy" decoding="async" />
        <span>{htext[h.id]?.name ?? h.id}</span>
      </Link>
      {right}
    </li>
  );

  return (
    <main className="stats-page">
      <header className="st-head">
        <h1 className="disp">{m.statsTitle}</h1>
        <p>{m.statsLead}</p>
      </header>
      <StatsTabs />

      <section className="pane st-pane" aria-labelledby="st-game">
        <h2 id="st-game"><span className="disp">{m.averageGame}</span></h2>
        <dl className="st-facts">
          {facts.map(([k, v, note]) => (
            <div key={k}><dt>{k}</dt><dd>{v}{note && <small>{note}</small>}</dd></div>
          ))}
        </dl>
      </section>

      <div className="st-two">
        <section className="pane st-pane" aria-labelledby="st-ranks">
          <h2 id="st-ranks"><span className="disp">{m.rankDist}</span></h2>
          <ol className="st-bars">
            {gs.ranks.map((r) => (
              <li key={r.tier}>
                <span className="st-label">{r.name}</span>
                <span className="st-bar"><i style={{ width: `${(r.players / ranksMax) * 100}%` }} /></span>
                <b>{p1(r.players / ranksTotal)}</b>
              </li>
            ))}
          </ol>
        </section>
        <section className="pane st-pane" aria-labelledby="st-souls">
          <h2 id="st-souls"><span className="disp">{m.soulSources}</span></h2>
          <ol className="st-bars">
            {src.map(([label, v]) => (
              <li key={label}>
                <span className="st-label">{label}</span>
                <span className="st-bar"><i style={{ width: `${(v / Math.max(...src.map((s) => s[1]))) * 100}%` }} /></span>
                <b>{p1(v / srcTotal)}</b>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="pane st-pane ms" aria-labelledby="st-items">
        <h2 id="st-items"><span className="disp">{g('Citadel_Scoreboard_Items')}</span></h2>
        <div className="ms-lists">
          <div className="ms-list">
            <h3>{m.bestImpact}</h3>
            <ol>{bestImpact.map(({ id, r }) => itemRow(id, <Impact wpa={r.wpa} grade={r.grade} bare />))}</ol>
          </div>
          <div className="ms-list">
            <h3>{m.worstImpact}</h3>
            <ol>{worstImpact.map(({ id, r }) => itemRow(id, <Impact wpa={r.wpa} grade={r.grade} bare />))}</ol>
          </div>
          <div className="ms-list">
            <h3>{m.mostBought}</h3>
            <ol>{mostBought.map(({ id, r }) => itemRow(id, <b>{p1(r.matches / istats.playerGames.all)}</b>))}</ol>
          </div>
        </div>
        <p className="st-help">{m.impactInfo} {m.rawWinNote}</p>
      </section>

      <section className="pane st-pane ms" aria-labelledby="st-heroes">
        <h2 id="st-heroes"><span className="disp">{g('citadel_voicelines_heroes')}</span></h2>
        <div className="ms-lists">
          <div className="ms-list">
            <h3>{m.topWin}</h3>
            <ol>{topWin.map(({ h, r }) => heroRow(h, <b className={r.wins / r.matches >= 0.5 ? 'up' : 'down'}>{p1(r.wins / r.matches)}</b>))}</ol>
          </div>
          <div className="ms-list">
            <h3>{m.topPick}</h3>
            <ol>{topPick.map(({ h, r }) => heroRow(h, <b>{p1(r.matches / all.total)}</b>))}</ol>
          </div>
          <div className="ms-list">
            <h3>{m.topBan}</h3>
            <ol>{topBan.map(({ h, r }) => heroRow(h, <b>{p1(r.bans! / all.banTotal)}</b>))}</ol>
          </div>
        </div>
        <p className="st-help"><Link to={`/${lang.url}/compare?g=perf`}>{m.compareTitle} →</Link></p>
      </section>

      <SourceNote file={gs} />
    </main>
  );
}
