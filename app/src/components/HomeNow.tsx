import { Link } from 'react-router-dom';
import {
  URLS, heroSlug, mediaUrl, minSec, pct, useGameStats, useHeroesStats, useOptionalJson, useStats,
  type Hero, type HomeFile,
} from '../lib/data';
import { useI18n } from '../lib/i18n';
import { BANDS, tierList } from '../lib/tiers';
import { useMore } from './StatBits';
import './matchstats.css';
import './homenow.css';

const TOP = 5;

/** Accueil : ce qui se passe en ce moment (parties classees, tier list, dernier patch, annonces). */
export default function HomeNow({ pool, name }: { pool: Hero[]; name: (h: Hero) => string }) {
  const { lang, n, g } = useI18n();
  const m = useMore();
  const base = `/${lang.url}`;
  const stats = useStats();
  const game = useGameStats();
  const hstats = useHeroesStats();
  const home = useOptionalJson<HomeFile>(URLS.home);
  // noms et images des objets : l'index de la recherche, bien plus leger que les fichiers des objets
  const index = useOptionalJson<[string, string, string, string | null][]>(URLS.search(lang.game));
  const items = new Map((index ?? []).filter((e) => e[0] === 'i').map((e) => [`upgrade_${e[1]}`, e]));

  const p = (x: number) => `${n(pct(x))} %`;
  const day = new Intl.DateTimeFormat(lang.bcp47, { dateStyle: 'medium', timeZone: 'UTC' });
  const portrait = (h: Hero) => mediaUrl(h.images.small ?? h.images.card);

  const all = stats?.sets.all;
  const rows = all ? pool.flatMap((h) => {
    const r = all.heroes[String(h.heroId)];
    return r?.matches ? [{ h, r }] : [];
  }) : [];
  const lists = all ? [
    { title: m.topWin, list: [...rows].filter((x) => x.r.matches >= all.total * 0.024).sort((a, b) => b.r.wins / b.r.matches - a.r.wins / a.r.matches), value: (x: (typeof rows)[number]) => x.r.wins / x.r.matches },
    { title: m.topPick, list: [...rows].sort((a, b) => b.r.matches - a.r.matches), value: (x: (typeof rows)[number]) => x.r.matches / all.total },
    { title: m.topBan, list: [...rows].sort((a, b) => (b.r.bans ?? 0) - (a.r.bans ?? 0)), value: (x: (typeof rows)[number]) => (x.r.bans ?? 0) / (all.banTotal || 1) },
  ] : [];

  const best = hstats ? tierList(hstats, BANDS[0].tiers, pool.map((h) => h.heroId)).rows.filter((r) => r.grade === 'S' || r.grade === 'A') : [];
  const byId = new Map(pool.map((h) => [h.heroId, h]));
  const byName = new Map(pool.map((h) => [h.id, h]));
  const patch = home?.patch;
  const news = home?.news ?? [];

  return (
    <div className="hn">
      {all && (
        <section className="pane ms" aria-labelledby="hn-now">
          <h2 id="hn-now"><span className="disp">{m.rightNow}</span><small><Link to={`${base}/stats`}>{m.seeAll} →</Link></small></h2>
          {game && (
            <dl className="hn-facts">
              <div><dt>{m.gamesAnalysed}</dt><dd>{new Intl.NumberFormat(lang.bcp47).format(game.game.total_matches)}</dd></div>
              <div><dt>{m.duration}</dt><dd>{minSec(game.game.avg_duration_s)}</dd></div>
              <div><dt>{g('Citadel_Hero_Stats_Souls')}</dt><dd>{new Intl.NumberFormat(lang.bcp47, { maximumFractionDigits: 0 }).format(game.game.avg_net_worth)}</dd></div>
              <div><dt>{m.kills} / {m.assists}</dt><dd>{n(game.game.avg_kills)} / {n(game.game.avg_assists)}</dd></div>
            </dl>
          )}
          <div className="ms-lists">
            {lists.map((l) => (
              <div className="ms-list" key={l.title}>
                <h3>{l.title}</h3>
                <ol>
                  {l.list.slice(0, TOP).map((x) => (
                    <li key={x.h.id}>
                      <Link to={`${base}/heroes/${heroSlug(x.h)}`}>
                        <img src={portrait(x.h)} alt="" width={28} height={28} loading="lazy" decoding="async" />
                        <span>{name(x.h)}</span>
                      </Link>
                      <b>{p(l.value(x))}</b>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="hn-cols">
        {best.length > 0 && (
          <section className="pane" aria-labelledby="hn-tiers">
            <h2 id="hn-tiers"><span className="disp">{m.tiersTab}</span><small><Link to={`${base}/tiers`}>{m.seeAll} →</Link></small></h2>
            {(['S', 'A'] as const).map((grade) => (
              <div className={`hn-tier hn-${grade}`} key={grade}>
                <b className="disp">{grade}</b>
                <ul>
                  {best.filter((r) => r.grade === grade).map((r) => {
                    const h = byId.get(r.id)!;
                    return (
                      <li key={r.id}>
                        <Link to={`${base}/heroes/${heroSlug(h)}`} title={name(h)}>
                          <img src={portrait(h)} alt={name(h)} width={40} height={40} loading="lazy" decoding="async" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        )}

        {patch && (
          <section className="pane" aria-labelledby="hn-patch">
            <h2 id="hn-patch"><span className="disp">{m.latestPatch}</span><small>{day.format(new Date(patch.date))}</small></h2>
            <div className="hn-patch">
              <p><Link to={`${base}/news/${patch.gid}`} lang="en">{patch.title}</Link></p>
              <p className="hn-count">{m.changed.replace('{h}', n(patch.heroes.length)).replace('{i}', n(patch.items.length))}</p>
              <ul>
                {patch.heroes.map((id) => byName.get(id)).filter((h): h is Hero => !!h).slice(0, 14).map((h) => (
                  <li key={h.id}><Link to={`${base}/heroes/${heroSlug(h)}`} title={name(h)}><img src={portrait(h)} alt={name(h)} width={32} height={32} loading="lazy" decoding="async" /></Link></li>
                ))}
              </ul>
              <ul>
                {patch.items.filter((id) => items.has(id)).slice(0, 14).map((id) => {
                  const [, slug, label, icon] = items.get(id)!;
                  return (
                    <li key={id}><Link to={`${base}/items/${slug}`} title={label}>{icon && <img src={mediaUrl({ png: icon })} alt={label} width={32} height={32} loading="lazy" decoding="async" />}</Link></li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        {news.length > 0 && (
          <section className="pane" aria-labelledby="hn-news">
            <h2 id="hn-news"><span className="disp">{g('menu_announcements')}</span><small><Link to={`${base}/news`}>{m.seeAll} →</Link></small></h2>
            <ul className="hn-news">
              {news.map((x) => (
                <li key={x.gid}>
                  <Link to={`${base}/news/${x.gid}`}><time dateTime={x.date}>{day.format(new Date(x.date))}</time><span lang="en">{x.title}</span></Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
