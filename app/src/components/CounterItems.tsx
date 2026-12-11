import { Link } from 'react-router-dom';
import { URLS, itemSlug, mediaUrl, pct, useOptionalJson, type CountersFile, type ImageRef } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { SourceNote, useMore } from './StatBits';
import './heroinsights.css';

/** Objets qui reussissent mieux que d'habitude contre un heros. */
export default function CounterItems({ heroId }: { heroId: number }) {
  const { lang, n } = useI18n();
  const m = useMore();
  const file = useOptionalJson<CountersFile>(URLS.statsCounters);
  const items = useOptionalJson<{ items: Record<string, { icon?: ImageRef }> }>(URLS.items);
  const text = useOptionalJson<Record<string, { name?: string }>>(URLS.itemText(lang.game));
  const rows = file?.heroes[String(heroId)];
  if (!file || !items || !text || !rows?.length) return null;
  const p = (x: number) => `${n(pct(x))} %`;

  return (
    <section className="pane hi">
      <h2><span className="disp">{m.countersTitle}</span></h2>
      <div className="hi-block">
        <ul className="hi-counters">
          {rows.map(([id, matches, wr, lift]) => items.items[id] && (
            <li key={id}>
              <Link to={`/${lang.url}/items/${itemSlug(id)}`}>
                <img src={mediaUrl(items.items[id].icon)} alt="" width={32} height={32} loading="lazy" decoding="async" />
                <span>{text[id]?.name ?? id}</span>
              </Link>
              <b className="up" title={m.vsUsual}>+{n(pct(lift))}</b>
              <small title={m.games.replace('{n}', n(matches))}>{p(wr)}</small>
            </li>
          ))}
        </ul>
        <p className="hi-help">{m.countersNote}</p>
      </div>
      <SourceNote file={file} />
    </section>
  );
}
