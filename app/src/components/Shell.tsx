import type { ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LANGS } from '../lib/lang';
import { useI18n } from '../lib/i18n';
import { MORE } from '../i18n/more';
import HeadSync from './HeadSync';

/** Bandeau outremer : nom du site, navigation, recherche, langue. */
export default function Shell({ children }: { children: ReactNode }) {
  const { lang, s, g } = useI18n();
  const nav = useNavigate();
  const loc = useLocation();
  const base = `/${lang.url}`;

  const switchLang = (url: string) => {
    const rest = loc.pathname.replace(/^\/[^/]+/, '');
    nav(`/${url}${rest}${loc.search}`);
  };

  const onSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q')?.toString().trim() ?? '';
    nav(`${base}/heroes${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  };

  return (
    <>
      <HeadSync />
      <header className="bar">
        <div className="bar-in">
          <Link className="logo" to={base}>
            <span className="logo-mark" aria-hidden="true">D</span>
            <span className="logo-name">Deadlock Companion</span>
            <small>{s.unofficial}</small>
          </Link>
          <nav className="nav" aria-label="Wiki">
            <NavLink to={`${base}/heroes`}>{g('citadel_voicelines_heroes')}</NavLink>
            <NavLink to={`${base}/compare`}>{(MORE[lang.game] ?? MORE.english).compare}</NavLink>
            <NavLink to={`${base}/items`}>{g('Citadel_Scoreboard_Items')}</NavLink>
            <NavLink to={`${base}/news`}>{g('menu_announcements')}</NavLink>
          </nav>
          <form className="search" role="search" onSubmit={onSearch}>
            <input
              name="q"
              type="search"
              placeholder={g('citadel_settings_search').trim()}
              aria-label={g('citadel_settings_search').replace(/…$/, '').trim()}
              defaultValue={new URLSearchParams(loc.search).get('q') ?? ''}
              key={loc.pathname}
            />
          </form>
          <label className="lang">
            <span className="sr">{g('citadel_settings_language').trim()}</span>
            <select value={lang.url} onChange={(e) => switchLang(e.target.value)}>
              {LANGS.map((l) => (
                <option key={l.url} value={l.url} lang={l.bcp47}>{l.endonym}</option>
              ))}
            </select>
          </label>
        </div>
      </header>
      <div id="main">{children}</div>
    </>
  );
}
