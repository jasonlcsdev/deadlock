import { useEffect, useMemo } from 'react';
import { Navigate, Outlet, Route, Routes, useParams } from 'react-router-dom';
import { langFromUrl, preferredLang } from './lib/lang';
import { URLS, useJsonAll, type Ui } from './lib/data';
import { I18nContext, makeI18n } from './lib/i18n';
import Shell from './components/Shell';
import HeroesPage from './pages/HeroesPage';
import HeroPage from './pages/HeroPage';
import TiersPage from './pages/TiersPage';
import MapPage from './pages/MapPage';
import StatsPage from './pages/StatsPage';
import ComparePage from './pages/ComparePage';
import NewsPage from './pages/NewsPage';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';

function LangLayout() {
  const { lang: code } = useParams();
  const lang = langFromUrl(code);
  const res = useJsonAll<[Ui]>(lang ? [URLS.ui(lang.game)] : []);
  const i18n = useMemo(() => (lang && res.state === 'ok' ? makeI18n(lang, res.data[0]) : null), [lang, res]);

  useEffect(() => {
    if (lang) document.documentElement.lang = lang.bcp47;
  }, [lang]);

  if (!lang) return <Navigate to={`/${preferredLang().url}`} replace />;
  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (!i18n) return <div className="boot" aria-busy="true" />;
  return (
    <I18nContext.Provider value={i18n}>
      <Shell>
        <Outlet />
      </Shell>
    </I18nContext.Provider>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/${preferredLang().url}`} replace />} />
      <Route path="/:lang" element={<LangLayout />}>
        <Route index element={<HomePage />} />
        <Route path="heroes" element={<HeroesPage />} />
        <Route path="heroes/:slug" element={<HeroPage />} />
        <Route path="compare" element={<ComparePage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route path="tiers" element={<TiersPage />} />
        <Route path="map" element={<MapPage />} />
        <Route path="news" element={<NewsPage />} />
        <Route path="news/:id" element={<NewsPage />} />
        <Route path="items" element={<ShopPage />} />
        <Route path="items/:id" element={<ShopPage />} />
        <Route path="*" element={<Navigate to="." replace />} />
      </Route>
    </Routes>
  );
}
