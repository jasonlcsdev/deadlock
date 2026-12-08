import { createContext, useContext } from 'react';
import type { Lang } from './lang';
import type { Ui } from './data';
import { SITE, type SiteStrings } from '../i18n/site';
import { num } from './format';

export interface I18n {
  lang: Lang;
  /** Textes du jeu (data/i18n/<langue>/ui.json). */
  ui: Ui;
  /** Libelles ecrits pour le site. */
  s: SiteStrings;
  n: (v: number) => string;
  /** Libelle du jeu ; la cle sert de repli visible si le jeu ne la traduit pas. */
  g: (key: string) => string;
}

export const I18nContext = createContext<I18n | null>(null);

export function makeI18n(lang: Lang, ui: Ui): I18n {
  return {
    lang,
    ui,
    s: SITE[lang.game] ?? SITE.english,
    n: (v) => num(v, lang.bcp47),
    g: (key) => ui[key] ?? key,
  };
}

export function useI18n(): I18n {
  const v = useContext(I18nContext);
  if (!v) throw new Error('useI18n hors de I18nContext');
  return v;
}
