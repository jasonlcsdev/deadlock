import { useState } from 'react';
import { useI18n } from '../lib/i18n';
import { roman } from '../lib/format';
import ModelViewer from './ModelViewer';

interface Props {
  number: number;
  name: string;
  portrait?: string;
  model?: { file: string; idle?: string };
}

/** Carte-arcane du heros : portrait au recto, modele 3D au verso. */
export default function ArcanumCard({ number, name, portrait, model }: Props) {
  const { s } = useI18n();
  const [flipped, setFlipped] = useState(false);
  const [opened, setOpened] = useState(false);

  const flip = () => {
    setOpened(true);
    setFlipped((f) => !f);
  };

  return (
    <section className={`arcanum${flipped ? ' is-flipped' : ''}`} aria-label={name}>
      <div className="arcanum-inner">
        <div className="arcanum-face arcanum-front" aria-hidden={flipped}>
          <div className="arcanum-num inl">{roman(number)}</div>
          <div className="arcanum-art">
            {portrait && <img src={portrait} alt="" width={280} height={380} decoding="async" />}
          </div>
          <div className="arcanum-banner disp">{name}</div>
        </div>
        <div className="arcanum-face arcanum-back" aria-hidden={!flipped}>
          <div className="arcanum-num inl">{roman(number)}</div>
          <div className="arcanum-stage">
            {opened && model && <ModelViewer file={model.file} idle={model.idle} label={name} />}
          </div>
          <div className="arcanum-banner disp">{name}</div>
        </div>
      </div>
      {model && (
        <button type="button" className="flip" onClick={flip} aria-pressed={flipped}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M2 6.5a5 5 0 0 1 9-2.5M12 7.5a5 5 0 0 1-9 2.5" />
            <path d="M11.5 1v3.2H8.3M2.5 13V9.8h3.2" strokeLinecap="square" />
          </svg>
          {flipped ? s.flipToCard : s.flipTo3d}
        </button>
      )}
    </section>
  );
}
