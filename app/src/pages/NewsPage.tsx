import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { URLS, useJsonAll, type NewsFile } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { bbcodeExcerpt, bbcodeToHtml } from '../lib/bbcode';
import { MORE } from '../i18n/more';
import './news.css';

export const steamUrl = (gid: string) => `https://steamcommunity.com/games/1422450/announcements/detail/${gid}`;

/** Annonces officielles de Valve (Steam) : liste, et une page par annonce (/news/<id>). */
export default function NewsPage() {
  const { id } = useParams();
  const i = useI18n();
  const { lang, g } = i;
  const m = MORE[lang.game] ?? MORE.english;
  const res = useJsonAll<[NewsFile]>([URLS.news]);
  const fmt = useMemo(() => new Intl.DateTimeFormat(lang.bcp47, { dateStyle: 'long', timeZone: 'UTC' }), [lang.bcp47]);
  const html = useMemo(() => {
    if (res.state !== 'ok' || !id) return '';
    const it = res.data[0].items.find((x) => x.gid === id);
    return it ? bbcodeToHtml(it.body) : '';
  }, [res, id]);

  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (res.state !== 'ok') return <div className="boot" aria-busy="true" />;
  const items = res.data[0].items;
  const base = `/${lang.url}/news`;
  const label = g('menu_announcements');

  if (id) {
    const it = items.find((x) => x.gid === id);
    if (!it) {
      return (
        <main className="page narrow">
          <p className="fatal">{m.allNews}</p>
          <Link to={base}>{label}</Link>
        </main>
      );
    }
    return (
      <>
        <nav className="crumb" aria-label="breadcrumb">
          <Link to={base}>{label}</Link>
          <span aria-hidden="true">/</span>
          <b aria-current="page">{it.title}</b>
        </nav>
        <main className="news-page">
          <article className="news-article">
            <header>
              <time dateTime={it.date.slice(0, 10)}>{fmt.format(new Date(it.date))}</time>
              <h1 className="disp">{it.title}</h1>
            </header>
            <div className="news-body" dangerouslySetInnerHTML={{ __html: html }} />
            <footer>
              <p>{m.newsSource}</p>
              <a className="btn" href={steamUrl(it.gid)} target="_blank" rel="noopener noreferrer">{m.readOnSteam}</a>
              <Link className="btn" to={base}>{m.allNews}</Link>
            </footer>
          </article>
        </main>
      </>
    );
  }

  return (
    <main className="news-page">
      <header className="news-head">
        <h1 className="disp">{label} <span className="count">{i.n(items.length)}</span></h1>
        <p>{m.newsLead}</p>
      </header>
      <ol className="news-list">
        {items.map((it) => (
          <li key={it.gid}>
            <Link to={`${base}/${it.gid}`}>
              <time dateTime={it.date.slice(0, 10)}>{fmt.format(new Date(it.date))}</time>
              <b>{it.title}</b>
              <span>{bbcodeExcerpt(it.body).replace(/^- /, '')}</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
