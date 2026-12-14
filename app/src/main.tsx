import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/big-shoulders-display/700';
import '@fontsource/big-shoulders-display/800';
import '@fontsource/big-shoulders-inline-display/800';
import '@fontsource-variable/archivo';
import '@fontsource/oswald/cyrillic-700';
import './styles.css';
import App from './App';
import { loadJson } from './lib/data';
import { preferredLang } from './lib/lang';
import { parseRoute, routeData } from './lib/seo';

// Les donnees de la page sont chargees avant le premier rendu : la page pre-rendue reste affichee
// jusqu'a ce que React la remplace par un rendu identique, sans ecran vide entre les deux.
// « / » affiche l'accueil dans la langue du navigateur (App.tsx) : on charge donc celui-la.
const route = parseRoute(location.pathname === '/' ? `/${preferredLang().url}` : location.pathname);
const ready = route ? Promise.all(routeData(route).map((u) => loadJson(u))).catch(() => undefined) : Promise.resolve();

ready.then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  );
});
