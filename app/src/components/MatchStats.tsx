import { Link } from 'react-router-dom';
import { heroSlug, mediaUrl, pct, type Hero, type HeroMatchStats, type HeroText, type PairStat, type StatsFile } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { MORE } from '../i18n/more';
import './matchstats.css';

/** Taux de victoire, de selection et de bannissement d'un heros, puis ses matchups et ses meilleurs allies. */
export default function MatchStats({ stats, hero, pool, text }: {
  stats: StatsFile; hero: Hero; pool: Hero[]; text: Record<string, HeroText>;
}) {
  const { lang, n, g } = useI18n();
  const m = MORE[lang.game] ?? MORE.english;
  const id = String(hero.heroId);
  const p = (x: number) => `${n(pct(x))} %`;
  const rows = (['all', 'high'] as const).map((k) => {
    const set = stats.sets[k];
    const h = set.heroes[id];
    if (!h || !h.matches) return null;
    return { k, h, win: h.wins / h.matches, pick: h.matches / set.total, ban: h.bans != null && set.banTotal ? h.bans / set.banTotal : null };
  });
  if (!rows.some(Boolean)) return null;
  const byId = new Map(pool.map((x) => [x.heroId, x]));
  const date = new Intl.DateTimeFormat(lang.bcp47, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(stats.fetchedAt));
  const sw = stats.swaps?.[id];
  const one = (x: number | undefined, d = 1) => (x == null ? '–' : n(Math.round(x * 10 ** d) / 10 ** d));
  const kda = (h: HeroMatchStats) => (h.deaths ? (((h.kills ?? 0) + (h.assists ?? 0)) / h.deaths) : null);
  const note = m.statsNote.split(/(\{src\}|\{date\})/).map((part, k) =>
    part === '{src}' ? <a key={k} href={stats.url} rel="noopener">{stats.source}</a> : part === '{date}' ? date : part);

  const List = ({ title, list }: { title: string; list: PairStat[] | undefined }) => (
    <div className="ms-list">
      <h3>{title}</h3>
      <ol>
        {(list ?? []).map(([hid, wr, games]) => {
          const o = byId.get(hid);
          if (!o) return null;
          return (
            <li key={hid}>
              <Link to={`/${lang.url}/heroes/${heroSlug(o)}`}>
                <img src={mediaUrl(o.images.small ?? o.images.card)} alt="" width={28} height={28} loading="lazy" decoding="async" />
                <span>{text[o.id]?.name ?? o.id}</span>
              </Link>
              <b className={wr >= 0.5 ? 'up' : 'down'} title={m.games.replace('{n}', n(games))}>{p(wr)}</b>
            </li>
          );
        })}
      </ol>
    </div>
  );

  return (
    <section className="pane ms">
      <h2><span className="disp">{m.matchStats}</span></h2>
      <table className="ms-table">
        <thead>
          <tr>
            <td />
            {rows.map((r) => r && <th scope="col" key={r.k}>{r.k === 'all' ? m.allRanks : 'Phantom 1+'}</th>)}
          </tr>
        </thead>
        <tbody>
          <tr><th scope="row">{m.winRate}</th>{rows.map((r) => r && <td key={r.k} className={r.win >= 0.5 ? 'up' : 'down'}>{p(r.win)}</td>)}</tr>
          <tr><th scope="row">{m.pickRate}</th>{rows.map((r) => r && <td key={r.k}>{p(r.pick)}</td>)}</tr>
          <tr><th scope="row">{m.banRate}</th>{rows.map((r) => r && <td key={r.k}>{r.ban == null ? '–' : p(r.ban)}</td>)}</tr>
          <tr className="ms-n"><th scope="row" />{rows.map((r) => r && <td key={r.k}>{m.games.replace('{n}', n(r.h.matches))}</td>)}</tr>
        </tbody>
        {rows.some((r) => r?.h.kills != null) && (
          <tbody className="ms-avg">
            <tr><th scope="colgroup" colSpan={3}>{m.perGame}</th></tr>
            <tr><th scope="row">{m.kills} / {m.deaths} / {m.assists}</th>{rows.map((r) => r && <td key={r.k}>{one(r.h.kills)} / {one(r.h.deaths)} / {one(r.h.assists)}</td>)}</tr>
            <tr><th scope="row">{m.kda}</th>{rows.map((r) => r && <td key={r.k}>{one(kda(r.h) ?? undefined, 2)}</td>)}</tr>
            <tr><th scope="row">{g('Citadel_Hero_Stats_Souls')}</th>{rows.map((r) => r && <td key={r.k}>{one(r.h.netWorth, 0)}</td>)}</tr>
            <tr><th scope="row">{m.lastHits}</th>{rows.map((r) => r && <td key={r.k}>{one(r.h.lastHits, 0)}</td>)}</tr>
            <tr><th scope="row">{m.damage}</th>{rows.map((r) => r && <td key={r.k}>{one(r.h.damage, 0)}</td>)}</tr>
            <tr><th scope="row">{m.damageTaken}</th>{rows.map((r) => r && <td key={r.k}>{one(r.h.damageTaken, 0)}</td>)}</tr>
            <tr><th scope="row">{m.accuracy}</th>{rows.map((r) => r && <td key={r.k}>{r.h.accuracy == null ? '–' : p(r.h.accuracy)}</td>)}</tr>
            {sw && sw.matches > 0 && (
              <>
                <tr><th scope="row">{m.swapIn}</th>{rows.map((r) => r && <td key={r.k}>{r.k === 'all' ? p(sw.swappedIn / sw.matches) : '–'}</td>)}</tr>
                <tr><th scope="row">{m.swapOut}</th>{rows.map((r) => r && <td key={r.k}>{r.k === 'all' ? p(sw.swappedAway / sw.matches) : '–'}</td>)}</tr>
              </>
            )}
          </tbody>
        )}
      </table>
      <div className="ms-lists">
        <List title={m.strongVs} list={stats.counters[id]?.strong} />
        <List title={m.weakVs} list={stats.counters[id]?.weak} />
        <List title={m.bestAllies} list={stats.synergies[id]} />
      </div>
      <p className="ms-note">{note}</p>
    </section>
  );
}
