// Rendu serveur pour le pre-rendu des pages (scripts/prerender.mjs). Construit par
//   vite build --config app/vite.config.ts --ssr src/entry-server.tsx
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';

export { seedJson, cachedJson, heroSlug, itemSlug, playableHeroes } from './lib/data';
export { LANGS } from './lib/lang';
export { parseRoute, routeData, routePath, headFor, headHtml, SITE_NAME } from './lib/seo';

/** HTML du contenu de <div id="root"> pour une adresse (donnees deja fournies par seedJson). */
export function render(pathname: string): string {
  return renderToString(
    <StaticRouter location={pathname}>
      <App />
    </StaticRouter>,
  );
}
