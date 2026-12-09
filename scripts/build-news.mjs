// Annonces officielles de Valve sur Steam (notes de patch, mises a jour) : data/news.json.
// Le fil Steam (ISteamNews) ne garde que les plus recentes : on fusionne avec ce qui est deja la, par identifiant,
// pour que l'historique ne se perde pas. Texte en BBCode, tel que publie (anglais seulement).
//   node scripts/build-news.mjs
// En cas d'erreur reseau, data/news.json reste intact (code de sortie 0 : la chaine continue avec l'existant).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const FILE = path.join(ROOT, 'data', 'news.json');
const APPID = 1422450;
const URL_ = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${APPID}&count=500&maxlength=0&feeds=steam_community_announcements`;

const old = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : { items: [] };
const byId = new Map(old.items.map((i) => [i.gid, i]));

let fetched = 0;
try {
  const res = await fetch(URL_, { signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const items = (await res.json()).appnews?.newsitems ?? [];
  for (const n of items) {
    if (!n.gid || !n.title || !n.contents) continue;
    byId.set(String(n.gid), {
      gid: String(n.gid),
      date: new Date(n.date * 1000).toISOString(),
      title: String(n.title).trim(),
      body: String(n.contents),
    });
    fetched++;
  }
} catch (e) {
  console.warn(`annonces Steam indisponibles (${e.message}) : data/news.json inchange`);
  process.exit(0);
}

const list = [...byId.values()].sort((a, b) => b.date.localeCompare(a.date) || b.gid.localeCompare(a.gid));
const out = JSON.stringify({ source: 'steam_community_announcements', appid: APPID, items: list }, null, 1) + '\n';
if (!fs.existsSync(FILE) || fs.readFileSync(FILE, 'utf8') !== out) fs.writeFileSync(FILE, out);
console.log(`annonces : ${list.length} (${fetched} lues sur Steam, ${list.length - old.items.length} nouvelles)`);
