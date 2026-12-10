import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LANGS } from '../lib/lang';
import { useI18n } from '../lib/i18n';
import { MORE } from '../i18n/more';
import HeadSync from './HeadSync';

const isDark = () => document.documentElement.dataset.theme === 'dark'
  || (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);

/** Bandeau outremer : nom du site, navigation, recherche, langue. */
export default function Shell({ children }: { children: ReactNode }) {
  const { lang, s, g } = useI18n();
  const nav = useNavigate();
  const loc = useLocation();
  const base = `/${lang.url}`;
  const m = MORE[lang.game] ?? MORE.english;
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(isDark()), []);
  const toggleTheme = () => {
    const next = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* stockage refuse : reglage valable pour la visite */ }
    setDark(next === 'dark');
  };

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
            <NavLink to={`${base}/compare`}>{m.compare}</NavLink>
            <NavLink to={`${base}/items`}>{g('Citadel_Scoreboard_Items')}</NavLink>
            <NavLink to={`${base}/stats`}>{m.statsNav}</NavLink>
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
          <button type="button" className="theme" onClick={toggleTheme} title={dark ? m.lightMode : m.darkMode} aria-label={dark ? m.lightMode : m.darkMode}>
            <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z" /></svg>
            <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M11 1h2v3h-2zM11 20h2v3h-2zM1 11h3v2H1zM20 11h3v2h-3zM4.2 5.6l1.4-1.4 2.1 2.1-1.4 1.4zM16.3 17.7l1.4-1.4 2.1 2.1-1.4 1.4zM4.2 18.4l2.1-2.1 1.4 1.4-2.1 2.1zM16.3 6.3l2.1-2.1 1.4 1.4-2.1 2.1z" /></svg>
          </button>
        </div>
      </header>
      <div id="main">{children}</div>
    </>
  );
}
