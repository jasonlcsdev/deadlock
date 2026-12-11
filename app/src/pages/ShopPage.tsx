import PatchHistory from '../components/PatchHistory';
import ItemMatchStats from '../components/ItemMatchStats';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { renderDescription } from '../../../scripts/render-desc.mjs';
import { URLS, itemIdFromSlug, itemSlug, mediaUrl, useJsonAll, type ImageRef, type PropLabel } from '../lib/data';
import { useI18n, type I18n } from '../lib/i18n';
import { gameHtml } from '../lib/format';
import { fill } from '../i18n/site';
import { SHOP } from '../i18n/shop';
import './shop.css';

// Formes utiles de data/items.json et data/i18n/<langue>/items.json (voir scripts/build-abilities.mjs).
type Slot = 'weapon' | 'vitality' | 'spirit';

interface ItemProp {
  value?: number | string | null;
  locToken?: string;
  usage?: string;
  scale?: { fn?: string; stat?: string; factor?: number };
}

interface ItemSection {
  type: string | null;
  locKey?: string;
  important?: string[];
  elevated?: string[];
  properties?: string[];
}

interface Item {
  id: string;
  slot: Slot;
  tier: number;
  cost: number;
  active: boolean;
  components: string[];
  upgradesInto: string[];
  icon?: ImageRef;
  descKey: string | null;
  sections: ItemSection[];
  properties: Record<string, ItemProp>;
  /** Variante « Amelioree » (Street Brawl), par palier. */
  upgrades?: { tier: number; changes: Change[] }[];
  /** Variante « Corrompue ». */
  corrupted?: { changes: Change[] };
}

interface Change { property: string; bonus: number }

interface ItemText {
  name?: string;
  desc?: string;
  sections?: Record<string, string>;
  labels?: Record<string, PropLabel>;
}

type Data = [{ items: Record<string, Item> }, Record<string, ItemText>];


const SLOTS: { id: Slot; tab: string }[] = [
  { id: 'weapon', tab: 'Citadel_Shop_NavTab_WeaponItems' },
  { id: 'vitality', tab: 'Citadel_Shop_NavTab_VitalityItems' },
  { id: 'spirit', tab: 'Citadel_Shop_NavTab_SpiritItems' },
];
const TIERS = [1, 2, 3, 4, 5];

const SECTION_LABEL: Record<string, string> = {
  EArea_Innate: 'Citadel_Mod_Tooltip_Innate',
  EArea_Active: 'Citadel_Mod_Tooltip_Active',
  EArea_Passive: 'Citadel_Mod_Tooltip_Passive',
};

/** Insensible a la casse et aux accents. */
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/** "Upgrades From:" -> "Upgrades From" (deux-points latins et pleine chasse). */
const noColon = (s: string) => s.replace(/\s*[:：]\s*$/, '');

function Missing({ children }: { children?: ReactNode }) {
  const { s } = useI18n();
  return <span className="missing" title={s.missing}>{children ?? s.missing}</span>;
}

/** Libelle du jeu, ou repli du site marque comme texte manquant. */
function GameLabel({ k, fallback }: { k: string; fallback: string }) {
  const { ui } = useI18n();
  return ui[k] != null ? <>{ui[k]}</> : <Missing>{fallback}</Missing>;
}

function TierLabel({ tier }: { tier: number }) {
  const { lang } = useI18n();
  const sh = SHOP[lang.game] ?? SHOP.english;
  return <GameLabel k={`item_info_tier_tier${tier}`} fallback={fill(sh.tier, { n: tier })} />;
}

/** Valeur d'une propriete avec le prefixe et le suffixe du jeu ({s:sign}, "+", "-" ou rien). */
function propText(v: number, lab: PropLabel | undefined, i: I18n): string {
  const raw = lab?.prefix ?? '';
  let prefix = raw.replace('{s:sign}', v < 0 ? '' : '+');
  if ((raw === '+' || raw === '-') && v < 0) prefix = ''; // le signe est deja dans la valeur
  return `${prefix}${i.n(v)}${lab?.postfix ?? ''}`;
}

const isShown = (p: ItemProp | undefined): p is ItemProp & { value: number } => typeof p?.value === 'number' && p.value !== 0;

function ItemChip({ item, text, to }: { item: Item; text: ItemText | undefined; to: string }) {
  return (
    <Link className={`shop-chip cat-${item.slot}`} to={to}>
      <img src={mediaUrl(item.icon)} alt="" width={32} height={32} loading="lazy" decoding="async" />
      <span>{text?.name ?? <Missing />}</span>
    </Link>
  );
}

/** Variante d'un objet (Amelioree, Corrompue) : ce qu'elle ajoute, palier par palier s'il y en a plusieurs. */
function Variant({ title, kind, tiers, text }: { title?: string; kind: string; tiers: { tier: number; changes: Change[] }[]; text: ItemText }) {
  const i = useI18n();
  if (!tiers.length || !title) return null;
  return (
    <section className={`ip-sec ip-var ip-${kind}`}>
      <h3>{title}</h3>
      {tiers.map((u) => (
        <div className="ip-var-tier" key={u.tier}>
          {tiers.length > 1 && <span className="inl">{['I', 'II', 'III', 'IV', 'V'][u.tier - 1] ?? u.tier}</span>}
          <ul>
            {u.changes.map((ch) => {
              const lab = text.labels?.[ch.property];
              return (
                <li key={ch.property}>
                  <b>{propText(ch.bonus, { ...lab, prefix: lab?.prefix ?? (ch.bonus < 0 ? '' : '+') }, i)}</b>{' '}
                  {lab?.label ? <span dangerouslySetInnerHTML={{ __html: gameHtml(lab.label) }} /> : <Missing>{ch.property}</Missing>}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

function ItemPanel({ item, text, all, allText, linkTo, onClose }: {
  item: Item;
  text: ItemText;
  all: Record<string, Item>;
  allText: Record<string, ItemText>;
  linkTo: (id: string) => string;
  onClose: () => void;
}) {
  const i = useI18n();
  const { g, s, ui } = i;

  // Valeurs formatees dans la langue ; locToken et scale restent pour les emplacements {s:Alias} / {s:X_scale}.
  const props = useMemo(() => {
    const o: Record<string, ItemProp> = {};
    for (const [k, p] of Object.entries(item.properties)) {
      if (p.value == null) continue;
      o[k] = { ...p, value: typeof p.value === 'number' ? i.n(p.value) : p.value };
    }
    return o;
  }, [item, i]);
  const render = (src: string) => gameHtml(renderDescription(src, props, { tokens: ui }));

  const sectionText = (sec: ItemSection) =>
    !sec.locKey ? null : sec.locKey === item.descKey ? text.desc : text.sections?.[sec.locKey];
  // Description citee par aucune section (cle <id>_desc de repli) : en tete.
  const descInSection = item.sections.some((sec) => sec.locKey && sec.locKey === item.descKey);
  const comps = item.components.filter((c) => all[c]);
  const usedIn = item.upgradesInto.filter((c) => all[c]);

  return (
    <article className={`ip cat-${item.slot}`} aria-labelledby="ip-name">
      <header className="ip-head">
        <img src={mediaUrl(item.icon)} alt="" width={72} height={72} />
        <div className="ip-id">
          <h1 id="ip-name" className="disp ip-name">{text.name ?? <Missing />}</h1>
          <p className="ip-meta">
            <span className="ip-tier"><TierLabel tier={item.tier} /></span>
            <span className="ip-cost">{i.n(item.cost)} <GameLabel k="Citadel_Hero_Stats_Souls" fallback="" /></span>
          </p>
        </div>
        <button type="button" className="btn ip-close" onClick={onClose}>{s.close}</button>
      </header>

      {item.descKey && !descInSection && (
        <p className="ip-desc">{text.desc ? <span dangerouslySetInnerHTML={{ __html: render(text.desc) }} /> : <Missing />}</p>
      )}

      {item.sections.map((sec, k) => {
        const keys = [...new Set([...(sec.important ?? []), ...(sec.elevated ?? []), ...(sec.properties ?? [])])]
          .filter((p) => isShown(item.properties[p]));
        const t = sectionText(sec);
        if (!sec.locKey && !keys.length) return null;
        const head = sec.type ? SECTION_LABEL[sec.type] : undefined;
        return (
          <section className="ip-sec" key={k}>
            {head && <h3 className={sec.type === 'EArea_Active' ? 'is-active' : ''}>{g(head)}</h3>}
            {sec.locKey && (
              <p className="ip-desc">{t ? <span dangerouslySetInnerHTML={{ __html: render(t) }} /> : <Missing />}</p>
            )}
            {keys.length > 0 && (
              <table className="stats compact">
                <tbody>
                  {keys.map((p) => {
                    const prop = item.properties[p] as ItemProp & { value: number };
                    const lab = text.labels?.[p];
                    const sc = prop.scale;
                    const spirit = sc?.stat === 'ETechPower' && sc.factor != null && sc.fn !== 'scale_function_multi_stats';
                    return (
                      <tr key={p}>
                        <th scope="row">
                          {lab?.label ? <span dangerouslySetInnerHTML={{ __html: gameHtml(lab.label) }} /> : <Missing />}
                          {prop.usage === 'ConditionallyApplied' && ui.Citadel_Shop_ConditionalAttribute && (
                            <small className="ip-cond">{ui.Citadel_Shop_ConditionalAttribute}</small>
                          )}
                        </th>
                        <td className="v">
                          {propText(prop.value, lab, i)}
                          {spirit && (
                            <small className="ip-scale" title={ui.Citadel_ShopStats_SpiritScaling}>
                              ×{i.n(sc.factor!)}{ui.Citadel_ShopStats_SpiritScaling ? ` ${ui.Citadel_ShopStats_SpiritScaling}` : ''}
                            </small>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        );
      })}

      <Variant title={ui.Citadel_ItemDraft_Enhanced} kind="enh" tiers={(item.upgrades ?? []).filter((u) => u.changes.length)} text={text} />
      <Variant title={ui.Citadel_Item_Corrupted} kind="cor" tiers={item.corrupted?.changes.length ? [{ tier: 1, changes: item.corrupted.changes }] : []} text={text} />

      <ItemMatchStats id={item.id} />
      <PatchHistory key={item.id} kind="items" id={item.id} />

      {(comps.length > 0 || usedIn.length > 0) && (
        <div className="ip-tree">
          {comps.length > 0 && (
            <div>
              <h3>{noColon(g('Citadel_ComponentRequired'))}</h3>
              <ul>{comps.map((c) => <li key={c}><ItemChip item={all[c]} text={allText[c]} to={linkTo(c)} /></li>)}</ul>
            </div>
          )}
          {usedIn.length > 0 && (
            <div>
              <h3>{noColon(g('Citadel_IsComponentOf'))}</h3>
              <ul>{usedIn.map((c) => <li key={c}><ItemChip item={all[c]} text={allText[c]} to={linkTo(c)} /></li>)}</ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function ShopPage() {
  const i = useI18n();
  const { lang, s, g, n } = i;
  const sh = SHOP[lang.game] ?? SHOP.english;
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const { id: slug } = useParams();
  const nav = useNavigate();
  const base = `/${lang.url}/items`;
  const legacy = params.get('item');
  const itemId = slug ? itemIdFromSlug(slug) : legacy ?? '';
  const res = useJsonAll<Data>([URLS.items, URLS.itemText(lang.game)]);
  const qs = (extra = '') => {
    const p = new URLSearchParams(extra);
    if (q) p.set('q', q);
    const t = p.toString();
    return t ? `?${t}` : '';
  };

  // Ancienne adresse ?item=<id> : redirigee vers la page de l'objet.
  useEffect(() => {
    if (!slug && legacy) nav(`${base}/${itemSlug(legacy)}${qs()}`, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, legacy]);
  const panelRef = useRef<HTMLDivElement>(null);

  const ctx = useMemo(() => {
    if (res.state !== 'ok') return null;
    const [{ items }, text] = res.data;
    return { items, text, name: (it: Item) => text[it.id]?.name ?? '' };
  }, [res]);

  const item = ctx && itemId ? ctx.items[itemId] : undefined;
  const catParam = params.get('cat') as Slot | null;
  const cat: Slot = SLOTS.some((x) => x.id === catParam) ? catParam! : item?.slot ?? 'weapon';

  // Telephone : le panneau est au-dessus de la grille ; on l'amene a l'ecran quand un objet est choisi.
  useEffect(() => {
    if (!itemId || !panelRef.current) return;
    if (window.matchMedia('(max-width: 900px)').matches) panelRef.current.scrollIntoView({ block: 'start' });
  }, [itemId]);

  const linkTo = (id: string) => `${base}/${itemSlug(id)}${qs()}`;
  const update = (f: (p: URLSearchParams) => void) => {
    const p = new URLSearchParams(params);
    f(p);
    setParams(p, { replace: true });
  };
  const setCat = (c: Slot) => {
    if (item && item.slot !== c) nav(`${base}${qs(`cat=${c}`)}`);
    else update((p) => p.set('cat', c));
  };

  const view = useMemo(() => {
    if (!ctx) return null;
    const fq = fold(q.trim());
    const all = Object.values(ctx.items);
    const match = (it: Item) => !fq || fold(ctx.name(it)).includes(fq) || it.id.replace(/^upgrade_/, '').includes(fq);
    const hits = all.filter(match);
    const counts = Object.fromEntries(SLOTS.map((x) => [x.id, hits.filter((it) => it.slot === x.id).length])) as Record<Slot, number>;
    const totals = Object.fromEntries(SLOTS.map((x) => [x.id, all.filter((it) => it.slot === x.id).length])) as Record<Slot, number>;
    const inCat = hits.filter((it) => it.slot === cat);
    const byTier = TIERS.map((t) => ({
      tier: t,
      // Cout du palier tel que dans les donnees (les objets d'un palier ont tous le meme).
      cost: all.find((it) => it.tier === t)?.cost,
      items: inCat.filter((it) => it.tier === t).sort((a, b) => ctx.name(a).localeCompare(ctx.name(b), lang.bcp47)),
    }));
    return { counts, totals, byTier, shown: inCat.length };
  }, [ctx, q, cat, lang.bcp47]);

  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (!ctx || !view) return <div className="boot" aria-busy="true" />;

  const souls = i.ui.Citadel_Hero_Stats_Souls;

  // Page d'un objet : son nom est le titre principal (h1), la boutique passe en h2.
  const ListTitle = item ? 'h2' : 'h1';
  return (
    <main className="shop">
      <header className="shop-head">
        <ListTitle className="disp shop-title">
          {g('Citadel_Scoreboard_Items')}{' '}
          <span className="count">{n(view.shown)}{view.shown !== view.totals[cat] ? ` / ${n(view.totals[cat])}` : ''}</span>
        </ListTitle>
        <div className="shop-tools">
          <div className="seg shop-cats" role="group" aria-label={g('Citadel_Scoreboard_Items')}>
            {SLOTS.map((x) => (
              <button type="button" key={x.id} className={`cat-${x.id}`} aria-pressed={cat === x.id} onClick={() => setCat(x.id)}>
                <i className="sw" aria-hidden="true" />
                <span>{g(x.tab)}</span>
                {q && <span className="shop-hits">{n(view.counts[x.id])}</span>}
              </button>
            ))}
          </div>
          <label className="shop-q">
            <span className="sr">{g('CitadelShopSearch')}</span>
            <input
              type="search"
              value={q}
              placeholder={g('CitadelShopSearch')}
              onChange={(e) => update((p) => (e.target.value ? p.set('q', e.target.value) : p.delete('q')))}
            />
          </label>
        </div>
      </header>

      <div className="shop-body">
        <div className="shop-side" ref={panelRef}>
          {item ? (
            <ItemPanel
              item={item}
              text={ctx.text[item.id] ?? {}}
              all={ctx.items}
              allText={ctx.text}
              linkTo={linkTo}
              onClose={() => nav(`${base}${qs(`cat=${cat}`)}`)}
            />
          ) : (
            <p className="ip-empty">{sh.pick}</p>
          )}
        </div>

        <section className={`shop-grid cat-${cat}`} aria-label={g(SLOTS.find((x) => x.id === cat)!.tab)}>
          {view.shown === 0 ? (
            <p className="empty">{sh.noResult}</p>
          ) : (
            view.byTier.map((col) => (
              <div className="shop-col" key={col.tier}>
                <h2 className="shop-tier">
                  <span className="shop-tier-name disp"><TierLabel tier={col.tier} /></span>
                  {col.cost != null && (
                    <span className="shop-tier-cost">{n(col.cost)}{souls ? <span className="u"> {souls}</span> : null}</span>
                  )}
                </h2>
                <ul>
                  {col.items.map((it) => (
                    <li key={it.id}>
                      <Link
                        className="shop-it"
                        to={linkTo(it.id)}
                        replace
                        aria-current={it.id === item?.id ? 'true' : undefined}
                      >
                        <img src={mediaUrl(it.icon)} alt="" width={40} height={40} loading="lazy" decoding="async" />
                        <span className="shop-it-name">{ctx.text[it.id]?.name ?? <Missing />}</span>
                        <span className="shop-it-cost">{n(it.cost)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
