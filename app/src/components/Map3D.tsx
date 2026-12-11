import { useEffect, useRef, useState } from 'react';
import type { MapPoint } from '../lib/data';
import { useI18n } from '../lib/i18n';

export type Shape = 'dot' | 'square' | 'diamond' | 'ring';
export interface Marks { id: string; color: string; shape: Shape; points: { at: MapPoint; tip: string; text?: string }[] }

interface Props {
  marks: Marks[];
  zips: { color: string; points: MapPoint[] }[];
  /** Image de la minimap posee sur le relief. */
  image: string;
  /** Rien n'est dessine au-dessus de cette hauteur (unites du jeu) : toits, ponts, jusqu'aux tunnels. */
  cut: number;
  /** Change pour revenir au point de vue de depart. */
  reset: number;
  label: string;
  onTip: (tip: { text: string; x: number; y: number } | null) => void;
}

/** Demi-cote de la minimap en unites du jeu (rayon de la carte). */
const R = 10752;
/** L'export du relief est en metres. */
const INCH = 0.0254;
const PX = 64;
type Three = typeof import('three');
interface World {
  THREE: Three;
  scene: import('three').Scene;
  marks: import('three').Group;
  zips: import('three').Group;
  material: import('three').MeshLambertMaterial;
  plane: import('three').Plane;
  controls: import('three/examples/jsm/controls/OrbitControls.js').OrbitControls;
  draw: () => void;
  /** Positions des marques visibles, pour l'info-bulle. */
  spots: { v: import('three').Vector3; tip: string }[];
}

// x vers l'est, y vers le haut, z vers le sud
const place = (THREE: Three, [x, y, z]: MapPoint, lift = 0) => new THREE.Vector3((x - 0.5) * 2 * R, (z ?? 0) + lift, (y - 0.5) * 2 * R);

function badge(shape: Shape, color: string, text?: string) {
  const c = document.createElement('canvas');
  c.width = c.height = PX;
  const g = c.getContext('2d')!;
  const m = PX / 2, r = PX / 2 - 6;
  g.beginPath();
  if (shape === 'square') g.rect(m - r * 0.82, m - r * 0.82, r * 1.64, r * 1.64);
  else if (shape === 'diamond') { g.moveTo(m, m - r); g.lineTo(m + r, m); g.lineTo(m, m + r); g.lineTo(m - r, m); g.closePath(); }
  else g.arc(m, m, shape === 'ring' ? r : r * 0.85, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = text ? '#fff' : '#141618';
  g.stroke();
  if (text) {
    g.fillStyle = '#fff';
    g.font = `700 ${PX * 0.55}px sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, m, m + 3);
  }
  return c;
}

function empty(group: import('three').Group) {
  group.traverse((o) => {
    const m = o as import('three').Mesh;
    m.geometry?.dispose();
    const mat = m.material as import('three').PointsMaterial | undefined;
    mat?.map?.dispose();
    mat?.dispose();
  });
  group.clear();
}

/**
 * Carte en relief (three.js, charge a la demande) : data/map/relief.glb, geometrie du jeu allegee, habillee de la minimap.
 * Rien n'est anime : une image n'est calculee que quand le point de vue ou les calques changent.
 */
export default function Map3D({ marks, zips, image, cut, reset, label, onTip }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const { s } = useI18n();
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');

  useEffect(() => {
    const el = host.current!;
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      const THREE = await import('three');
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
      const { MeshoptDecoder } = await import('three/examples/jsm/libs/meshopt_decoder.module.js');
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x14161a);
      renderer.localClippingEnabled = true;
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3d48, 2.4));
      const sun = new THREE.DirectionalLight(0xffffff, 2);
      sun.position.set(0.4, 1, 0.6);
      scene.add(sun);
      const cam = new THREE.PerspectiveCamera(38, 1, 100, 200000);
      cam.position.set(0, 24000, 19000);
      const controls = new OrbitControls(cam, renderer.domElement);
      controls.maxPolarAngle = Math.PI * 0.47;
      controls.minDistance = 1500;
      controls.maxDistance = 48000;
      controls.screenSpacePanning = false;
      controls.zoomToCursor = true;
      controls.saveState();
      const draw = () => renderer.render(scene, cam);
      controls.addEventListener('change', draw);

      const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6);
      const material = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, flatShading: true, clippingPlanes: [plane] });
      const w: World = { THREE, scene, marks: new THREE.Group(), zips: new THREE.Group(), material, plane, controls, draw, spots: [] };
      scene.add(w.zips, w.marks);

      const size = () => {
        const width = el.clientWidth, height = el.clientHeight;
        renderer.setSize(width, height, false);
        cam.aspect = width / Math.max(height, 1);
        // ecran etroit : champ plus ouvert pour garder toute la carte
        cam.fov = Math.min(75, 38 * Math.max(1, 1.1 / cam.aspect));
        cam.updateProjectionMatrix();
        draw();
      };
      const ro = new ResizeObserver(size);
      ro.observe(el);

      const hit = (e: PointerEvent) => {
        if (e.buttons) return onTip(null);
        const box = renderer.domElement.getBoundingClientRect();
        const x = e.clientX - box.left, y = e.clientY - box.top;
        let best: string | null = null, near = 14 * 14;
        const v = new THREE.Vector3();
        for (const s of w.spots) {
          v.copy(s.v).project(cam);
          if (v.z > 1) continue;
          const d = ((v.x + 1) / 2 * box.width - x) ** 2 + ((1 - v.y) / 2 * box.height - y) ** 2;
          if (d < near) { near = d; best = s.tip; }
        }
        onTip(best ? { text: best, x, y } : null);
      };
      const leave = () => onTip(null);
      renderer.domElement.addEventListener('pointermove', hit);
      renderer.domElement.addEventListener('pointerup', hit);
      renderer.domElement.addEventListener('pointerleave', leave);

      cleanup = () => {
        ro.disconnect();
        controls.dispose();
        empty(w.marks);
        empty(w.zips);
        scene.traverse((o) => (o as import('three').Mesh).geometry?.dispose());
        material.map?.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        world.current = null;
      };

      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      const gltf = await loader.loadAsync(`/data/map/relief.glb?v=${import.meta.env.VITE_BUILD}`);
      if (disposed) return;
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((o) => {
        const mesh = o as import('three').Mesh;
        if (!mesh.isMesh) return;
        // sommets de l'export : (y du jeu, hauteur, x du jeu) en metres, quantifies ; projection de la minimap vue de dessus
        const src = mesh.geometry.getAttribute('position');
        const pos = new Float32Array(src.count * 3);
        const uv = new Float32Array(src.count * 2);
        const v = new THREE.Vector3();
        for (let i = 0; i < src.count; i++) {
          v.fromBufferAttribute(src, i).applyMatrix4(mesh.matrixWorld).divideScalar(INCH);
          const x = v.z, y = v.x;
          pos.set([x, v.y, -y], i * 3);
          uv.set([x / (2 * R) + 0.5, y / (2 * R) + 0.5], i * 2);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        geo.setIndex(mesh.geometry.index);
        scene.add(new THREE.Mesh(geo, material));
      });
      world.current = w;
      setState('ok');
      size();
    })().catch(() => !disposed && setState('error'));
    return () => { disposed = true; cleanup(); };
  }, [onTip]);

  // minimap sur un fond ardoise : ses zones transparentes restent lisibles
  useEffect(() => {
    const w = world.current;
    if (!w) return;
    let live = true;
    const img = new Image();
    img.onload = () => {
      if (!live) return;
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext('2d')!;
      g.fillStyle = '#444b5c';
      g.fillRect(0, 0, c.width, c.height);
      // ajoutee au fond : les rues, presque noires sur la minimap, restent distinctes
      g.globalCompositeOperation = 'lighter';
      g.filter = 'brightness(1.7)';
      g.drawImage(img, 0, 0);
      const tex = new w.THREE.CanvasTexture(c);
      tex.colorSpace = w.THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      w.material.map?.dispose();
      w.material.map = tex;
      w.material.needsUpdate = true;
      w.draw();
    };
    img.src = image;
    return () => { live = false; };
  }, [image, state]);

  useEffect(() => {
    const w = world.current;
    if (!w) return;
    const { THREE } = w;
    // carte etroite (telephone) : des marques plus petites
    const ratio = Math.min(window.devicePixelRatio, 2) * Math.min(1, Math.max(0.6, (host.current?.clientWidth ?? 900) / 800));
    empty(w.marks);
    w.spots = [];
    for (const layer of marks) {
      const groups = new Map<string, typeof layer.points>();
      for (const p of layer.points) groups.set(p.text ?? '', [...(groups.get(p.text ?? '') ?? []), p]);
      for (const [text, points] of groups) {
        const spots = points.map((p) => ({ v: place(THREE, p.at, 90), tip: p.tip }));
        w.spots.push(...spots);
        const tex = new THREE.CanvasTexture(badge(layer.shape, layer.color, text || undefined));
        tex.colorSpace = THREE.SRGBColorSpace;
        const dots = new THREE.Points(
          new THREE.BufferGeometry().setFromPoints(spots.map((s) => s.v)),
          new THREE.PointsMaterial({ map: tex, size: (text ? 28 : 15) * ratio, sizeAttenuation: false, transparent: true, depthTest: false }),
        );
        dots.renderOrder = text ? 2 : 1;
        w.marks.add(dots);
      }
    }
    w.draw();
  }, [marks, state]);

  useEffect(() => {
    const w = world.current;
    if (!w) return;
    const { THREE } = w;
    empty(w.zips);
    for (const z of zips) {
      if (z.points.length < 2) continue;
      const curve = new THREE.CatmullRomCurve3(z.points.map((p) => place(THREE, p)));
      w.zips.add(new THREE.Mesh(
        new THREE.TubeGeometry(curve, z.points.length * 4, 38, 5),
        new THREE.MeshBasicMaterial({ color: z.color }),
      ));
    }
    w.draw();
  }, [zips, state]);

  useEffect(() => {
    const w = world.current;
    if (!w) return;
    w.plane.constant = cut;
    w.draw();
  }, [cut, state]);

  useEffect(() => {
    if (!reset) return;
    world.current?.controls.reset();
    world.current?.draw();
  }, [reset]);

  return (
    <div className="map-3d" ref={host} role="img" aria-label={label} aria-busy={state === 'loading'} data-state={state}>
      {state === 'error' && <p className="map-error">{s.error3d}</p>}
    </div>
  );
}
