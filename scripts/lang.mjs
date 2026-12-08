// Textes du jeu par langue, fusionnes depuis resource/localization/citadel_*/.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseKV1 } from './kv.mjs';

// Dossier du jeu : DEADLOCK_DIR (serveur), sinon l'installation Steam du PC.
export const DEFAULT_LOC = join(process.env.DEADLOCK_DIR ?? 'F:/SteamLibrary/steamapps/common/Deadlock', 'game/citadel/resource/localization');

// Fichiers ignores : voix generees (65 000 lignes, inutiles au wiki).
const SKIP = new Set(['citadel_generated_vo']);

/** Langues reellement traduites : celles dont citadel_main_<lang>.txt n'est pas un fichier vide. */
export function listLanguages(locDir = DEFAULT_LOC) {
  return readdirSync(join(locDir, 'citadel_main'))
    .map((f) => /^citadel_main_(\w+)\.txt$/.exec(f))
    .filter((m) => m && statSync(join(locDir, 'citadel_main', m[0])).size > 1024)
    .map((m) => m[1])
    .sort((a, b) => (a === 'english' ? -1 : b === 'english' ? 1 : a.localeCompare(b)));
}

const cache = new Map();

/** Toutes les cles d'une langue : { cle: texte }. Les cles absentes ne sont PAS completees par l'anglais. */
export function loadLanguage(lang, locDir = DEFAULT_LOC) {
  const id = `${locDir}|${lang}`;
  if (cache.has(id)) return cache.get(id);
  const tokens = {};
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) { if (!SKIP.has(name)) walk(p); continue; }
      if (!name.endsWith(`_${lang}.txt`)) continue;
      Object.assign(tokens, parseKV1(readFileSync(p, 'utf8')).Tokens ?? {});
    }
  };
  walk(locDir);
  cache.set(id, tokens);
  return tokens;
}

/** Texte d'une cle dans une langue, avec repli sur l'anglais ; null si absent partout. */
export function text(lang, key, locDir = DEFAULT_LOC) {
  if (key == null) return null;
  const k = String(key).replace(/^#/, '');
  return loadLanguage(lang, locDir)[k] ?? loadLanguage('english', locDir)[k] ?? null;
}

export const hasLoc = (locDir = DEFAULT_LOC) => existsSync(locDir);
