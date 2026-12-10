import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { URLS, heroSlug, mediaUrl, pct, playableHeroes, useJsonAll, useStats, type Hero, type HeroText, type StatsFile } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { BASE, WEAPON, PER_BOON, type StatDef } from '../lib/stats';
import { MORE, type MoreStrings } from '../i18n/more';
import './compare.css';

type Data = [Hero[], Record<string, HeroText>];

// Colonnes : statistiques de depart, arme, puis gains par Boon (libelle du jeu suivi du mot « Boon » du jeu).
type Col = StatDef & { group: 'base' | 'weapon' | 'boon' | 'match' | 'perf'; text?: string };
const STATIC_COLS: Col[] = [
  ...BASE.map((d) => ({ ...d, group: 'base' as const })),
  ...WEAPON.map((d) => ({ ...d, group: 'weapon' as const })),
  ...PER_BOON.map((d) => ({ ...d, group: 'boon' as const })),
];

const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;

/** Colonnes de parties classees (tous rangs), si les statistiques sont disponibles. */
type MatchLabels = { souls: string } & Pick<MoreStrings, 'winRate' | 'pickRate' | 'banRate' | 'games' | 'kills' | 'deaths' | 'assists' | 'kda' | 'damage' | 'damageTaken' | 'accuracy' | 'lastHits'>;
function matchCols(st: StatsFile, m: MatchLabels): Col[] {
  const set = st.sets.all;
  const h = (x: Hero) => set.heroes[String(x.heroId)];
  return [
    { id: 'm-win', label: '', text: m.winRate, unit: '%', group: 'match', get: (x) => (h(x)?.matches ? pct(h(x).wins / h(x).matches) : undefined) },
    { id: 'm-pick', label: '', text: m.pickRate, unit: '%', group: 'match', get: (x) => (h(x)?.matches ? pct(h(x).matches / set.total) : undefined) },
    { id: 'm-ban', label: '', text: m.banRate, unit: '%', group: 'match', get: (x) => (h(x)?.bans != null && set.banTotal ? pct((h(x).bans ?? 0) / set.banTotal) : undefined) },
    { id: 'm-n', label: '', text: m.games.replace('{n}', '').trim(), group: 'match', get: (x) => h(x)?.matches },
    // moyennes par partie
    { id: 'p-kda', label: '', text: m.kda, group: 'perf', get: (x) => (h(x)?.deaths ? round(((h(x).kills ?? 0) + (h(x).assists ?? 0)) / h(x).deaths!, 2) : undefined) },
    { id: 'p-kills', label: '', text: m.kills, group: 'perf', get: (x) => h(x)?.kills },
    { id: 'p-deaths', label: '', text: m.deaths, group: 'perf', lowerIsBetter: true, get: (x) => h(x)?.deaths },
    { id: 'p-assists', label: '', text: m.assists, group: 'perf', get: (x) => h(x)?.assists },
    { id: 'p-souls', label: '', text: m.souls, group: 'perf', get: (x) => h(x)?.netWorth },
    { id: 'p-lh', label: '', text: m.lastHits, group: 'perf', get: (x) => h(x)?.lastHits },
    { id: 'p-dmg', label: '', text: m.damage, group: 'perf', get: (x) => h(x)?.damage },
    { id: 'p-taken', label: '', text: m.damageTaken, group: 'perf', lowerIsBetter: true, get: (x) => h(x)?.damageTaken },
    { id: 'p-acc', label: '', text: m.accuracy, unit: '%', group: 'perf', get: (x) => (h(x)?.accuracy != null ? pct(h(x).accuracy!) : undefined) },
  ];
}

export default function ComparePage() {
  const i = useI18n();
  const { lang, g, n } = i;
  const m = MORE[lang.game] ?? MORE.english;
  const [params, setParams] = useSearchParams();
  const sortId = params.get('sort') ?? 'name';
  const asc = params.get('dir') === 'asc';
  const stats = useStats();
  const COLS = useMemo<Col[]>(() => (stats ? [...STATIC_COLS, ...matchCols(stats, { ...m, souls: g('Citadel_Hero_Stats_Souls') })] : STATIC_COLS), [stats, m, g]);
  const grpId = (['base', 'weapon', 'boon', 'match', 'perf'] as const).find((x) => x === params.get('g') && (!['match', 'perf'].includes(x) || stats)) ?? 'base';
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
  }, [res, sortId, asc, lang.bcp47, params, COLS]);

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
    ...(stats ? [{ id: 'match', label: m.matchTab, span: 4 }, { id: 'perf', label: m.perfTab, span: 9 }] : []),
  ];

  const setGroup = (id: string) => {
    const p = new URLSearchParams(params);
    if (id === 'base') p.delete('g'); else p.set('g', id);
    setParams(p, { replace: true });
  };
  const cols = COLS.filter((c) => c.group === grpId);
  const colLabel = (c: Col) => `${(c.text ?? g(c.label))}${c.group === 'boon' && boon ? ` / ${boon}` : ''}${c.unit ? ` (${c.unit})` : ''}`;
  const fmt = (c: Col, v: number | undefined) =>
    v == null ? '–' : c.id === 'm-n' ? new Intl.NumberFormat(lang.bcp47).format(v) : `${c.times ? '×' : c.group === 'boon' || (c.sign && v > 0) ? '+' : ''}${n(v)}`;
  const curDir = params.get('dir') ?? (sortId === 'name' ? 'asc' : 'desc');
  const onSelect = (id: string) => {
    const p = new URLSearchParams(params);
    p.set('sort', id);
    p.set('dir', id === 'name' ? 'asc' : 'desc');
    setParams(p, { replace: true });
  };
  const flip = () => {
    const p = new URLSearchParams(params);
    p.set('sort', sortId);
    p.set('dir', curDir === 'asc' ? 'desc' : 'asc');
    setParams(p, { replace: true });
  };

  return (
    <main className="compare">
      <header className="cmp-head">
        <h1 className="disp">{m.compareTitle}</h1>
        <p>{m.compareLead}</p>
      </header>
      <div className="cmp-tabs" role="group" aria-label={m.compareTitle}>
        {groups.map((gr) => (
          <button type="button" key={gr.id} aria-pressed={gr.id === grpId} onClick={() => setGroup(gr.id)}>{gr.label}</button>
        ))}
      </div>
      <div className="cmp-sort">
        <select value={sortId} aria-label={m.compareTitle} onChange={(e) => onSelect(e.target.value)}>
          <option value="name">{m.hero}</option>
          {groups.map((gr) => (
            <optgroup label={gr.label} key={gr.id}>
              {COLS.filter((c) => c.group === gr.id).map((c) => <option value={c.id} key={c.id}>{colLabel(c)}</option>)}
            </optgroup>
          ))}
        </select>
        <button type="button" onClick={flip} aria-label={m.compareTitle} title={curDir === 'asc' ? '↑' : '↓'}>{curDir === 'asc' ? '↑' : '↓'}</button>
      </div>
      <ol className="cmp-cards">
        {rows.list.map(({ h, name }) => (
          <li key={h.id}>
            <Link to={`/${lang.url}/heroes/${heroSlug(h)}`} className="cmp-card-hd">
              <img src={mediaUrl(h.images.small ?? h.images.card)} alt="" width={40} height={40} loading="lazy" decoding="async" />
              <span>{name}</span>
            </Link>
            <dl>
              {cols.map((c) => {
                const v = c.get(h);
                return (
                  <div key={c.id} className={v != null && v === rows.best[c.id] ? 'best' : undefined}>
                    <dt>{(c.text ?? g(c.label))}{c.unit && <small> {c.unit}</small>}</dt>
                    <dd>{fmt(c, v)}</dd>
                  </div>
                );
              })}
            </dl>
          </li>
        ))}
      </ol>
      <div className="cmp-scroll" tabIndex={0} role="region" aria-label={m.compareTitle}>
        <table className="cmp">
          <thead>
            <tr>
              <th scope="col" className="cmp-sticky" aria-sort={ariaSort('name')}>
                <button type="button" onClick={() => sortBy('name')}>{m.hero}</button>
              </th>
              {cols.map((c) => (
                <th scope="col" key={c.id} aria-sort={ariaSort(c.id)} className={`num grp-${c.group}`}>
                  <button type="button" onClick={() => sortBy(c.id)}>
                    {(c.text ?? g(c.label))}{c.group === 'boon' && boon ? <small> / {boon}</small> : null}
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
                {cols.map((c) => {
                  const v = c.get(h);
                  return (
                    <td key={c.id} className={`num${v != null && v === rows.best[c.id] ? ' best' : ''}`}>
                      {fmt(c, v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {(grpId === 'match' || grpId === 'perf') && stats && (
        <p className="cmp-note">
          {m.statsNote.split(/(\{src\}|\{date\})/).map((part, k) =>
            part === '{src}' ? <a key={k} href={stats.url} rel="noopener">{stats.source}</a>
              : part === '{date}' ? new Intl.DateTimeFormat(lang.bcp47, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(stats.fetchedAt)) : part)}
        </p>
      )}
    </main>
  );
}
