import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n';

interface Props {
  /** Fichier web du modele, ex. "models/inferno.glb" (media/models/manifest.json). */
  file: string;
  /** Clip de la pose d'attente (arme en main). */
  idle?: string;
  label: string;
}

/**
 * Visionneuse three.js, chargee seulement au premier retournement de la carte.
 * Materiaux extras.blend = "additive" (scripts/fix-glb.mjs) : melange additif sans ecriture de profondeur.
 * Mouvement reduit : la pose d'attente est figee, on ne rend qu'au glisser.
 */
export default function ModelViewer({ file, idle, label }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const { s } = useI18n();
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
      if (disposed) return;

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2.2));
      const sun = new THREE.DirectionalLight(0xffffff, 2.5);
      sun.position.set(2, 3, 4);
      scene.add(sun);
      const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 10000);
      const controls = new OrbitControls(cam, renderer.domElement);
      controls.enableDamping = !reduce;
      controls.enablePan = false;

      let mixer: import('three').AnimationMixer | null = null;
      const timer = new THREE.Timer();
      timer.connect(document);
      let raf = 0;

      const size = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        cam.aspect = w / Math.max(h, 1);
        cam.updateProjectionMatrix();
        renderer.render(scene, cam);
      };
      const ro = new ResizeObserver(size);
      ro.observe(el);

      const loop = (t?: number) => {
        raf = requestAnimationFrame(loop);
        timer.update(t);
        mixer?.update(timer.getDelta());
        controls.update();
        renderer.render(scene, cam);
      };

      cleanup = () => {
        cancelAnimationFrame(raf);
        timer.dispose();
        ro.disconnect();
        controls.dispose();
        scene.traverse((o) => {
          const m = o as import('three').Mesh;
          if (!m.isMesh) return;
          m.geometry.dispose();
          for (const mat of ([] as import('three').Material[]).concat(m.material)) {
            for (const v of Object.values(mat)) if (v && (v as import('three').Texture).isTexture) (v as import('three').Texture).dispose();
            mat.dispose();
          }
        });
        renderer.dispose();
        renderer.domElement.remove();
      };

      try {
        const gltf = await new GLTFLoader().loadAsync('/media/' + file);
        if (disposed) return cleanup();
        const root = gltf.scene;
        root.traverse((o) => {
          const m = o as import('three').Mesh;
          if (!m.isMesh) return;
          for (const mat of ([] as import('three').Material[]).concat(m.material)) {
            if (mat.userData?.blend === 'additive') {
              mat.blending = THREE.AdditiveBlending;
              mat.depthWrite = false;
              mat.transparent = true;
              mat.opacity = mat.userData.opacity ?? 1;
            }
          }
        });
        scene.add(root);
        const clip = gltf.animations.find((a) => a.name === idle);
        if (clip) {
          mixer = new THREE.AnimationMixer(root);
          mixer.clipAction(clip).play();
          mixer.update(0.1);
          root.updateMatrixWorld(true);
        }
        // Cadrage sur la pose d'attente.
        const box = new THREE.Box3().setFromObject(root, true);
        const sz = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
        const aspect = el.clientWidth / Math.max(el.clientHeight, 1);
        const d = Math.max(sz.y, sz.x / aspect) / (2 * Math.tan((15 * Math.PI) / 180)) * 1.12;
        cam.position.set(ctr.x, ctr.y, ctr.z + d + sz.z / 2);
        cam.near = d / 100;
        cam.far = d * 100;
        cam.updateProjectionMatrix();
        controls.target.copy(ctr);
        controls.minDistance = d * 0.35;
        controls.maxDistance = d * 2;
        controls.update();
        setState('ok');
        if (reduce) {
          mixer = null;
          controls.addEventListener('change', () => renderer.render(scene, cam));
          size();
        } else {
          loop();
        }
      } catch {
        if (!disposed) setState('error');
      }
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [file, idle]);

  return (
    <div className="viewer" ref={host} role="img" aria-label={label}>
      {state === 'loading' && <p className="viewer-note">{s.loading3d}</p>}
      {state === 'error' && <p className="viewer-note">{s.error3d}</p>}
      {state === 'ok' && <p className="viewer-hint" aria-hidden="true">{s.dragHint}</p>}
    </div>
  );
}
