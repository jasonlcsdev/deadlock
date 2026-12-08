// Chaine complete : fichiers du jeu -> data/*.json.
//   node scripts/build-all.mjs            extrait puis construit
//   node scripts/build-all.mjs --no-extract  reconstruit depuis extract/ deja present
//   ... --models                             ajoute les icones, portraits et modeles 3D des heros, puis media/ (version web)
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const GAME = process.env.DEADLOCK_DIR ?? 'F:/SteamLibrary/steamapps/common/Deadlock';
const VPK = join(GAME, 'game/citadel/pak01_dir.vpk');
const CLI = process.env.VRF_CLI ?? join(root, 'tools/vrf/Source2Viewer-CLI.exe'); // VRF_CLI : version Linux (serveur)

const IMAGE_DIRS = ['heroes', 'hud', 'items', 'upgrades', 'events'];

const run = (label, cmd, args) => {
  const t = Date.now();
  console.log(`\n== ${label}`);
  execFileSync(cmd, args, { cwd: root, stdio: 'inherit' });
  console.log(`== ${label} : ${((Date.now() - t) / 1000).toFixed(1)} s`);
};

if (!process.argv.includes('--no-extract')) {
  if (!existsSync(CLI)) throw new Error(`Source2Viewer-CLI introuvable : ${CLI}`);
  if (!existsSync(VPK)) throw new Error(`VPK introuvable : ${VPK} (variable DEADLOCK_DIR ?)`);
  run('Extraction des donnees', CLI, ['-i', VPK, '-e', 'vdata_c', '-f', 'scripts/', '-o', join(root, 'extract'), '-d', '-q']);
  if (process.argv.includes('--models')) {
    // images referencees par les donnees (heros, capacites, objets) : decodees en PNG / SVG dans extract/images.
    // Avant les donnees : leur champ `extracted` dit si l'image est presente.
    run('Icones et portraits', CLI, ['-i', VPK, '-f', IMAGE_DIRS.map((d) => `panorama/images/${d}/`).join(','), '-o', join(root, 'extract/images'), '-d', '-q']);
  }
}
run('JSON brut', process.execPath, ['scripts/dump-raw.mjs']);
run('Heros', process.execPath, ['scripts/build-heroes.mjs']);
run('Objets et capacites', process.execPath, ['scripts/build-abilities.mjs']);
run('Libelles interface', process.execPath, ['scripts/build-ui.mjs']);
run('Version des donnees', process.execPath, ['scripts/build-meta.mjs']);
if (process.argv.includes('--models')) {
  run('Modeles 3D', process.execPath, ['scripts/build-models.mjs']);
  run('Materiaux des modeles', process.execPath, ['scripts/fix-glb.mjs']);
  run('Medias pour le web', process.execPath, ['scripts/optimize-media.mjs']);
}
console.log('\nTermine.');
