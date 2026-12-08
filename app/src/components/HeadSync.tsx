import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { cachedJson, useJsonAll } from '../lib/data';
import { headFor, headHtml, parseRoute, routeData } from '../lib/seo';

/** Adresse publique du site (canonical, hreflang) : VITE_SITE_URL a la construction, sinon l'origine de la page. */
export const siteUrl = (): string =>
  ((import.meta.env.VITE_SITE_URL as string | undefined) || (typeof location !== 'undefined' ? location.origin : '')).replace(/\/+$/, '');

/**
 * Tient a jour les balises de <head> en navigation dans le site : memes balises que le pre-rendu
 * (lib/seo.ts), remplacees en place (attribut data-h) pour ne jamais s'empiler.
 */
export default function HeadSync() {
  const { pathname } = useLocation();
  const route = parseRoute(pathname);
  const res = useJsonAll<unknown[]>(route ? routeData(route) : []);

  useEffect(() => {
    if (!route || res.state !== 'ok') return;
    const url = siteUrl();
    const head = headFor(route, cachedJson, url);
    if (!head) return;
    document.title = head.title;
    document.head.querySelectorAll('[data-h]').forEach((el) => el.remove());
    const tpl = document.createElement('template');
    tpl.innerHTML = headHtml(head, url).replace(/<title>.*?<\/title>\n?/, '');
    document.head.append(tpl.content);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, res.state]);

  return null;
}
