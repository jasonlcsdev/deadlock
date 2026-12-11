import { useState } from 'react';
import { URLS, useJsonAll, type MapFile } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { useMore } from '../components/StatBits';
import './map.css';

const LEVELS = ['mid', 'mid_tunnels', 'rat_tunnels'] as const;
const r1000 = (v: number) => Math.round(v * 1000);
type Layer = { id: string; label: string; shape: 'dot' | 'square' | 'diamond' | 'ring'; points: [number, number][] };

export default function MapPage() {
  const { g, n, lang } = useI18n();
  const m = useMore();
  const res = useJsonAll<[MapFile]>([URLS.map]);
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('mid');
  const [off, setOff] = useState<Record<string, boolean>>({ crates: true, vents: true });
  if (res.state === 'error') return <p className="fatal">{res.error}</p>;
  if (res.state !== 'ok') return <div className="boot" aria-busy="true" />;
  const [file] = res.data;
  const hp = file.health;

  const OBJ: Record<string, [string, number | null]> = {
    tier1: [g('guardian_unit'), hp.tier1], tier2: [g('walker_unit'), hp.tier2], titan: [g('titan_unit'), hp.titan],
  };
  const camp: Record<string, string> = { weak: m.campSmall, medium: m.campMedium, strong: m.campStrong, vault: g('neutral_sinners') };
  const pts = (...keys: string[]) => keys.flatMap((k) => file.points[k] ?? []);

  // Calques : [cle, libelle, forme, points]
  const layers = ([
    ...(['weak', 'medium', 'strong', 'vault'] as const).map((k) => ({
      id: k, label: camp[k], shape: k === 'vault' ? 'diamond' : 'dot',
      points: file.camps.filter((c) => c[0] === k).map((c) => [c[1], c[2]] as [number, number]),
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

  const levelName = { mid: m.mapSurface, mid_tunnels: m.mapTunnels, rat_tunnels: m.mapRatTunnels };
  const mark = (shape: string, x: number, y: number) =>
    shape === 'square' ? <rect x={x - 6} y={y - 6} width={12} height={12} />
      : shape === 'diamond' ? <path d={`M${x} ${y - 9}L${x + 9} ${y}L${x} ${y + 9}L${x - 9} ${y}Z`} />
        : <circle cx={x} cy={y} r={shape === 'ring' ? 8 : 7} />;
  const toggle = (id: string) => setOff((o) => ({ ...o, [id]: !o[id] }));
  const num = new Intl.NumberFormat(lang.bcp47);

  return (
    <main className="map-page">
      <header className="st-head">
        <h1 className="disp">{m.mapNav}</h1>
        <p>{m.mapLead}</p>
      </header>
      <div className="map-grid">
        <div className="map-board">
          <svg viewBox="0 0 1000 1000" role="img" aria-label={m.mapNav}>
            <image href={`/data/map/${level}.webp`} width="1000" height="1000" />
            {!off.zips && file.zips.map((z, k) => (
              <polyline className="map-zip" key={k} stroke={z.color} points={z.points.map(([x, y]) => `${r1000(x)},${r1000(y)}`).join(' ')} />
            ))}
            {layers.filter((l) => !off[l.id]).map((l) => (
              <g className={`mk mk-${l.id}`} key={l.id}>
                <title>{l.label}</title>
                {l.points.map(([x, y], k) => <g key={k}>{mark(l.shape, r1000(x), r1000(y))}</g>)}
              </g>
            ))}
            {!off.objectives && file.objectives.map(([kind, team, x, y], k) => (
              <g className={`mk-obj team${team}`} key={k}>
                <title>{`${OBJ[kind][0]} · ${m.hp} ${num.format(OBJ[kind][1] ?? 0)}`}</title>
                <rect x={r1000(x) - 14} y={r1000(y) - 14} width={28} height={28} />
                <text x={r1000(x)} y={r1000(y) + 7}>{kind === 'tier1' ? '1' : kind === 'tier2' ? '2' : '★'}</text>
              </g>
            ))}
          </svg>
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
                  <svg className={`sw mk mk-${l.id}`} viewBox="0 0 20 20" aria-hidden="true">{mark(l.shape, 10, 10)}</svg>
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
}
