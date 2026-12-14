// Pre-rendu du site : une page HTML complete par adresse et par langue (contenu, titre, description, canonical,
// hreflang, Open Graph, JSON-LD), puis sitemap.xml (un sitemap par langue), robots.txt et 404.html.
// Lance apres les deux constructions Vite (voir "npm run build"). Adresse publique : SITE_URL, sinon https://deadlock.jlcs.dev.
//   SITE_URL=https://exemple.org node scripts/prerender.mjs
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const DIST = path.join(ROOT, 'dist');
const SITE_URL = (process.env.SITE_URL || 'https://deadlock.jlcs.dev').replace(/\/+$/, '');
if (!/^https?:\/\/[^/]+$/.test(SITE_URL)) {
  console.error('SITE_URL manquant ou invalide (ex. SITE_URL=https://deadlock.exemple.org) : rien n\'est pre-rendu.');
  process.exit(1);
}

const ssr = await import(pathToFileURL(path.join(ROOT, 'dist-ssr', 'entry-server.mjs')).href);
const { render, seedJson, cachedJson, parseRoute, routeData, routePath, headFor, headHtml, LANGS, heroSlug, itemSlug, playableHeroes } = ssr;

/** Adresse d'un fichier de donnees -> fichier sur disque (/data/... et /media/...). */
function seed(url) {
  if (cachedJson(url) !== undefined) return;
  const file = path.join(ROOT, url.replace(/^\//, ''));
  if (!fs.existsSync(file)) throw new Error(`fichier manquant pour ${url} : ${file}`);
  seedJson(url, JSON.parse(fs.readFileSync(file, 'utf8')));
}

const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>') || !/<title>.*<\/title>/.test(template)) {
  throw new Error('dist/index.html inattendu : <div id="root"></div> ou <title> introuvable');
}

const heroes = playableHeroes(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/heroes.json'), 'utf8')));
const news = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/news.json'), 'utf8')).items.map((n) => n.gid);
const items = Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/items.json'), 'utf8')).items);
const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/meta.json'), 'utf8'));
const lastmod = (meta.extracted ?? new Date().toISOString()).slice(0, 10);

const paths = [];
for (const l of LANGS) {
  const b = `/${l.url}`;
  paths.push(b, `${b}/heroes`, `${b}/compare`, `${b}/stats`, `${b}/tiers`, `${b}/map`, `${b}/items`);
  for (const h of heroes) paths.push(`${b}/heroes/${heroSlug(h)}`);
  for (const id of items) paths.push(`${b}/items/${itemSlug(id)}`);
  paths.push(`${b}/news`);
  for (const gid of news) paths.push(`${b}/news/${gid}`);
}

const byLang = new Map(LANGS.map((l) => [l.url, []]));
let bytes = 0;
const t0 = Date.now();
for (const p of paths) {
  const route = parseRoute(p);
  if (!route) throw new Error(`adresse non reconnue : ${p}`);
  for (const u of routeData(route)) seed(u);
  const head = headFor(route, cachedJson, SITE_URL);
  if (!head) throw new Error(`pas de balises pour ${p}`);
  const body = render(p);
  // Une page vide (chargement, erreur) ne doit jamais partir en ligne.
  if (/aria-busy="true"|class="fatal"/.test(body) || body.length < 500) throw new Error(`rendu vide ou en erreur : ${p}`);
  const html = template
    .replace('<html lang="en">', `<html lang="${head.lang.bcp47}">`)
    .replace(/<title>.*<\/title>/, () => headHtml(head, SITE_URL))
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  const out = path.join(DIST, ...p.split('/').filter(Boolean), 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  bytes += html.length;
  byLang.get(route.lang.url).push({ route, path: p });
}

// sitemaps : un par langue, chaque adresse avec ses equivalents dans les autres langues
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
fs.mkdirSync(path.join(DIST, 'sitemaps'), { recursive: true });
for (const [url, list] of byLang) {
  const rows = list.map(({ route, path: p }) => {
    const alts = LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l.bcp47}" href="${xmlEsc(SITE_URL + routePath(route, l))}"/>`);
    alts.push(`<xhtml:link rel="alternate" hreflang="x-default" href="${xmlEsc(SITE_URL + routePath(route, LANGS.find((l) => l.url === 'en')))}"/>`);
    return `<url><loc>${xmlEsc(SITE_URL + p)}</loc><lastmod>${lastmod}</lastmod>${alts.join('')}</url>`;
  });
  fs.writeFileSync(path.join(DIST, 'sitemaps', `${url}.xml`),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join('\n')}\n</urlset>\n`);
}
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...byLang.keys()].map((u) => `<sitemap><loc>${SITE_URL}/sitemaps/${u}.xml</loc><lastmod>${lastmod}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>\n`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

// « / » : le meme contenu que l'accueil anglais, canonical vers /en. Sans lui, un robot n'y trouve ni texte ni lien.
// Le visiteur part vers sa langue (App.tsx) ; s'il n'est pas anglophone, on retire l'anglais pour qu'il ne clignote pas.
fs.writeFileSync(path.join(DIST, 'index.html'), fs.readFileSync(path.join(DIST, 'en', 'index.html'), 'utf8')
  .replace('</body>', () => "<script>if(!/^en/i.test(navigator.language))document.getElementById('root').textContent=''</script>\n</body>"));

// 404 : l'application seule (elle renvoie vers l'accueil), jamais indexee
fs.writeFileSync(path.join(DIST, '404.html'),
  template.replace(/<title>.*<\/title>/, '<title>404 · Deadlock Companion</title>\n<meta name="robots" content="noindex">'));

console.log(`pre-rendu : ${paths.length} pages, ${(bytes / 1e6).toFixed(1)} Mo, ${((Date.now() - t0) / 1000).toFixed(1)} s ; sitemaps : ${byLang.size} langues`);
