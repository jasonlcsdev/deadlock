import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { renderDescription } from '../../../scripts/render-desc.mjs';
import {
  URLS, heroSlug, mediaUrl, playableHeroes, useJsonAll, useStats,
  type Ability, type AbilityProp, type AbilityText, type Hero, type HeroText, type PropLabel,
} from '../lib/data';
import { useI18n, type I18n } from '../lib/i18n';
import { fill } from '../i18n/site';
import { gameHtml, plain, rankOf, type Rank } from '../lib/format';
import { BASE, WEAPON, PER_BOON, PER_BOON_BASE, boonsToMax, type StatDef } from '../lib/stats';
import { MORE } from '../i18n/more';
import ArcanumCard from '../components/ArcanumCard';
import MatchStats from '../components/MatchStats';
import HeroInsights from '../components/HeroInsights';
import CounterItems from '../components/CounterItems';
import Trend from '../components/Trend';
import PatchHistory from '../components/PatchHistory';

type Manifest = Record<string, { file: string; idle?: string }>;
type Data = [Hero[], { abilities: Record<string, Ability> }, Manifest, Record<string, HeroText>, Record<string, AbilityText>];

const SLOTS = ['I', 'II', 'III', 'IV'];

// Stat dont depend une valeur de capacite (scale.stat), en libelle du jeu. Les fonctions de degats et de
// soin spirituels sans stat explicite dependent du Pouvoir spirituel. Les autres ne sont pas affichees.
const SCALE_LABEL: Record<string, string> = {
  ETechPower: 'StatDesc_TechPower',
  EWeaponPower: 'StatDesc_WeaponPower',
  ELevelUpBoons: 'Citadel_ShopStats_Boons',
  ELightMeleeDamage: 'StatDesc_LightMeleeDamage',
  EHeavyMeleeDamage: 'StatDesc_HeavyMeleeDamage',
};
const SPIRIT_FNS = new Set(['scale_function_tech_damage', 'scale_function_healing_spirit_scale']);
function scaleStat(sc: AbilityProp['scale']): string | undefined {
  if (!sc || sc.factor == null || sc.factor === 0) return undefined;
  if (sc.stat) return SCALE_LABEL[sc.stat];
  return sc.fn && SPIRIT_FNS.has(sc.fn) ? SCALE_LABEL.ETechPower : undefined;
}

/** "+0,97 × Pouvoir spirituel" */
function ScaleNote({ factor, stat }: { factor: number; stat: string }) {
  const i = useI18n();
  return <small className="ab-scale">{factor > 0 ? '+' : ''}{i.n(factor)} × {i.g(stat)}</small>;
}

function statValue(d: StatDef, v: number, i: I18n) {
  return (
    <>
      {d.times ? '×' : d.sign && v > 0 ? '+' : ''}{i.n(v)}{d.unit && <span className="u">{' '}{d.unit}</span>}
    </>
  );
}

/** Touche de capacite du joueur ({g:citadel_binding:'Ability1'} rendu [Ability1]) : numero de l'emplacement. */
const slotKeys = (html: string) =>
  html.replace(/\(?\[ability([1-4])\]\)?/gi, (_w, d: string) => `<span class="slot">${SLOTS[+d - 1]}</span>`);

function Missing() {
  const { s } = useI18n();
  return <span className="missing">{s.missing}</span>;
}

/** Valeur d'une propriete de capacite avec le prefixe et le suffixe du jeu. */
function propText(v: number, lab: PropLabel | undefined, i: I18n): string {
  const prefix = (lab?.prefix ?? '').replace('{s:sign}', v < 0 ? '' : '+');
  return `${prefix}${i.n(v)}${lab?.postfix ?? ''}`;
}

function Ramp({ r }: { r: Rank }) {
  const { s } = useI18n();
  const nb = (x: string) => x.replace(/ /g, '\u00a0');
  const text = nb(fill(s.rank, { r: r.rank, n: r.of })) + (r.ties > 1 ? ` · ${nb(fill(s.tie, { k: r.ties }))}` : '');
  return (
    <div className="ramp-cell" title={text}>
      <div className="ramp" aria-hidden="true">
        <b style={{ left: `${r.pos * 100}%` }} />
      </div>
      <small>{text}</small>
    </div>
  );
}

function StatTable({ rows, hero, pool }: { rows: StatDef[]; hero: Hero; pool: Hero[] }) {
  const i = useI18n();
  return (
    <table className="stats">
      <tbody>
        {rows.map((d) => {
          const v = d.get(hero);
          if (v == null) return null;
          const r = rankOf(v, pool.map((h) => d.get(h) ?? NaN), !d.lowerIsBetter);
          return (
            <tr key={d.id}>
              <th scope="row">{i.g(d.label)}</th>
              <td className="v">
                {statValue(d, v, i)}
              </td>
              <td className="r"><Ramp r={r} /></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Gains par Boon, total au niveau maximal, puis ames et deblocages par niveau (replies). */
function Progression({ hero, pool }: { hero: Hero; pool: Hero[] }) {
  const i = useI18n();
  const m = MORE[i.lang.game] ?? MORE.english;
  const boons = boonsToMax(hero);
  const rows = PER_BOON.filter((d) => (d.get(hero) ?? 0) !== 0);
  const levels = hero.levels ?? [];
  if (!rows.length && !levels.length) return null;
  return (
    <section className="pane prog">
      <h2>
        <span className="disp">{m.progression}</span>
        <small>{fill(m.progressionNote, { n: i.n(boons) })}</small>
      </h2>
      {rows.length > 0 && (
        <table className="stats">
          <thead>
            <tr>
              <td />
              <th scope="col" className="v">{m.perBoon}</th>
              <th scope="col" className="v">{fill(m.atMax, { n: i.n(hero.maxLevel || levels.length) })}</th>
              <td className="r" />
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => {
              const v = d.get(hero)!;
              const base = d.id === 'b-spirit' ? 0 : PER_BOON_BASE[d.id]?.(hero);
              const r = rankOf(v, pool.map((h) => d.get(h) ?? NaN), true);
              return (
                <tr key={d.id}>
                  <th scope="row">{i.g(d.label)}</th>
                  <td className="v">+{i.n(v)}</td>
                  <td className="v">{base != null ? i.n(Math.round((base + v * boons) * 100) / 100) : '–'}</td>
                  <td className="r"><Ramp r={r} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {levels.length > 0 && (
        <details className="levels">
          <summary>{m.levels}</summary>
          <table className="stats compact">
            <thead>
              <tr>
                <th scope="col">{m.level}</th>
                <th scope="col" className="v">{i.g('Citadel_Hero_Stats_Souls')}</th>
                <th scope="col">{i.g('Citadel_ShopStats_Boons')}</th>
              </tr>
            </thead>
            <tbody>
              {levels.map((l) => {
                const marks: string[] = [];
                if (l.abilityUnlocks > 0) {
                  marks.push(i.g('Citadel_HUD_LevelUpAbilityUnlocksAnnouncement') + (l.abilityUnlocks > 1 ? ` ×${i.n(l.abilityUnlocks)}` : ''));
                }
                if (l.abilityPoints > 0) {
                  marks.push(i.g('Citadel_HUD_LevelUpAbilityPointAnnouncement') + (l.abilityPoints > 1 ? ` ×${i.n(l.abilityPoints)}` : ''));
                }
                return (
                  <tr key={l.level}>
                    <th scope="row">{i.n(l.level)}</th>
                    <td className="v">{i.n(l.requiredSouls)}</td>
                    <td>{l.standardUpgrade ? '+1' : '–'}{marks.length > 0 && <span className="lv-marks"> · {marks.join(' · ')}</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </details>
      )}
    </section>
  );
}

function AbilityDetail({ ab, text, heroName }: { ab: Ability; text: AbilityText; heroName: string }) {
  const i = useI18n();
  const props = useMemo(() => {
    const o: Record<string, { value: string | number }> = {};
    for (const [k, p] of Object.entries(ab.properties ?? {})) {
      if (typeof p.value === 'number') o[k] = { value: i.n(p.value) };
      else if (p.value != null) o[k] = { value: p.value };
    }
    return o;
  }, [ab, i]);
  const desc = text.desc ? renderDescription(text.desc, props, { tokens: i.ui, heroName }) : null;

  // Proprietes affichees par le jeu, dans l'ordre de ses blocs. Les valeurs nulles ne servent qu'avec
  // une amelioration : elles n'apparaissent que dans le palier qui les donne.
  const blocks = (ab.sections ?? []).flatMap((sec) => [
    ...(sec.blocks ?? []).map((b) => ({ header: b.headerKey ? text.headers?.[b.headerKey] : undefined, keys: Object.values(b.properties ?? {}) })),
    ...(sec.basic?.length ? [{ header: undefined, keys: sec.basic }] : []),
  ])
    .map((b) => ({ ...b, keys: b.keys.filter((k) => typeof ab.properties[k]?.value === 'number' && ab.properties[k].value !== 0) }))
    .filter((b) => b.keys.length);

  return (
    <div className="ab-detail">
      <div className="ab-desc">
        {desc ? <p dangerouslySetInnerHTML={{ __html: slotKeys(gameHtml(desc)) }} /> : <p><Missing /></p>}
        {blocks.map((b, bi) => (
          <div className="ab-block" key={bi}>
            {b.header && <h4 dangerouslySetInnerHTML={{ __html: gameHtml(b.header) }} />}
            <table className="stats compact">
              <tbody>
                {b.keys.map((k) => {
                  const sc = ab.properties[k].scale;
                  const st = scaleStat(sc);
                  return (
                    <tr key={k}>
                      <th scope="row">{text.labels?.[k]?.label ?? <Missing />}</th>
                      <td className="v">
                        {propText(ab.properties[k].value as number, text.labels?.[k], i)}
                        {st && <ScaleNote factor={sc!.factor!} stat={st} />}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      <Tiers ab={ab} text={text} props={props} heroName={heroName} />
    </div>
  );
}

function Tiers({ ab, text, props, heroName }: { ab: Ability; text: AbilityText; props: Record<string, { value: string | number }>; heroName: string }) {
  const i = useI18n();
  const ups = ab.upgrades ?? [];
  if (!ups.length) return null;
  return (
    <div className="tiers">
      <div className="tiers-head">
        <span className="disp">{i.s.upgrades}</span>
      </div>
      {ups.map((u, idx) => {
        const raw = text.upgrades?.[idx];
        const bonus: Record<string, { value: string | number; scale?: { factor: string } }> = { ...props };
        const scaled = u.changes.filter((c) => c.type === 'EAddToScale');
        for (const c of u.changes) {
          if (c.type === 'EAddToScale') bonus[c.property] = { ...bonus[c.property], scale: { factor: i.n(c.bonus) } };
          else if (!c.type || c.type === 'EAddToBase') bonus[c.property] = { value: i.n(c.bonus) };
        }
        const scaleNotes = scaled.flatMap((c) => {
          const st = c.scaleStat ? SCALE_LABEL[c.scaleStat] : scaleStat(ab.properties[c.property]?.scale ?? { fn: 'scale_function_tech_damage', factor: 1 });
          return st ? [{ c, st }] : [];
        });
        return (
          <div className="tier" key={u.tier}>
            <span className="tier-n inl">T{u.tier}</span>
            {raw ? (
              <div>
                <p dangerouslySetInnerHTML={{ __html: slotKeys(gameHtml(renderDescription(raw, bonus, { tokens: i.ui, heroName }))) }} />
                {scaleNotes.map(({ c, st }) => (
                  <p className="tier-scale" key={c.property}>
                    {text.labels?.[c.property]?.label ?? c.property} <ScaleNote factor={c.bonus} stat={st} />
                  </p>
                ))}
              </div>
            ) : (
              <>
                <ul className="changes">
                  {u.changes.map((c) => {
                    const note = scaleNotes.find((x) => x.c === c);
                    return (
                      <li key={c.property}>
                        {note ? <ScaleNote factor={c.bonus} stat={note.st} /> : (
                          <b>{propText(c.bonus, { ...text.labels?.[c.property], prefix: c.bonus < 0 ? '' : '+' }, i)}</b>
                        )}{' '}
                        {text.labels?.[c.property]?.label ?? c.property}
                      </li>
                    );
                  })}
                </ul>
                <Missing />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function HeroPage() {
  const { slug } = useParams();
  const i = useI18n();
  const { lang, s, g } = i;
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'lore' ? 'lore' : 'overview';
  const [sel, setSel] = useState(0);
  const [copied, setCopied] = useState(false);

  const stats = useStats();
  const res = useJsonAll<Data>([URLS.heroes, URLS.abilities, URLS.models, URLS.heroText(lang.game), URLS.abilityText(lang.game)]);

  const ctx = useMemo(() => {
    if (res.state !== 'ok') return null;
    const [heroes, abil, models, htext, atext] = res.data;
    const pool = playableHeroes(heroes);
    const hero = pool.find((h) => heroSlug(h) === slug);
    return { pool, hero, abil: abil.abilities, models, htext, atext };
  }, [res, slug]);

  const name = ctx?.hero ? ctx.htext[ctx.hero.id]?.name ?? ctx.hero.id : '';
  const wanted = Number(params.get('a'));
  useEffect(() => setSel(wanted >= 0 && wanted < 4 ? wanted : 0), [slug, wanted]);

  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (!ctx) return <div className="boot" aria-busy="true" />;
  const { pool, hero, abil, models, htext, atext } = ctx;
  const heroesLink = `/${lang.url}/heroes`;
  if (!hero) {
    return (
      <main className="page narrow">
        <p className="fatal">{s.notFound}</p>
        <Link to={heroesLink}>{g('citadel_voicelines_heroes')}</Link>
      </main>
    );
  }

  const t = htext[hero.id] ?? {};
  const maxComplexity = Math.max(...pool.map((h) => h.complexity));
  const abilities = hero.abilities.signature.map((id) => ({ id, ab: abil[id], text: atext[id] ?? {} }));
  const current = abilities[sel];
  const w = hero.weapon;

  const copy = () => {
    const lines = [name, ...[...BASE, ...WEAPON].flatMap((d) => {
      const v = d.get(hero);
      return v == null ? [] : [`${g(d.label)}\t${d.times ? '×' : d.sign && v > 0 ? '+' : ''}${i.n(v)}${d.unit ? ' ' + d.unit : ''}`];
    })];
    if (w?.falloff) lines.push(`${s.falloff}\t${i.n(w.falloff.startRange.meters)}–${i.n(w.falloff.endRange.meters)} m`);
    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  const setTab = (v: 'overview' | 'lore') => {
    const p = new URLSearchParams(params);
    if (v === 'lore') p.set('tab', 'lore'); else p.delete('tab');
    setParams(p, { replace: true });
  };

  return (
    <>
      <nav className="crumb" aria-label="breadcrumb">
        <Link to={heroesLink}>{g('citadel_voicelines_heroes')}</Link>
        <span aria-hidden="true">/</span>
        <b aria-current="page">{name}</b>
      </nav>
      <main className="hero-page">
        <ArcanumCard
          number={hero.heroId}
          name={name}
          portrait={mediaUrl(hero.images.card)}
          model={models[hero.id]}
        />
        <section className="hero-main">
          <header className="hero-top">
            <div className="hero-id">
              <h1 className="disp">{name}</h1>
              <p className="role">{t.role ? t.role : <Missing />}</p>
            </div>
            <ul className="badges">
              <li className="bdg bdg-type">{t.heroType || <Missing />}</li>
              <li className="bdg">
                {g('Citadel_HeroPage_Complexity')}
                <span className="pips" role="img" aria-label={`${hero.complexity} / ${maxComplexity}`}>
                  {Array.from({ length: maxComplexity }, (_, k) => <i key={k} className={k < hero.complexity ? 'f' : ''} />)}
                </span>
              </li>
              {hero.status === 'experimental' && <li className="bdg bdg-exp">{s.experimental}</li>}
            </ul>
          </header>

          <div className="tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'overview'} onClick={() => setTab('overview')}>{s.overview}</button>
            <button type="button" role="tab" aria-selected={tab === 'lore'} onClick={() => setTab('lore')}>
              {g('Citadel_HeroPage_Backstory').replace(/\s*[:：]\s*$/, '')}
            </button>
            {tab === 'overview' && (
              <button type="button" className="btn tabs-act" onClick={copy} aria-live="polite">
                {copied ? s.copied : s.copyValues}
              </button>
            )}
          </div>

          {tab === 'overview' ? (
            <div role="tabpanel">
              <div className="panes">
                <section className="pane">
                  <h2><span className="disp">{g('Citadel_HeroPage_BaseStats')}</span><small>{s.level1}</small></h2>
                  <StatTable rows={BASE} hero={hero} pool={pool} />
                </section>
                {w && (
                  <section className="pane">
                    <h2><span className="disp">{t.weaponName || g('citadel_build_tag_weapon')}</span><small>{g('citadel_build_tag_weapon')}</small></h2>
                    <StatTable rows={WEAPON} hero={hero} pool={pool} />
                    <table className="stats">
                      <tbody>
                        {w.bulletsPerShot > 1 && (
                          <tr><th scope="row" colSpan={3}>{fill(s.perShot, { n: i.n(w.bulletsPerShot) })}</th></tr>
                        )}
                        {w.falloff && (
                          <tr>
                            <th scope="row">{s.falloff}</th>
                            <td className="v">
                              {i.n(w.falloff.startRange.meters)}–{i.n(w.falloff.endRange.meters)}<span className="u">{' '}m</span>
                            </td>
                            <td className="r" />
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </section>
                )}
              </div>
              <Progression hero={hero} pool={pool} />

              <section className="abilities" aria-label={g('Citadel_BuildTagPicker_Abilities')}>
                <div className="ab-row" role="tablist">
                  {abilities.map((a, k) => {
                    const cd = a.ab?.properties?.AbilityCooldown?.value;
                    const passive = a.ab?.activation === 'CITADEL_ABILITY_ACTIVATION_PASSIVE';
                    const lab = a.text.labels?.AbilityCooldown;
                    return (
                      <button
                        type="button"
                        role="tab"
                        key={a.id}
                        className="ab"
                        aria-selected={k === sel}
                        onClick={() => setSel(k)}
                      >
                        <span className="ab-n inl">{SLOTS[k]}</span>
                        <span className="ab-body">
                          <b>{a.text.name ?? <Missing />}</b>
                          <small>
                            {passive ? s.passive : typeof cd === 'number' && cd > 0 ? `${lab?.label ?? ''} ${i.n(cd)}${lab?.postfix ?? ''}` : ' '}
                          </small>
                        </span>
                      </button>
                    );
                  })}
                </div>
                {current?.ab && (
                  <div className="ab-panel" role="tabpanel">
                    <h3>
                      {current.ab.image && <img src={mediaUrl(current.ab.image)} alt="" width={36} height={36} />}
                      <span className="inl">{SLOTS[sel]}</span>
                      <span className="disp">{current.text.name ?? ''}</span>
                    </h3>
                    <AbilityDetail ab={current.ab} text={current.text} heroName={name} />
                  </div>
                )}
              </section>
              {stats && <MatchStats stats={stats} hero={hero} pool={pool} text={htext} />}
              <HeroInsights heroId={hero.heroId} abilities={abilities} stats={stats} />
              <Trend heroId={hero.heroId} hero={hero.id} />
              <CounterItems heroId={hero.heroId} />
              <PatchHistory key={hero.id} kind="heroes" id={hero.id} />
            </div>
          ) : (
            <div role="tabpanel" className="lore">
              {t.playstyle && <p className="lore-lead" dangerouslySetInnerHTML={{ __html: gameHtml(t.playstyle) }} />}
              {t.lore ? <div dangerouslySetInnerHTML={{ __html: gameHtml(t.lore) }} /> : <p><Missing /></p>}
              {t.tags?.length ? <ul className="tags">{t.tags.map((x) => <li key={x}>{plain(x)}</li>)}</ul> : null}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
