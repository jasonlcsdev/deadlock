import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { URLS, playableHeroes, useJsonAll, type Hero, type HeroText } from '../lib/data';
import { useI18n } from '../lib/i18n';
import MiniArcanum from '../components/MiniArcanum';
import { MORE } from '../i18n/more';

type Data = [Hero[], Record<string, HeroText>];

const SORTS = {
  number: { label: null, get: (h: Hero) => h.heroId, desc: false },
  name: { label: null, get: () => 0, desc: false },
  hp: { label: 'StatDesc_MaxHealth', get: (h: Hero) => h.startingStats.maxHealth, desc: true },
  dps: { label: 'StatDesc_DPS', get: (h: Hero) => h.weapon?.dps ?? 0, desc: true },
} as const;
type SortKey = keyof typeof SORTS;

/** Insensible a la casse et aux accents. */
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export default function HeroesPage() {
  const { lang, s, g, n } = useI18n();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = params.get('type') ?? '';
  const sort = (params.get('sort') ?? 'number') as SortKey;
  const res = useJsonAll<Data>([URLS.heroes, URLS.heroText(lang.game)]);


  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v); else p.delete(k);
    setParams(p, { replace: true });
  };

  const view = useMemo(() => {
    if (res.state !== 'ok') return null;
    const [heroes, text] = res.data;
    const pool = playableHeroes(heroes);
    const name = (h: Hero) => text[h.id]?.name ?? h.id;
    // Types presents dans les donnees, avec leur libelle du jeu (sinon : pas de filtre pour ce type).
    const types = [...new Set(pool.map((h) => h.heroType))]
      .map((id) => ({ id, label: pool.map((h) => (h.heroType === id ? text[h.id]?.heroType : '')).find(Boolean) }))
      .filter((x): x is { id: string; label: string } => !!x.label);
    const fq = fold(q);
    const list = pool
      .filter((h) => !type || h.heroType === type)
      .filter((h) => {
        if (!fq) return true;
        const t = text[h.id] ?? {};
        return [t.name, (t as { searchName?: string }).searchName, h.id.replace('hero_', '')].some((x) => x && fold(x).includes(fq));
      });
    const S = SORTS[sort] ?? SORTS.number;
    list.sort((a, b) => {
      if (sort === 'name') return name(a).localeCompare(name(b), lang.bcp47);
      const d = S.get(a) - S.get(b);
      return (S.desc ? -d : d) || a.heroId - b.heroId;
    });
    return { list, types, name, text, total: pool.length };
  }, [res, q, type, sort, lang.bcp47]);

  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (!view) return <div className="boot" aria-busy="true" />;

  const S = SORTS[sort] ?? SORTS.number;

  return (
    <main className="list-page">
      <header className="list-head">
        <h1 className="disp">{g('citadel_voicelines_heroes')} <span className="count">{n(view.list.length)}{view.list.length !== view.total ? ` / ${n(view.total)}` : ''}</span></h1>
        <div className="filters">
          <div className="seg" role="group" aria-label="Type">
            <button type="button" aria-pressed={!type} onClick={() => set('type', '')}>{s.allTypes}</button>
            {view.types.map((t) => (
              <button type="button" key={t.id} aria-pressed={type === t.id} onClick={() => set('type', t.id)}>{t.label}</button>
            ))}
          </div>
          <label className="sort">
            <span>{s.sort}</span>
            <select value={sort} onChange={(e) => set('sort', e.target.value === 'number' ? '' : e.target.value)}>
              <option value="number">{s.sortNumber}</option>
              <option value="name">{s.sortName}</option>
              <option value="hp">{g('StatDesc_MaxHealth')}</option>
              <option value="dps">{g('StatDesc_DPS')}</option>
            </select>
          </label>
          <Link className="btn cmp-link" to={`/${lang.url}/compare`}>{(MORE[lang.game] ?? MORE.english).compareTitle}</Link>
        </div>
        {q && (
          <p className="query">
            <b>{q}</b> <button type="button" className="link" onClick={() => set('q', '')}>{s.close}</button>
          </p>
        )}
      </header>
      {view.list.length === 0 ? (
        <p className="empty">{s.noResult}</p>
      ) : (
        <ol className="spread">
          {view.list.map((h) => (
            <li key={h.id}>
              <MiniArcanum hero={h} name={view.name(h)} value={S.label ? n(S.get(h)) : undefined} />
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
