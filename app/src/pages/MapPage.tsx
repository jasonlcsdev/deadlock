import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { URLS, useJsonAll, type MapFile, type MapPoint } from '../lib/data';
import Map2D from '../components/Map2D';
import Map3D, { type Marks, type Shape } from '../components/Map3D';
import { useI18n } from '../lib/i18n';
import { useMore } from '../components/StatBits';
import './map.css';

const LEVELS = ['mid', 'mid_tunnels', 'rat_tunnels'] as const;
/** Au-dessus du plus haut element : rien n'est coupe. */
const TOP = 2600;
/** Coupe de depart : les rues restent visibles entre les immeubles. */
const CUT = 1500;
type Layer = { id: string; label: string; shape: Shape; points: MapPoint[] };
const COLORS: Record<string, string> = {
  weak: '#c7e6a1', medium: '#f2c14e', strong: '#ee6c4d', vault: '#d58cf5', urn: '#6fe3ff', buffs: '#ffffff', rift: '#ff5fa2',
  shops: '#7aa2ff', statues: '#ffd700', crates: '#b08968', snacks: '#8fe388', teleporters: '#4dd0c1', pads: '#ff9f43', vents: '#c9ced6',
};
const TEAM = ['#b98a1e', '#2f55b8'];

export default function MapPage() {
  const { g, n, lang } = useI18n();
  const m = useMore();
  const res = useJsonAll<[MapFile]>([URLS.map]);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('mid');
  const [off, setOff] = useState<Record<string, boolean>>({ crates: true, vents: true });
  const [params, setParams] = useSearchParams();
  const three = params.get('view') === '3d';
  const [cut, setCut] = useState(CUT);
  const [reset, setReset] = useState(0);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
  const onTip = useCallback((t: { text: string; x: number; y: number } | null) => setTip(t), []);
  const file = res.state === 'ok' ? res.data[0] : null;
  const view = useMemo(() => (file ? build(file) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [file, off, lang]);
  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (!file || !view) return <div className="boot" aria-busy="true" />;
  const hp = file.health;
  const { layers, marks, zips, num } = view;
  const levelName = { mid: m.mapSurface, mid_tunnels: m.mapTunnels, rat_tunnels: m.mapRatTunnels };
  const toggle = (id: string) => setOff((o) => ({ ...o, [id]: !o[id] }));
  const mode = (to: boolean) => { setTip(null); setParams(to ? { view: '3d' } : {}, { replace: true }); };
  const image = `/data/map/${level}.webp`;

  return (
    <main className="map-page">
      <header className="st-head">
        <h1 className="disp">{m.mapNav}</h1>
        <p>{m.mapLead}</p>
      </header>
      <div className="map-grid">
        <div className="map-main">
          <div className="map-board">
            {three
              ? <Map3D marks={marks} zips={zips} image={image} cut={cut >= TOP ? 1e6 : cut} reset={reset} label={m.mapNav} onTip={onTip} />
              : <Map2D marks={marks} zips={zips} image={image} reset={reset} label={m.mapNav} onTip={onTip} />}
            <div className="map-view" role="group">
              {[false, true].map((to) => <button type="button" key={String(to)} aria-pressed={to === three} onClick={() => mode(to)}>{to ? '3D' : '2D'}</button>)}
              <button type="button" onClick={() => setReset((k) => k + 1)}>{m.mapReset}</button>
            </div>
            {tip && <p className="map-tip" style={{ left: tip.x, top: tip.y }}>{tip.text}</p>}
          </div>
          {three && (
            <div className="map-tools">
              <label>{m.mapCut}<input type="range" min={-600} max={TOP} step={50} value={cut} onChange={(e) => setCut(+e.target.value)} /></label>
              <p>{m.mapHint}</p>
            </div>
          )}
        </div>
        <aside className="map-side">
          <div className="map-levels" role="group" aria-label={m.mapLevel}>
            {LEVELS.map((l) => <button type="button" key={l} aria-pressed={l === level} onClick={() => setLevel(l)}>{levelName[l]}</button>)}
          </div>
          <ul className="map-layers">
            <li><label><input type="checkbox" checked={!off.objectives} onChange={() => toggle('objectives')} /><i className="sw sw-obj" />{m.objectivesTitle}</label></li>
            <li><label><input type="checkbox" checked={!off.zips} onChange={() => toggle('zips')} /><i className="sw sw-zip" />{g('guide_movement_zipline_header')}</label></li>
            {layers.map((l) => (
              <li key={l.id}>
                <label>
                  <input type="checkbox" checked={!off[l.id]} onChange={() => toggle(l.id)} />
                  <i className={`sw sw-${l.shape}`} style={{ background: COLORS[l.id] }} />
                  {l.label}<small>{n(l.points.length)}</small>
                </label>
              </li>
            ))}
          </ul>
          <table className="map-hp">
            <caption>{m.objectivesTitle} · {m.hp}</caption>
            <tbody>
              {([
                [g('guardian_unit'), hp.tier1], [g('walker_unit'), hp.tier2], [g('Citadel_Hud_KillFeedBarracksBoss'), hp.barracks],
                [g('titan_unit'), hp.titan], [g('Objective_MidBoss'), hp.midBoss],
              ] as [string, number | null][]).filter(([k, v]) => k && v).map(([k, v], i) => (
                <tr key={i}>
                  <th scope="row">{k}</th>
                  <td>{num.format(v!)}{i === 4 && hp.midBossPerMinute ? <small>{m.hpGrowth.replace('{n}', num.format(hp.midBossPerMinute))}</small> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="map-note">{m.mapNote} <a href={file.url} rel="noopener">{file.source}</a></p>
        </aside>
      </div>
    </main>
  );

  /** Calques visibles, communs aux vues 2D et 3D. */
  function build(file: MapFile) {
  const hp = file.health;
  const num = new Intl.NumberFormat(lang.bcp47);

  const OBJ: Record<string, [string, number | null]> = {
    tier1: [g('guardian_unit'), hp.tier1], tier2: [g('walker_unit'), hp.tier2], titan: [g('titan_unit'), hp.titan],
  };
  const camp: Record<string, string> = { weak: m.campSmall, medium: m.campMedium, strong: m.campStrong, vault: g('neutral_sinners') };
  const pts = (...keys: string[]) => keys.flatMap((k) => file.points[k] ?? []);

  // Calques : [cle, libelle, forme, points]
  const layers = ([
    ...(['weak', 'medium', 'strong', 'vault'] as const).map((k) => ({
      id: k, label: camp[k], shape: k === 'vault' ? 'diamond' : 'dot',
      points: file.camps.filter((c) => c[0] === k).map((c) => [c[1], c[2], c[3]] as MapPoint),
    })),
    { id: 'urn', label: g('ability_golden_idol'), shape: 'ring', points: pts('soul_urn_spawns', 'soul_urn_pads') },
    { id: 'buffs', label: g('citadel_chatwheel_label_bridge_buff_here'), shape: 'diamond', points: pts('bridge_buffs') },
    { id: 'rift', label: g('HeroTesting_Rift'), shape: 'ring', points: pts('unstable_rifts') },
    { id: 'shops', label: g('citadel_settings_shop'), shape: 'square', points: pts('shops') },
    { id: 'statues', label: g('Citadel_ShopStats_GoldenStatues'), shape: 'square', points: pts('golden_statues') },
    { id: 'crates', label: m.mapCrates, shape: 'square', points: pts('crates', 'tough_crates') },
    { id: 'snacks', label: g('HeroTesting_HealingSnacks'), shape: 'dot', points: pts('healing_snacks') },
    { id: 'teleporters', label: m.mapTeleporters, shape: 'ring', points: pts('teleporters') },
    { id: 'pads', label: g('ability_bounce_pad'), shape: 'diamond', points: pts('bounce_pads') },
    { id: 'vents', label: m.mapVents, shape: 'dot', points: pts('steam_vents') },
  ] as Layer[]).filter((l) => l.points.length && l.label);

  const marks: Marks[] = layers.filter((l) => !off[l.id]).map((l) => ({
    id: l.id, color: COLORS[l.id], shape: l.shape, points: l.points.map((at) => ({ at, tip: l.label })),
  }));
  if (!off.objectives) {
    for (const team of [0, 1]) {
      marks.push({
        id: `team${team}`, color: TEAM[team], shape: 'square',
        points: file.objectives.filter((o) => o[1] === team).map(([kind, , x, y, z]) => ({
          at: [x, y, z] as MapPoint, tip: `${OBJ[kind][0]} · ${m.hp} ${num.format(OBJ[kind][1] ?? 0)}`,
          text: kind === 'tier1' ? '1' : kind === 'tier2' ? '2' : '★',
        })),
      });
    }
  }
  return { layers, marks, zips: off.zips ? [] : file.zips, num };
  }
}
