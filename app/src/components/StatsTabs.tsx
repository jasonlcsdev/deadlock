import { NavLink } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import { useMore } from './StatBits';
import './history.css';

/** Les deux vues des statistiques : vue d'ensemble et tier list. */
export default function StatsTabs() {
  const { lang } = useI18n();
  const m = useMore();
  return (
    <nav className="st-tabs" aria-label={m.statsTitle}>
      <NavLink to={`/${lang.url}/stats`} end>{m.overviewTab}</NavLink>
      <NavLink to={`/${lang.url}/tiers`}>{m.tiersTab}</NavLink>
    </nav>
  );
}
