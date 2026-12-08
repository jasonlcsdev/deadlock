// Langues du jeu : nom du dossier data/i18n, code dans l'URL, code BCP 47, nom dans la langue elle-meme.
export interface Lang {
  game: string;
  url: string;
  bcp47: string;
  endonym: string;
}

export const LANGS: Lang[] = [
  { game: 'english', url: 'en', bcp47: 'en', endonym: 'English' },
  { game: 'french', url: 'fr', bcp47: 'fr', endonym: 'Français' },
  { game: 'german', url: 'de', bcp47: 'de', endonym: 'Deutsch' },
  { game: 'spanish', url: 'es', bcp47: 'es', endonym: 'Español (España)' },
  { game: 'latam', url: 'es-419', bcp47: 'es-419', endonym: 'Español (Latinoamérica)' },
  { game: 'brazilian', url: 'pt-br', bcp47: 'pt-BR', endonym: 'Português (Brasil)' },
  { game: 'italian', url: 'it', bcp47: 'it', endonym: 'Italiano' },
  { game: 'polish', url: 'pl', bcp47: 'pl', endonym: 'Polski' },
  { game: 'czech', url: 'cs', bcp47: 'cs', endonym: 'Čeština' },
  { game: 'turkish', url: 'tr', bcp47: 'tr', endonym: 'Türkçe' },
  { game: 'indonesian', url: 'id', bcp47: 'id', endonym: 'Bahasa Indonesia' },
  { game: 'russian', url: 'ru', bcp47: 'ru', endonym: 'Русский' },
  { game: 'ukrainian', url: 'uk', bcp47: 'uk', endonym: 'Українська' },
  { game: 'japanese', url: 'ja', bcp47: 'ja', endonym: '日本語' },
  { game: 'koreana', url: 'ko', bcp47: 'ko', endonym: '한국어' },
  { game: 'schinese', url: 'zh-hans', bcp47: 'zh-Hans', endonym: '简体中文' },
  { game: 'thai', url: 'th', bcp47: 'th', endonym: 'ไทย' },
];

export const DEFAULT_LANG = LANGS[0];

export function langFromUrl(code: string | undefined): Lang | undefined {
  return LANGS.find((l) => l.url === code?.toLowerCase());
}

/** Langue du navigateur parmi celles du jeu, sinon l'anglais. */
export function preferredLang(): Lang {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const t = tag.toLowerCase();
    const exact = LANGS.find((l) => l.bcp47.toLowerCase() === t);
    if (exact) return exact;
    if (t.startsWith('es-') && t !== 'es-es') return LANGS.find((l) => l.url === 'es-419')!;
    if (t.startsWith('pt')) return LANGS.find((l) => l.url === 'pt-br')!;
    if (t.startsWith('zh')) return LANGS.find((l) => l.url === 'zh-hans')!;
    const base = LANGS.find((l) => l.bcp47.split('-')[0] === t.split('-')[0]);
    if (base) return base;
  }
  return DEFAULT_LANG;
}
