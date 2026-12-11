// Relief 3D de la carte : data/map/relief.glb, tire de la carte du jeu (toute la geometrie du monde, sans textures),
// reduite aux gros volumes, soudee sur une grille, allegee et compressee (meshopt). L'export intermediaire pese 2,5 Go.
// La physique du monde, bien plus legere, ne couvre qu'une bande centrale : les batiments portent leur propre collision.
// Les sommets sont en metres, axes de l'export VRF : x = y du jeu, y = hauteur, z = x du jeu.
// A relancer apres un changement de la carte (installation locale du jeu, 3 Go libres, une dizaine de minutes) :
//   node --max-old-space-size=8192 scripts/build-map3d.mjs <dossier "game" de Deadlock> [dossier de Source2Viewer-CLI]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const [game, vrfDir = 'tools/vrf'] = process.argv.slice(2);
if (!game) throw new Error('usage : node scripts/build-map3d.mjs <dossier game> [dossier vrf]');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dl-map3d-'));
execFileSync(path.resolve(vrfDir, process.platform === 'win32' ? 'Source2Viewer-CLI.exe' : 'Source2Viewer-CLI'), [
  '-i', path.join(game, 'citadel/maps/dl_midtown.vpk'), '--vpk_filepath', 'maps/dl_midtown.vmap_c',
  '-d', '--gltf_export_format', 'gltf', '-o', tmp,
], { stdio: 'ignore' });

// decor sans volume utile vu de haut : ciel, voiles, vegetation, decalques, cables, personnages
const SKIP = /sky|cosmic|veil|fog|cloud|decal|overlay|foliage|leaf|leaves|ivy|grass|tree|branch|vine|wire|cable|rope|vfx|particle|water|glow|light_?shaft|male|female|ghost|pigeon|candle|book|newspaper/i;
const INCH = 0.0254, HALF = 10752 * 0.9 * INCH, LOW = -900 * INCH, HIGH = 2600 * INCH;
const CELL = 40 * INCH, MIN_SIZE = 220 * INCH, TRIANGLES = 380000;

const dir = path.join(tmp, 'maps');
const gltf = JSON.parse(fs.readFileSync(path.join(dir, 'dl_midtown.gltf'), 'utf8'));
const bins = gltf.buffers.map((x) => fs.openSync(path.join(dir, x.uri), 'r'));
const SIZE = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
/** Tableau d'un accesseur, lu dans son fichier ; stride en nombre de composantes. */
function read(index, width) {
  const acc = gltf.accessors[index];
  const view = gltf.bufferViews[acc.bufferView];
  const Type = SIZE[acc.componentType];
  const stride = (view.byteStride ?? width * Type.BYTES_PER_ELEMENT) / Type.BYTES_PER_ELEMENT;
  const length = (acc.count - 1) * stride + width;
  const data = new Type(length);
  fs.readSync(bins[view.buffer], new Uint8Array(data.buffer), 0, data.byteLength, (view.byteOffset ?? 0) + (acc.byteOffset ?? 0));
  return { data, stride, count: acc.count };
}

// matrices du monde (colonnes d'abord, comme glTF)
const mul = (a, b) => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((n, k) => n + a[k * 4 + (i % 4)] * b[Math.floor(i / 4) * 4 + k], 0));
function local(n) {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], [sx, sy, sz] = n.scale ?? [1, 1, 1], [tx, ty, tz] = n.translation ?? [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1,
  ];
}

const verts = [], index = [], cells = new Map(), faces = new Set();
function vertex(x, y, z) {
  const i = Math.round(x / CELL), j = Math.round(y / CELL), k = Math.round(z / CELL);
  const key = ((i + 4096) * 8192 + (j + 4096)) * 8192 + k + 4096;
  let id = cells.get(key);
  if (id === undefined) { id = verts.length / 3; cells.set(key, id); verts.push(i * CELL, j * CELL, k * CELL); }
  return id;
}

function add(prim, m) {
  const acc = gltf.accessors[prim.attributes.POSITION];
  // taille dans le monde : les petits objets ne se voient pas a l'echelle de la carte
  const size = Math.max(...[0, 1, 2].map((r) => [0, 1, 2].reduce((n, c) => n + Math.abs(m[c * 4 + r]) * (acc.max[c] - acc.min[c]), 0)));
  if (size < MIN_SIZE) return;
  const pos = read(prim.attributes.POSITION, 3);
  const world = new Float32Array(pos.count * 3);
  for (let v = 0; v < pos.count; v++) {
    const x = pos.data[v * pos.stride], y = pos.data[v * pos.stride + 1], z = pos.data[v * pos.stride + 2];
    for (let r = 0; r < 3; r++) world[v * 3 + r] = m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r];
  }
  const ids = read(prim.indices, 1);
  for (let t = 0; t < ids.count; t += 3) {
    const a = ids.data[t] * 3, b = ids.data[t + 1] * 3, c = ids.data[t + 2] * 3;
    const cx = (world[a] + world[b] + world[c]) / 3, cy = (world[a + 1] + world[b + 1] + world[c + 1]) / 3, cz = (world[a + 2] + world[b + 2] + world[c + 2]) / 3;
    if (Math.abs(cx) > HALF || Math.abs(cz) > HALF || cy < LOW || cy > HIGH) continue;
    const i = vertex(world[a], world[a + 1], world[a + 2]), j = vertex(world[b], world[b + 1], world[b + 2]), k = vertex(world[c], world[c + 1], world[c + 2]);
    if (i === j || j === k || i === k) continue;
    const key = [i, j, k].sort((p, q) => p - q).join();
    if (!faces.has(key)) { faces.add(key); index.push(i, j, k); }
  }
}

(function walk(list, parent) {
  for (const i of list) {
    const node = gltf.nodes[i];
    const m = parent ? mul(parent, local(node)) : local(node);
    if (node.mesh != null && !SKIP.test(node.name ?? '')) for (const prim of gltf.meshes[node.mesh].primitives) add(prim, m);
    if (node.children) walk(node.children, m);
  }
})(gltf.scenes[gltf.scene ?? 0].nodes, null);
bins.forEach((fd) => fs.closeSync(fd));
faces.clear();

await MeshoptSimplifier.ready;
const vertices = new Float32Array(verts);
const welded = new Uint32Array(index);
let [out] = MeshoptSimplifier.simplify(welded, vertices, 3, TRIANGLES * 3, 0.004, ['Prune']);
if (out.length > TRIANGLES * 3 * 1.3) [out] = MeshoptSimplifier.simplifySloppy(welded, vertices, 3, null, TRIANGLES * 3, 0.004);

// ne garde que les sommets utilises
const remap = new Map(), small = [];
const ids = Uint32Array.from(out, (v) => {
  let id = remap.get(v);
  if (id === undefined) { id = remap.size; remap.set(v, id); small.push(vertices[3 * v], vertices[3 * v + 1], vertices[3 * v + 2]); }
  return id;
});

const doc = new Document();
const buffer = doc.createBuffer();
const prim = doc.createPrimitive()
  .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(small)).setBuffer(buffer))
  .setIndices(doc.createAccessor().setType('SCALAR').setArray(ids).setBuffer(buffer));
doc.createScene().addChild(doc.createNode('relief').setMesh(doc.createMesh('relief').addPrimitive(prim)));
await MeshoptEncoder.ready;
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }));
const file = path.resolve(import.meta.dirname, '../data/map/relief.glb');
await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(file, doc);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`relief : ${welded.length / 3} -> ${ids.length / 3} triangles, ${(fs.statSync(file).size / 1e6).toFixed(1)} Mo`);
