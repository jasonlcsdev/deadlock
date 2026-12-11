// Carte : data/map.json et data/map/*.webp. Positions (objectifs, camps, tyroliennes, objets du decor) et images de la
// minimap viennent de deadlock-api.com, qui les tire des fichiers du jeu ; les points de vie des objectifs viennent de
// data/raw/npc_units.json (notre extraction). Les images sont copiees ici : le site ne charge rien chez un tiers.
//   node scripts/build-map.mjs [--force]
import fs from 'node:fs';
import path from 'node:path';
import { get, readJson, dataFile, section, round } from './dl-api.mjs';

const LAYERS = ['mid', 'mid_tunnels', 'rat_tunnels'];

await section('carte', dataFile('map.json'), 160, async () => {
  const map = await get('/v1/assets/map');
  if (!map?.objective_positions || !map.neutral_camps?.length) throw new Error('reponse anormale : carte');
  // importe ici : si le module manque, seule la carte est ignoree, la chaine continue
  const { default: sharp } = await import('sharp');
  const dir = dataFile('map');
  fs.mkdirSync(dir, { recursive: true });
  for (const k of LAYERS) {
    const res = await fetch(map.images[k], { signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`image ${k} : HTTP ${res.status}`);
    await sharp(Buffer.from(await res.arrayBuffer())).resize(1024, 1024, { fit: 'inside' }).webp({ quality: 86 }).toFile(path.join(dir, `${k}.webp`));
  }
  const at = (o) => [round(o.left_relative, 4), round(o.top_relative, 4)];

  // points de vie des objectifs, des fichiers du jeu
  const units = readJson(dataFile(path.join('raw', 'npc_units.json'))) ?? {};
  const hp = (k) => units[k]?.m_nMaxHealth ?? units[k]?.m_iStartingHealth ?? null;
  const boss = units.npc_super_neutral ?? {};
  const objectives = Object.entries(map.objective_positions).flatMap(([k, p]) => {
    const m = /^team([01])_(core|titan|tier2|tier1)/.exec(k);
    return m && m[2] !== 'core' ? [[m[2], +m[1], ...at(p)]] : [];
  });
  const camps = map.neutral_camps.map((c) => [c.kind, ...at(c)]);
  const points = Object.fromEntries(Object.entries(map.entities ?? {}).map(([k, l]) => [k, l.filter((e) => e.left_relative != null).map(at)]));
  // tyroliennes : courbes de Bezier, ramenees a des points relatifs de la minimap
  const rel = (x, y) => [round(x / (2 * map.radius) + 0.5, 4), round(0.5 - y / (2 * map.radius), 4)];
  const zips = (map.zipline_paths ?? []).map((z) => ({ color: z.color, points: z.P0_points.map((p) => rel(z.origin[0] + p[0], z.origin[1] + p[1])) }));
  return {
    health: {
      tier1: hp('npc_boss_tier1'), tier2: hp('npc_boss_tier2'), titan: hp('npc_boss_tier3'), barracks: hp('npc_barrack_boss'),
      midBoss: hp('npc_super_neutral'), midBossPerMinute: boss.m_iHealthGainPerMinute ?? null,
    },
    objectives, camps, points, zips,
  };
}, { ignoreForce: false });
