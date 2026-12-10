import type { ReactNode } from 'react';
import { type Grade } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { MORE, type MoreStrings } from '../i18n/more';

export const useMore = (): MoreStrings => MORE[useI18n().lang.game] ?? MORE.english;

const GRADE_LABEL: Record<Grade, keyof MoreStrings> = {
  clearly_better: 'gradeClearlyBetter', better: 'gradeBetter', unclear: 'gradeUnclear', worse: 'gradeWorse', clearly_worse: 'gradeClearlyWorse',
};

/** Impact d'un objet (points de victoire gagnes face a des achats comparables) et sa note. */
export function Impact({ wpa, grade, bare }: { wpa: number | null | undefined; grade: Grade | null | undefined; bare?: boolean }) {
  const { n } = useI18n();
  const m = useMore();
  if (wpa == null || !grade) return <span className="grade g-none">–</span>;
  const v = `${wpa > 0 ? '+' : ''}${n(Math.round(wpa * 10) / 10)}`;
  return (
    <span className={`grade g-${grade}`} title={m[GRADE_LABEL[grade]]}>
      <b>{v}</b>{!bare && <small>{m[GRADE_LABEL[grade]]}</small>}
    </span>
  );
}

/** « Parties classees des 30 derniers jours : un echantillon collecte par deadlock-api.com... Mis a jour le ... » */
export function SourceNote({ file, extra }: { file: { source: string; url: string; fetchedAt: string }; extra?: ReactNode }) {
  const { lang } = useI18n();
  const m = useMore();
  const date = new Intl.DateTimeFormat(lang.bcp47, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(file.fetchedAt));
  const note = m.statsNote.split(/(\{src\}|\{date\})/).map((part, k) =>
    part === '{src}' ? <a key={k} href={file.url} rel="noopener">{file.source}</a> : part === '{date}' ? date : part);
  return <p className="ms-note">{note}{extra}</p>;
}
