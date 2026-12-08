import { Link } from 'react-router-dom';
import { heroSlug, mediaUrl, type Hero } from '../lib/data';
import { useI18n } from '../lib/i18n';
import { roman } from '../lib/format';

/** Petite carte-arcane d'un heros (liste, accueil). `value` : valeur du tri, montree sur le bandeau. */
export default function MiniArcanum({ hero, name, value, lazy = true }: { hero: Hero; name: string; value?: string; lazy?: boolean }) {
  const { lang, s } = useI18n();
  return (
    <Link className="mini" to={`/${lang.url}/heroes/${heroSlug(hero)}`}>
      <span className="mini-num inl">{roman(hero.heroId)}</span>
      <span className="mini-art">
        <img src={mediaUrl(hero.images.card)} alt="" width={280} height={380} loading={lazy ? 'lazy' : 'eager'} decoding="async" />
        {hero.status === 'experimental' && <span className="mini-exp">{s.experimental}</span>}
      </span>
      <span className="mini-banner">
        <span className="disp">{name}</span>
        {value && <span className="mini-val">{value}</span>}
      </span>
    </Link>
  );
}
