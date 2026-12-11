// Referencement : pour chaque adresse du site, les donnees a charger et les balises de <head> (titre, description,
// canonical, hreflang, Open Graph, JSON-LD). Fonctions pures, partagees par le pre-rendu (scripts/prerender.mjs)
// et par le navigateur (components/HeadSync.tsx) : les deux ecrivent les memes balises.
import { renderDescription } from '../../../scripts/render-desc.mjs';
import { LANGS, langFromUrl, type Lang } from './lang';
import {
  URLS, heroSlug, itemIdFromSlug, mediaUrl, playableHeroes,
  type Hero, type HeroText, type ImageRef, type NewsFile, type PropLabel, type Ui,
} from './data';
import { num, plain } from './format';
import { SITE, fill } from '../i18n/site';
import { HOME } from '../i18n/home';
import { SHOP } from '../i18n/shop';
import { MORE } from '../i18n/more';
import { bbcodeExcerpt } from './bbcode';

export const SITE_NAME = 'Deadlock Companion';

export type Route =
  | { kind: 'home'; lang: Lang }
  | { kind: 'heroes'; lang: Lang }
  | { kind: 'compare'; lang: Lang }
  | { kind: 'stats'; lang: Lang }
  | { kind: 'tiers'; lang: Lang }
  | { kind: 'map'; lang: Lang }
  | { kind: 'news'; lang: Lang }
  | { kind: 'newsItem'; lang: Lang; slug: string }
  | { kind: 'hero'; lang: Lang; slug: string }
  | { kind: 'items'; lang: Lang }
  | { kind: 'item'; lang: Lang; slug: string };

/** Adresse -> page du site (null : adresse inconnue). */
export function parseRoute(pathname: string): Route | null {
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const lang = langFromUrl(parts[0]);
  if (!lang) return null;
  const [, section, slug, extra] = parts;
  if (extra !== undefined) return null;
  if (!section) return { kind: 'home', lang };
  if (section === 'compare') return slug ? null : { kind: 'compare', lang };
  if (section === 'stats') return slug ? null : { kind: 'stats', lang };
  if (section === 'tiers') return slug ? null : { kind: 'tiers', lang };
  if (section === 'map') return slug ? null : { kind: 'map', lang };
  if (section === 'news') return slug ? { kind: 'newsItem', lang, slug } : { kind: 'news', lang };
  if (section === 'heroes') return slug ? { kind: 'hero', lang, slug } : { kind: 'heroes', lang };
  if (section === 'items') return slug ? { kind: 'item', lang, slug } : { kind: 'items', lang };
  return null;
}

/** Chemin canonique d'une page (sans barre finale ni parametres). */
export function routePath(r: Route, lang: Lang = r.lang): string {
  const base = `/${lang.url}`;
  switch (r.kind) {
    case 'home': return base;
    case 'heroes': return `${base}/heroes`;
    case 'compare': return `${base}/compare`;
    case 'stats': return `${base}/stats`;
    case 'tiers': return `${base}/tiers`;
    case 'map': return `${base}/map`;
    case 'news': return `${base}/news`;
    case 'newsItem': return `${base}/news/${r.slug}`;
    case 'hero': return `${base}/heroes/${r.slug}`;
    case 'items': return `${base}/items`;
    case 'item': return `${base}/items/${r.slug}`;
  }
}

/** Fichiers JSON dont la page a besoin (memes adresses que celles des composants). */
export function routeData(r: Route): string[] {
  const g = r.lang.game;
  const ui = URLS.ui(g);
  switch (r.kind) {
    case 'home': return [ui, URLS.heroes, URLS.heroText(g), URLS.meta, URLS.stats, URLS.statsHeroes, URLS.statsGame, URLS.home, URLS.search(g)];
    case 'tiers': return [ui, URLS.heroes, URLS.heroText(g), URLS.statsHeroes, URLS.statsGame];
    case 'map': return [ui, URLS.map];
    case 'heroes':
    case 'compare': return [ui, URLS.heroes, URLS.heroText(g), URLS.stats];
    case 'hero': return [ui, URLS.heroes, URLS.abilities, URLS.models, URLS.heroText(g), URLS.abilityText(g), URLS.stats, URLS.statsHeroes, URLS.statsGame, URLS.items, URLS.itemText(g), URLS.statsTrends, URLS.statsCounters, URLS.history];
    case 'stats': return [ui, URLS.heroes, URLS.heroText(g), URLS.items, URLS.itemText(g), URLS.stats, URLS.statsItems, URLS.statsGame];
    case 'news':
    case 'newsItem': return [ui, URLS.news];
    case 'items':
    case 'item': return [ui, URLS.items, URLS.itemText(g), URLS.statsItems, URLS.history];
  }
}

export interface Head {
  lang: Lang;
  title: string;
  description: string;
  /** Chemin canonique ; les alternatives de langue s'en deduisent. */
  path: string;
  alternates: { hreflang: string; path: string }[];
  /** Chemin d'image (/media/...) ou null. */
  image: string | null;
  jsonLd: unknown[];
}

type Get = <T>(url: string) => T | undefined;

interface ItemLite {
  id: string;
  slot: string;
  tier: number;
  cost: number;
  icon?: ImageRef;
  properties: Record<string, { value?: number | string | null }>;
}
interface ItemTextLite { name?: string; desc?: string; labels?: Record<string, PropLabel> }

/** Description de 160 signes au plus, coupee sur un mot (ou un caractere pour les ecritures sans espaces). */
export function clip(text: string, max = 158): string {
  const flat = plain(text).replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:·–—-]+$/, '')}…`;
}

/** Deux-points selon la typographie de la langue. */
const colon = (l: Lang) => (l.url === 'fr' ? ' : ' : /^(ja|zh)/.test(l.url) ? '：' : ': ');

/** Phrase terminee selon l'ecriture : point latin, point ideographique, ou espace (thai). */
const sentenceIn = (l: Lang) => (s: string) => {
  const t = s.trim();
  if (/[.!?。！？]$/.test(t)) return t;
  return /^(ja|zh)/.test(l.url) ? `${t}。` : l.url === 'th' ? t : `${t}.`;
};

/**
 * Balises d'une page, ou null si l'adresse n'existe pas (heros ou objet inconnu) ou si les donnees manquent.
 * `get` lit un fichier deja charge (cache du navigateur ou fichier lu sur disque au pre-rendu).
 */
export function headFor(r: Route, get: Get, siteUrl: string): Head | null {
  const { lang } = r;
  const cl = colon(lang);
  const sentence = sentenceIn(lang);
  const ui = get<Ui>(URLS.ui(lang.game));
  if (!ui) return null;
  const g = (k: string) => (ui[k] ?? '').trim();
  const s = SITE[lang.game] ?? SITE.english;
  const n = (v: number) => num(v, lang.bcp47);
  const heroesWord = g('citadel_voicelines_heroes');
  const itemsWord = g('Citadel_Scoreboard_Items');
  const home = { name: SITE_NAME, path: routePath({ kind: 'home', lang }) };
  const crumbs = (list: { name: string; path: string }[]) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: siteUrl + c.path })),
  });
  const base = { lang, path: routePath(r), alternates: alternates(r), image: null as string | null, jsonLd: [] as unknown[] };

  if (r.kind === 'home') {
    const heroes = get<Hero[]>(URLS.heroes);
    const meta = get<{ counts: { heroes: number; items: number; abilities: number; languages: number } }>(URLS.meta);
    if (!heroes || !meta) return null;
    const h = HOME[lang.game] ?? HOME.english;
    const c = meta.counts;
    const first = playableHeroes(heroes).sort((a, b) => a.heroId - b.heroId)[0];
    return {
      ...base,
      title: `${SITE_NAME} · ${s.unofficial}`,
      description: clip(`${h.lead} ${fill(h.facts, { h: n(c.heroes), i: n(c.items), a: n(c.abilities), l: n(c.languages) })}`),
      image: first ? mediaUrl(first.images.card) ?? null : null,
      jsonLd: [{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: siteUrl + base.path,
        inLanguage: lang.bcp47,
        description: h.lead,
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${siteUrl}/${lang.url}/heroes?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      }],
    };
  }

  if (r.kind === 'heroes' || r.kind === 'hero' || r.kind === 'compare') {
    const heroes = get<Hero[]>(URLS.heroes);
    const text = get<Record<string, HeroText>>(URLS.heroText(lang.game));
    if (!heroes || !text) return null;
    const pool = playableHeroes(heroes).sort((a, b) => a.heroId - b.heroId);
    const name = (h: Hero) => text[h.id]?.name ?? h.id;
    const listPath = routePath({ kind: 'heroes', lang });
    if (r.kind === 'compare') {
      const m = MORE[lang.game] ?? MORE.english;
      const cols = ['StatDesc_MaxHealth', 'StatDesc_DPS', 'StatDesc_BulletDamage', 'StatDesc_ClipSizeBonus', 'StatDesc_RunSpeed', 'StatDesc_BulletSpeed']
        .map(g).filter(Boolean).join(', ');
      return {
        ...base,
        title: `${m.compareTitle} · ${SITE_NAME}`,
        description: clip(`${m.compareLead} ${sentence(cols)}`),
        image: pool[0] ? mediaUrl(pool[0].images.card) ?? null : null,
        jsonLd: [crumbs([home, { name: heroesWord, path: listPath }, { name: m.compareTitle, path: base.path }])],
      };
    }
    if (r.kind === 'heroes') {
      return {
        ...base,
        title: `${heroesWord} · ${SITE_NAME}`,
        description: clip(`${heroesWord} (${n(pool.length)})${cl}${pool.map(name).join(', ')}`),
        image: pool[0] ? mediaUrl(pool[0].images.card) ?? null : null,
        jsonLd: [crumbs([home, { name: heroesWord, path: listPath }])],
      };
    }
    const hero = pool.find((h) => heroSlug(h) === r.slug);
    if (!hero) return null;
    const t = text[hero.id] ?? {};
    const st = hero.startingStats;
    const stats = [
      [g('StatDesc_MaxHealth'), st.maxHealth],
      [g('StatDesc_DPS'), hero.weapon?.dps],
      [g('StatDesc_BulletDamage'), hero.weapon?.bulletDamage],
      [g('StatDesc_ClipSizeBonus'), hero.weapon?.clipSize],
      [g('StatDesc_RunSpeed'), st.maxMoveSpeed],
    ].filter(([l, v]) => l && typeof v === 'number').map(([l, v]) => `${l} ${n(v as number)}`).join(', ');
    // Role et style de jeu du jeu ; a defaut (heros recents sans ces textes), les statistiques.
    const lead = [t.role, t.playstyle].filter(Boolean).map((x) => sentence(plain(x!))).join(' ');
    return {
      ...base,
      title: `${name(hero)} · ${heroesWord} · ${SITE_NAME}`,
      description: clip(lead ? `${name(hero)}${cl}${lead}` : `${name(hero)}${cl}${stats}.`),
      image: mediaUrl(hero.images.card) ?? null,
      jsonLd: [crumbs([home, { name: heroesWord, path: listPath }, { name: name(hero), path: base.path }])],
    };
  }

  if (r.kind === 'tiers' || r.kind === 'map') {
    const m = MORE[lang.game] ?? MORE.english;
    const [title, lead] = r.kind === 'tiers' ? [m.tiersTab, m.tierLead] : [m.mapNav, m.mapLead];
    return {
      ...base,
      title: `${title} · ${SITE_NAME}`,
      description: clip(lead),
      jsonLd: [crumbs([home, { name: title, path: base.path }])],
    };
  }

  if (r.kind === 'stats') {
    const m = MORE[lang.game] ?? MORE.english;
    return {
      ...base,
      title: `${m.statsTitle} · ${SITE_NAME}`,
      description: clip(m.statsLead),
      jsonLd: [crumbs([home, { name: m.statsTitle, path: base.path }])],
    };
  }

  if (r.kind === 'news' || r.kind === 'newsItem') {
    const news = get<NewsFile>(URLS.news);
    if (!news) return null;
    const m = MORE[lang.game] ?? MORE.english;
    const label = g('menu_announcements') || m.allNews;
    const listPath = routePath({ kind: 'news', lang });
    if (r.kind === 'news') {
      return {
        ...base,
        title: `${label} · ${SITE_NAME}`,
        description: clip(`${m.newsLead} ${news.items.slice(0, 3).map((x) => x.title).join(' · ')}`),
        jsonLd: [crumbs([home, { name: label, path: listPath }])],
      };
    }
    const it = news.items.find((x) => x.gid === r.slug);
    if (!it) return null;
    return {
      ...base,
      title: `${it.title} · ${label} · ${SITE_NAME}`,
      description: clip(`${it.title}${cl}${bbcodeExcerpt(it.body, 240).replace(/^- /, '')}`),
      jsonLd: [
        crumbs([home, { name: label, path: listPath }, { name: it.title, path: base.path }]),
        {
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: it.title,
          datePublished: it.date,
          inLanguage: 'en',
          publisher: { '@type': 'Organization', name: 'Valve' },
          mainEntityOfPage: siteUrl + base.path,
        },
      ],
    };
  }

  // objets
  const data = get<{ items: Record<string, ItemLite> }>(URLS.items);
  const text = get<Record<string, ItemTextLite>>(URLS.itemText(lang.game));
  if (!data || !text) return null;
  const items = Object.values(data.items);
  const listPath = routePath({ kind: 'items', lang });
  const tabs = ['Citadel_Shop_NavTab_WeaponItems', 'Citadel_Shop_NavTab_VitalityItems', 'Citadel_Shop_NavTab_SpiritItems'].map(g).filter(Boolean);
  if (r.kind === 'items') {
    const names = items.slice().sort((a, b) => a.tier - b.tier || a.cost - b.cost).map((it) => text[it.id]?.name).filter(Boolean);
    return {
      ...base,
      title: `${itemsWord} · ${SITE_NAME}`,
      description: clip(`${itemsWord} (${n(items.length)})${cl}${tabs.join(', ')}. ${names.join(', ')}`),
      jsonLd: [crumbs([home, { name: itemsWord, path: listPath }])],
    };
  }
  const item = data.items[itemIdFromSlug(r.slug)];
  if (!item) return null;
  const it = text[item.id] ?? {};
  const nm = it.name ?? item.id;
  const tier = g(`item_info_tier_tier${item.tier}`) || fill((SHOP[lang.game] ?? SHOP.english).tier, { n: item.tier });
  const souls = g('Citadel_Hero_Stats_Souls');
  const props: Record<string, { value: string | number }> = {};
  for (const [k, p] of Object.entries(item.properties ?? {})) {
    if (typeof p.value === 'number') props[k] = { value: n(p.value) };
    else if (p.value != null) props[k] = { value: p.value };
  }
  const desc = it.desc ? plain(renderDescription(it.desc, props, { tokens: ui })) : '';
  const stats = Object.entries(item.properties ?? {})
    .filter(([k, p]) => typeof p.value === 'number' && p.value !== 0 && it.labels?.[k]?.label)
    .slice(0, 4)
    .map(([k, p]) => {
      const lab = it.labels![k];
      const v = p.value as number;
      return `${lab.label} ${(lab.prefix ?? '').replace('{s:sign}', v < 0 ? '' : '+')}${n(v)}${lab.postfix ?? ''}`;
    })
    .join(', ');
  return {
    ...base,
    title: `${nm} · ${itemsWord} · ${SITE_NAME}`,
    description: clip(`${nm} (${tier}, ${n(item.cost)} ${souls})${cl}${desc ? sentence(desc) : ''} ${stats}`.trim()),
    image: mediaUrl(item.icon) ?? null,
    jsonLd: [crumbs([home, { name: itemsWord, path: listPath }, { name: nm, path: base.path }])],
  };
}

/** La meme page dans chaque langue, plus x-default (anglais). */
export function alternates(r: Route): { hreflang: string; path: string }[] {
  const en = LANGS.find((l) => l.url === 'en')!;
  return [
    ...LANGS.map((l) => ({ hreflang: l.bcp47, path: routePath(r, l) })),
    { hreflang: 'x-default', path: routePath(r, en) },
  ];
}

export const esc = (s: unknown): string =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** JSON-LD sans risque de fermer la balise <script>. */
export const jsonLdText = (data: unknown): string =>
  JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

/** Balises <head> d'une page, en HTML (pre-rendu). */
export function headHtml(h: Head, siteUrl: string): string {
  const abs = (p: string) => siteUrl + p;
  const og = h.lang.bcp47.replace('-', '_');
  const lines = [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}">`,
    `<link rel="canonical" href="${esc(abs(h.path))}">`,
    ...h.alternates.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${esc(abs(a.path))}">`),
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(h.title)}">`,
    `<meta property="og:description" content="${esc(h.description)}">`,
    `<meta property="og:url" content="${esc(abs(h.path))}">`,
    `<meta property="og:locale" content="${og}">`,
    `<meta name="twitter:card" content="${h.image ? 'summary_large_image' : 'summary'}">`,
    ...(h.image ? [`<meta property="og:image" content="${esc(abs(h.image))}">`] : []),
    ...h.jsonLd.map((d) => `<script type="application/ld+json">${jsonLdText(d)}</script>`),
  ];
  // data-h : balises gerees par le site (le navigateur les remplace a chaque page, sans doublon).
  return lines.map((l) => l.replace(/^<(meta|link|script)\b/, '<$1 data-h')).join('\n');
}
