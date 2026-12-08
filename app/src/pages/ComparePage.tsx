import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { URLS, heroSlug, mediaUrl, playableHeroes, useJsonAll, type Hero, type HeroText } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { BASE, WEAPON, PER_BOON, type StatDef } from '../lib/stats';
import { MORE } from '../i18n/more';
import './compare.css';

type Data = [Hero[], Record<string, HeroText>];

// Colonnes : statistiques de depart, arme, puis gains par Boon (libelle du jeu suivi du mot « Boon » du jeu).
const COLS: (StatDef & { group: 'base' | 'weapon' | 'boon' })[] = [
  ...BASE.map((d) => ({ ...d, group: 'base' as const })),
  ...WEAPON.map((d) => ({ ...d, group: 'weapon' as const })),
  ...PER_BOON.map((d) => ({ ...d, group: 'boon' as const })),
];

export default function ComparePage() {
  const i = useI18n();
  const { lang, g, n } = i;
  const m = MORE[lang.game] ?? MORE.english;
  const [params, setParams] = useSearchParams();
  const sortId = params.get('sort') ?? 'name';
  const asc = params.get('dir') === 'asc';
  const res = useJsonAll<Data>([URLS.heroes, URLS.heroText(lang.game)]);

  const rows = useMemo(() => {
    if (res.state !== 'ok') return null;
    const [heroes, text] = res.data;
    const name = (h: Hero) => text[h.id]?.name ?? h.id;
    const list = playableHeroes(heroes).map((h) => ({ h, name: name(h) }));
    const col = COLS.find((c) => c.id === sortId);
    list.sort((a, b) => {
      if (!col) return a.name.localeCompare(b.name, lang.bcp47) * (params.get('dir') === 'desc' ? -1 : 1);
      const va = col.get(a.h), vb = col.get(b.h);
      if (va == null || vb == null) return va == null ? (vb == null ? 0 : 1) : -1; // sans valeur : en bas
      const d = va - vb;
      return (asc ? d : -d) || a.name.localeCompare(b.name, lang.bcp47);
    });
    // Meilleure valeur de chaque colonne, mise en avant.
    const best = Object.fromEntries(COLS.map((c) => {
      const vs = list.map((x) => c.get(x.h)).filter((v): v is number => v != null);
      const top = vs.length ? (c.lowerIsBetter ? Math.min(...vs) : Math.max(...vs)) : undefined;
      // Mise en avant seulement si la valeur distingue peu de heros (3 au plus).
      return [c.id, vs.filter((v) => v === top).length <= 3 ? top : undefined];
    }));
    return { list, best };
  }, [res, sortId, asc, lang.bcp47, params]);

  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (!rows) return <div className="boot" aria-busy="true" />;

  // Premier clic : du plus grand au plus petit (le nom : alphabetique) ; deuxieme clic : inverse.
  const sortBy = (id: string) => {
    const p = new URLSearchParams(params);
    const first = id === 'name' ? 'asc' : 'desc';
    const cur = sortId === id ? (params.get('dir') ?? (id === 'name' ? 'asc' : 'desc')) : null;
    p.set('sort', id);
    p.set('dir', cur === null ? first : cur === 'asc' ? 'desc' : 'asc');
    setParams(p, { replace: true });
  };
  const ariaSort = (id: string): 'ascending' | 'descending' | undefined => {
    if (sortId !== id) return undefined;
    const dir = params.get('dir') ?? (id === 'name' ? 'asc' : 'desc');
    return dir === 'asc' ? 'ascending' : 'descending';
  };
  const boon = g('Citadel_ShopStats_Boons');
  const groups = [
    { id: 'base', label: g('Citadel_HeroPage_BaseStats'), span: BASE.length },
    { id: 'weapon', label: g('citadel_build_tag_weapon'), span: WEAPON.length },
    { id: 'boon', label: m.perBoon, span: PER_BOON.length },
  ];

  return (
    <main className="compare">
      <header className="cmp-head">
        <h1 className="disp">{m.compareTitle}</h1>
        <p>{m.compareLead}</p>
      </header>
      <div className="cmp-scroll" tabIndex={0} role="region" aria-label={m.compareTitle}>
        <table className="cmp">
          <thead>
            <tr className="cmp-groups">
              <td className="cmp-sticky" />
              {groups.map((gr) => <th scope="colgroup" colSpan={gr.span} key={gr.id} className={`grp-${gr.id}`}>{gr.label}</th>)}
            </tr>
            <tr>
              <th scope="col" className="cmp-sticky" aria-sort={ariaSort('name')}>
                <button type="button" onClick={() => sortBy('name')}>{m.hero}</button>
              </th>
              {COLS.map((c) => (
                <th scope="col" key={c.id} aria-sort={ariaSort(c.id)} className={`num grp-${c.group}`}>
                  <button type="button" onClick={() => sortBy(c.id)}>
                    {g(c.label)}{c.group === 'boon' && boon ? <small> / {boon}</small> : null}
                    {c.unit && <small className="u"> {c.unit}</small>}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.list.map(({ h, name }) => (
              <tr key={h.id}>
                <th scope="row" className="cmp-sticky">
                  <Link to={`/${lang.url}/heroes/${heroSlug(h)}`}>
                    <img src={mediaUrl(h.images.small ?? h.images.card)} alt="" width={32} height={32} loading="lazy" decoding="async" />
                    <span>{name}</span>
                  </Link>
                </th>
                {COLS.map((c) => {
                  const v = c.get(h);
                  return (
                    <td key={c.id} className={`num${v != null && v === rows.best[c.id] ? ' best' : ''}`}>
                      {v == null ? '–' : `${c.times ? '×' : c.group === 'boon' || (c.sign && v > 0) ? '+' : ''}${n(v)}`}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
