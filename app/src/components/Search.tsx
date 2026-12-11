import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { URLS, loadJson, mediaUrl } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { MORE } from '../i18n/more';
import './search.css';

/** [genre : heros, capacite, objet ; adresse ; nom ; image ; emplacement de la capacite] */
type Entry = ['h' | 'a' | 'i', string, string, string | null, number?];

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const PER_KIND = 5;

/** Recherche globale : heros, objets et capacites. L'index n'est charge que quand on s'en sert. */
export default function Search() {
  const { lang, g } = useI18n();
  const m = MORE[lang.game] ?? MORE.english;
  const nav = useNavigate();
  const loc = useLocation();
  const base = `/${lang.url}`;
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [index, setIndex] = useState<{ game: string; list: Entry[] } | null>(null);
  const box = useRef<HTMLFormElement>(null);

  const load = () => {
    if (index?.game === lang.game) return;
    loadJson<Entry[]>(URLS.search(lang.game)).then((list) => setIndex({ game: lang.game, list })).catch(() => undefined);
  };
  useEffect(() => { setOpen(false); setQ(''); }, [loc.pathname]);
  useEffect(() => { if (open) load(); }, [lang.game]); // eslint-disable-line react-hooks/exhaustive-deps

  const words = fold(q.trim()).split(/\s+/).filter(Boolean);
  const hits = !words.length || index?.game !== lang.game ? [] : (['h', 'i', 'a'] as const).flatMap((kind) =>
    index.list
      .filter((e) => e[0] === kind && words.every((w) => fold(e[2]).includes(w)))
      // les noms qui commencent par la saisie d'abord
      .sort((a, b) => Number(fold(b[2]).startsWith(words[0])) - Number(fold(a[2]).startsWith(words[0])) || a[2].localeCompare(b[2], lang.bcp47))
      .slice(0, PER_KIND));
  const KIND = { h: g('citadel_voicelines_heroes'), i: g('Citadel_Scoreboard_Items'), a: g('Citadel_BuildTagPicker_Abilities') };
  const href = (e: Entry) => (e[0] === 'i' ? `${base}/items/${e[1]}` : `${base}/heroes/${e[1]}${e[0] === 'a' ? `?a=${e[4]}` : ''}`);
  const go = (e: Entry) => {
    setOpen(false);
    setQ('');
    (document.activeElement as HTMLElement | null)?.blur();
    nav(href(e));
  };
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (hits[active]) go(hits[active]);
    else { setOpen(false); nav(`${base}/heroes${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`); }
  };
  const onKey = (ev: React.KeyboardEvent) => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      setOpen(true);
      if (hits.length) setActive((a) => (a + (ev.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length);
    } else if (ev.key === 'Escape') { setOpen(false); }
  };
  const shown = open && words.length > 0 && index?.game === lang.game;

  return (
    <form className="search" role="search" onSubmit={submit} ref={box}
      onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false); }}>
      <input
        type="search"
        value={q}
        role="combobox"
        aria-expanded={shown}
        aria-controls="search-hits"
        aria-activedescendant={shown && hits[active] ? `hit-${active}` : undefined}
        autoComplete="off"
        placeholder={g('citadel_settings_search').trim()}
        aria-label={g('citadel_settings_search').replace(/…$/, '').trim()}
        onFocus={() => { load(); setOpen(true); }}
        onChange={(e) => { setQ(e.target.value); setActive(0); setOpen(true); }}
        onKeyDown={onKey}
      />
      {shown && (
        <ul className="search-hits" id="search-hits" role="listbox">
          {hits.map((e, k) => (
            <li key={`${e[0]}${e[1]}${e[4] ?? ''}`} id={`hit-${k}`} role="option" aria-selected={k === active}
              data-first={k === 0 || hits[k - 1][0] !== e[0] ? KIND[e[0]] : undefined}>
              <button type="button" tabIndex={-1} onMouseDown={(ev) => ev.preventDefault()} onClick={() => go(e)} onMouseEnter={() => setActive(k)}>
                {e[3] ? <img src={mediaUrl({ png: e[3] })} alt="" width={28} height={28} /> : <i aria-hidden="true" />}
                <span>{e[2]}</span>
              </button>
            </li>
          ))}
          {!hits.length && <li className="search-none">{m.noResult}</li>}
        </ul>
      )}
    </form>
  );
}
