import { useState } from 'react';
import { Link } from 'react-router-dom';
import { URLS, useOptionalJson, type HistoryFile } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { useMore } from './StatBits';
import './history.css';

const SHOWN = 6;

/** Ce que les notes de patch de Valve disent d'un heros ou d'un objet, du plus recent au plus ancien. */
export default function PatchHistory({ kind, id }: { kind: 'heroes' | 'items'; id: string }) {
  const { lang } = useI18n();
  const m = useMore();
  const file = useOptionalJson<HistoryFile>(URLS.history);
  const [all, setAll] = useState(false);
  const entries = file?.[kind][id];
  if (!file || !entries?.length) return null;
  const patch = new Map(file.patches.map((p) => [p.gid, p]));
  const date = new Intl.DateTimeFormat(lang.bcp47, { dateStyle: 'medium', timeZone: 'UTC' });

  return (
    <section className="pane ph">
      <h2><span className="disp">{m.patchHistory}</span><small>{m.patchNoteEn}</small></h2>
      {entries.slice(0, all ? entries.length : SHOWN).map(([gid, lines], k) => {
        const p = patch.get(gid);
        if (!p) return null;
        return (
          <details key={gid} open={k === 0}>
            <summary>
              <time dateTime={p.date}>{date.format(new Date(p.date))}</time>
              <span lang="en">{p.title}</span>
              <b>{lines.length}</b>
            </summary>
            <ul lang="en">{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
            <p><Link to={`/${lang.url}/news/${gid}`}>{m.fullNotes} →</Link></p>
          </details>
        );
      })}
      {!all && entries.length > SHOWN && (
        <button type="button" className="btn ph-more" onClick={() => setAll(true)}>{m.showAll} ({entries.length})</button>
      )}
    </section>
  );
}
