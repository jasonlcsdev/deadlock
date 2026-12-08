// Exporte les modeles 3D des heros jouables en .glb, avec seulement les maillages visibles par defaut.
//
// Un modele Source 2 contient toutes ses variantes (flacon en main, forme gonflee de Viscous, contours...).
// Le bloc DATA du .vmdl_c donne m_meshGroups, m_refMeshGroupMasks (un masque de groupe par maillage, indexe par
// m_nMeshIndex) et m_nDefaultMeshGroupMask ; le bloc CTRL donne les noms des maillages integres (embedded_meshes).
// Un maillage est visible par defaut si (masque du maillage & masque par defaut) != 0.
//
//   node scripts/build-models.mjs [hero_inferno ...]   sans argument : tous les heros jouables
// Sortie : extract/models/<chemin du modele>.glb (+ textures PNG a cote), extract/models/manifest.json
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const GAME = process.env.DEADLOCK_DIR ?? 'F:/SteamLibrary/steamapps/common/Deadlock';
const VPK = join(GAME, 'game/citadel/pak01_dir.vpk');
const CLI = process.env.VRF_CLI ?? join(root, 'tools/vrf/Source2Viewer-CLI.exe'); // VRF_CLI : version Linux (serveur)
const OUT = join(root, 'extract/models');
// attente arme en main (primary_stand_idle ; weapon_stand_idle chez les heros recents), pose de la fiche heros,
// ecran de selection. Ordre = preference de la visionneuse pour la pose par defaut.
// Les heros recents ont chacun leur nom (primary_idle, weapon_idle, weapon_stand_idle1, aim_idle, ui_pose...).
export const ANIMS = [
  'primary_stand_idle', 'weapon_stand_idle', 'primary_idle', 'weapon_idle', 'weapon_stand_idle1', 'aim_idle',
  'ui_hero_pose', 'ui_pose', 'ui_hero_select_loop', 'ui_hero_select', 'out_of_combat_stand_idle',
];

/** Noms des animations presentes dans un .glb (lecture du bloc JSON). */
function glbAnimations(file) {
  const b = readFileSync(file);
  const j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8'));
  return (j.animations ?? []).map((a) => a.name);
}

const cli = (args) => execFileSync(CLI, ['-i', VPK, ...args], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });

/** Lit un tableau de nombres ou de chaines KV3 qui suit `cle =` dans le texte du bloc. */
function kvArray(text, key) {
  const m = new RegExp(`\\b${key} = \\s*\\[([^\\]]*)\\]`).exec(text);
  if (!m) return null;
  // nombres en BigInt : les masques sont des uint64 (18446744073709551615 = tout visible) que Number tronque
  return [...m[1].matchAll(/"([^"]*)"|(-?\d+)/g)].map((x) => (x[1] !== undefined ? x[1] : BigInt(x[2])));
}

export function meshInfo(vmdl) {
  const text = cli(['-f', vmdl, '-b', 'DATA,CTRL']);
  const groups = kvArray(text, 'm_meshGroups') ?? [];
  const masks = kvArray(text, 'm_refMeshGroupMasks') ?? [];
  const def = BigInt(/m_nDefaultMeshGroupMask = (\d+)/.exec(text)?.[1] ?? 1);
  const meshes = [...text.matchAll(/m_Name = "([^"]+)"\s+m_nMeshIndex = (\d+)/g)].map((m) => {
    const index = Number(m[2]);
    const mask = masks[index] ?? 1n;
    const inGroups = groups.filter((_, g) => mask & (1n << BigInt(g)));
    return { name: m[1], index, mask: mask.toString(), groups: inGroups, visible: (mask & def) !== 0n };
  });
  return { defaultMask: def.toString(), groups, meshes };
}

const heroes = JSON.parse(readFileSync(join(root, 'data/heroes.json'), 'utf8')).filter((h) => h.playable);
const only = process.argv.slice(2);
const todo = only.length ? heroes.filter((h) => only.includes(h.id)) : heroes;
mkdirSync(OUT, { recursive: true });
const manifestPath = join(OUT, 'manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};

let bad = 0;
for (const h of todo) {
  const vmdl = `${h.model}_c`;
  try {
    const info = meshInfo(vmdl);
    // niveau de detail principal seulement (les <nom>_lod1.._lod3 sont des versions allegees) ;
    // sans les coques de contour (viscous.bodyoutline : rendue en jeu par un shader de contour, opaque et
    // blanche hors du jeu, elle recouvre tout le corps).
    const keep = info.meshes
      .filter((m) => m.visible && !/_lod\d+$/.test(m.name) && !/outline/i.test(m.name))
      .map((m) => m.name);
    if (!keep.length) throw new Error('aucun maillage visible par defaut');
    // Quelques animations seulement (317 clips = 200 Mo pour un heros) : au repos, les armes sont liees a un os
    // place a l'origine, c'est l'animation qui les met en main. Les clips absents d'un modele sont ignores.
    cli(['-f', vmdl, '-o', OUT, '--gltf_export_format', 'glb', '--gltf_textures_adapt', '--gltf_mesh_list', keep.join(','),
      '--gltf_animation_list', ANIMS.join(','), '-q']);
    const glb = join(OUT, h.model.replace(/\.vmdl$/, '.glb'));
    if (!existsSync(glb)) throw new Error(`glb absent : ${glb}`);
    // idle = pose par defaut de la visionneuse : premier clip de ANIMS present dans le modele
    const animations = glbAnimations(glb);
    // certains clips portent leur chemin complet (models/heroes_wip/inferno/clips/weapon_stand_idle) : on compare
    // la fin du nom, en preferant le nom court ; idle garde le nom exact a jouer.
    const base = (n) => n.split('/').pop();
    const idle = ANIMS.map((a) => animations.find((n) => n === a) ?? animations.find((n) => base(n) === a)).find(Boolean) ?? null;
    manifest[h.id] = { model: h.model, glb: h.model.replace(/\.vmdl$/, '.glb'), idle, animations, ...info };
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 1)); // a chaque modele : une interruption ne perd rien
    const hidden = info.meshes.filter((m) => !m.visible).map((m) => m.name);
    console.log(`${h.id.padEnd(18)} garde ${keep.length} : ${keep.join(', ')}${hidden.length ? `  | cache : ${hidden.join(', ')}` : ''}`);
  } catch (e) {
    bad++;
    console.log(`ECHEC ${h.id} : ${e.message.split('\n')[0]}`);
  }
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
console.log(`\n${todo.length - bad}/${todo.length} modeles exportes, manifeste : ${manifestPath}`);
if (bad) process.exit(1);
