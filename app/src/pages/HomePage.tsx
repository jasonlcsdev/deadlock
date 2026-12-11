import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { URLS, playableHeroes, useJsonAll, type Hero, type HeroText } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { fill } from '../i18n/site';
import { HOME } from '../i18n/home';
import { useMore } from '../components/StatBits';
import MiniArcanum from '../components/MiniArcanum';
import HomeNow from '../components/HomeNow';
import './home.css';

interface Meta {
  buildId: string | null;
  extracted: string;
  counts: { heroes: number; items: number; abilities: number; languages: number };
}

type Data = [Hero[], Record<string, HeroText>, Meta];

export default function HomePage() {
  const { lang, s, g, n } = useI18n();
  const h = HOME[lang.game] ?? HOME.english;
  const more = useMore();
  const res = useJsonAll<Data>([URLS.heroes, URLS.heroText(lang.game), '/data/meta.json']);


  const view = useMemo(() => {
    if (res.state !== 'ok') return null;
    const [heroes, text, meta] = res.data;
    const pool = playableHeroes(heroes).sort((a, b) => a.heroId - b.heroId);
    return { pool, name: (x: Hero) => text[x.id]?.name ?? x.id, meta };
  }, [res]);

  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (!view) return <div className="boot" aria-busy="true" />;
  const { pool, name, meta } = view;
  const base = `/${lang.url}`;
  const date = new Intl.DateTimeFormat(lang.bcp47, { dateStyle: 'long' }).format(new Date(meta.extracted));

  return (
    <main className="home">
      <section className="home-head">
        <div className="home-copy">
          <h1 className="disp">Deadlock Companion</h1>
          <p className="home-sub">{s.unofficial}</p>
          <p className="home-lead">{h.lead}</p>
          <p className="home-facts">
            {fill(h.facts, { h: n(meta.counts.heroes), i: n(meta.counts.items), a: n(meta.counts.abilities), l: n(meta.counts.languages) })}{' '}
            {meta.buildId && <span className="home-src">{fill(h.source, { b: meta.buildId, d: date }).replace(/\.\.$/, '.')}</span>}
          </p>
          <nav className="home-links">
            <Link to={`${base}/heroes`}>{h.allHeroes}</Link>
            <Link to={`${base}/items`}>{h.shop}</Link>
            <Link to={`${base}/tiers`}>{more.tiersTab}</Link>
            <Link to={`${base}/map`}>{more.mapNav}</Link>
          </nav>
        </div>
        <div className="home-fan" aria-hidden="true" inert>
          {pool.slice(0, 3).map((x) => (
            <div className="home-fan-card" key={x.id}>
              <MiniArcanum hero={x} name={name(x)} lazy={false} />
            </div>
          ))}
        </div>
      </section>

      <HomeNow pool={pool} name={name} />

      <section className="home-spread">
        <h2 className="disp">
          <Link to={`${base}/heroes`}>{g('citadel_voicelines_heroes')}</Link>
        </h2>
        <ol className="spread spread-tight">
          {pool.map((x) => (
            <li key={x.id}>
              <MiniArcanum hero={x} name={name(x)} />
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
