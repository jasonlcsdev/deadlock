import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { MapPoint } from '../lib/data';
import type { Marks, Shape } from './Map3D';

interface Props {
  marks: Marks[];
  zips: { color: string; points: MapPoint[] }[];
  image: string;
  reset: number;
  label: string;
  onTip: (tip: { text: string; x: number; y: number } | null) => void;
}

const MAX = 8;
/** Coin haut gauche (x, y) et grossissement k de la partie visible d'un carre de 1000 de cote. */
interface View { x: number; y: number; k: number }
const FULL: View = { x: 0, y: 0, k: 1 };
const r1000 = (v: number) => Math.round(v * 1000);

function clamp({ x, y, k }: View): View {
  const kk = Math.min(MAX, Math.max(1, k));
  const max = 1000 - 1000 / kk;
  return { k: kk, x: Math.min(max, Math.max(0, x)), y: Math.min(max, Math.max(0, y)) };
}

function mark(shape: Shape) {
  return shape === 'square' ? <rect x={-6} y={-6} width={12} height={12} />
    : shape === 'diamond' ? <path d="M0 -9L9 0L0 9L-9 0Z" />
      : <circle r={shape === 'ring' ? 8 : 7} />;
}

/** Carte a plat : molette, pincement et glisser pour zoomer et se deplacer, info-bulle au survol ou au toucher. */
export default function Map2D({ marks, zips, image, reset, label, onTip }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const [view, setView] = useState(FULL);
  const fingers = useRef(new Map<number, [number, number]>());

  useEffect(() => setView(FULL), [reset]);

  /** Zoom autour d'un point de l'ecran. */
  const zoom = (factor: number, cx: number, cy: number) => {
    const box = svg.current!.getBoundingClientRect();
    const side = Math.min(box.width, box.height);
    const u = (cx - box.left - (box.width - side) / 2) / side, v = (cy - box.top - (box.height - side) / 2) / side;
    setView((old) => {
      const k = Math.min(MAX, Math.max(1, old.k * factor));
      return clamp({ k, x: old.x + u * (1000 / old.k - 1000 / k), y: old.y + v * (1000 / old.k - 1000 / k) });
    });
  };

  useEffect(() => {
    const el = svg.current!;
    const wheel = (e: WheelEvent) => {
      // dezoomer une carte entiere ne fait rien : la page defile
      if (e.deltaY > 0 && el.viewBox.baseVal.width >= 1000) return;
      e.preventDefault();
      onTip(null);
      zoom(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [onTip]);

  const tip = (e: PointerEvent) => {
    const found = (e.target as Element).closest('[data-tip]');
    const box = svg.current!.parentElement!.getBoundingClientRect();
    onTip(found ? { text: found.getAttribute('data-tip')!, x: e.clientX - box.left, y: e.clientY - box.top } : null);
  };
  const down = (e: PointerEvent) => {
    fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
    svg.current!.setPointerCapture(e.pointerId);
    tip(e);
  };
  const move = (e: PointerEvent) => {
    const before = fingers.current.get(e.pointerId);
    if (!before) { if (e.pointerType === 'mouse') tip(e); return; }
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
    fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (other) {
      const was = Math.hypot(before[0] - other[0], before[1] - other[1]);
      if (was) zoom(Math.hypot(e.clientX - other[0], e.clientY - other[1]) / was, (e.clientX + other[0]) / 2, (e.clientY + other[1]) / 2);
      return;
    }
    const dx = e.clientX - before[0], dy = e.clientY - before[1];
    if (Math.abs(dx) + Math.abs(dy) < 1) return;
    const box = svg.current!.getBoundingClientRect();
    const unit = 1000 / Math.min(box.width, box.height);
    if (view.k > 1) onTip(null);
    setView((old) => clamp({ k: old.k, x: old.x - dx * unit / old.k, y: old.y - dy * unit / old.k }));
  };
  const up = (e: PointerEvent) => { fingers.current.delete(e.pointerId); };

  // les marques grossissent moins vite que le fond : elles se separent en zoomant
  const scale = 1 / view.k ** 0.7;

  return (
    <svg
      ref={svg} viewBox={`${view.x} ${view.y} ${1000 / view.k} ${1000 / view.k}`} role="img" aria-label={label}
      className={view.k > 1 ? 'zoomed' : undefined}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') onTip(null); }}
    >
      <image href={image} width="1000" height="1000" />
      {zips.map((z, k) => (
        <polyline className="map-zip" key={k} stroke={z.color} points={z.points.map(([x, y]) => `${r1000(x)},${r1000(y)}`).join(' ')} />
      ))}
      {marks.map((l) => (
        <g className={l.id.startsWith('team') ? 'mk-obj' : 'mk'} fill={l.color} key={l.id}>
          {l.points.map(({ at: [x, y], tip: text, text: sign }, k) => (
            <g key={k} data-tip={text} transform={`translate(${r1000(x)} ${r1000(y)}) scale(${scale})`}>
              {sign ? <><rect x={-14} y={-14} width={28} height={28} /><text y={7}>{sign}</text></> : mark(l.shape)}
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}
