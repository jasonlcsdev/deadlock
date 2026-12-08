// Corrige les materiaux des .glb exportes par Source2Viewer, d'apres les parametres Source 2 gardes dans
// material.extras.vmat. Reecrit seulement le bloc JSON du .glb (le binaire ne change pas).
//
// - Auto-illumination : l'export met emissiveFactor = teinte (g_vSelfIllumTint1) sans son intensite
//   g_flSelfIllumScale1. Quand l'intensite est < 1 (Viscous : 0.02), le corps sortait en blanc pur :
//   on multiplie emissiveFactor par l'intensite. Au-dessus de 1 (Infernus : 10), la teinte seule rend deja
//   une lueur pleine : on ne touche pas.
// - Melange additif (F_ADDITIVE_BLEND : flammes, lueurs) : glTF ne le connait pas ; on ajoute
//   extras.blend = "additive" et extras.opacity (g_flOpacityScale1) pour la visionneuse.
//
//   node scripts/fix-glb.mjs [fichier.glb ...]   sans argument : tous les .glb du manifeste
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function readGlb(buf) {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('pas un fichier glb');
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const rest = buf.subarray(20 + jsonLen); // blocs suivants (BIN), tels quels
  return { json, rest };
}

function writeGlb({ json, rest }) {
  let text = Buffer.from(JSON.stringify(json), 'utf8');
  const pad = (4 - (text.length % 4)) % 4;
  text = Buffer.concat([text, Buffer.alloc(pad, 0x20)]);
  const head = Buffer.alloc(20);
  head.writeUInt32LE(0x46546c67, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(20 + text.length + rest.length, 8);
  head.writeUInt32LE(text.length, 12);
  head.writeUInt32LE(0x4e4f534a, 16); // "JSON"
  return Buffer.concat([head, text, rest]);
}

export function fixMaterials(json) {
  const changes = [];
  for (const m of json.materials ?? []) {
    const v = m.extras?.vmat;
    if (!v) continue;
    const scale = v.FloatParams?.g_flSelfIllumScale1;
    if (m.emissiveFactor && typeof scale === 'number' && scale < 1 && !m.extras.emissiveScaled) {
      m.emissiveFactor = m.emissiveFactor.map((c) => c * scale);
      m.extras.emissiveScaled = scale;
      changes.push(`${m.name}: emission x${scale}`);
    }
    if (v.IntParams?.F_ADDITIVE_BLEND && m.extras.blend !== 'additive') {
      m.extras.blend = 'additive';
      m.extras.opacity = v.FloatParams?.g_flOpacityScale1 ?? 1;
      changes.push(`${m.name}: additif`);
    }
  }
  return changes;
}

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : Object.values(JSON.parse(readFileSync(join(root, 'extract/models/manifest.json'), 'utf8'))).map((m) => join(root, 'extract/models', m.glb));
for (const f of files) {
  const glb = readGlb(readFileSync(f));
  const changes = fixMaterials(glb.json);
  if (changes.length) writeFileSync(f, writeGlb(glb));
  console.log(`${f.split(/[\\/]/).pop().padEnd(16)} ${changes.length ? changes.join(' ; ') : '-'}`);
}
