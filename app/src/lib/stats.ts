// Statistiques des heros, communes a la fiche et au comparatif. Les libelles sont des cles du jeu.
import type { Hero } from './data';

export interface StatDef {
  id: string;
  label: string; // cle du jeu
  get: (h: Hero) => number | undefined;
  unit?: string;
  sign?: boolean;
  lowerIsBetter?: boolean;
  /** Multiplicateur (x1,65). */
  times?: boolean;
}

export const BASE: StatDef[] = [
  { id: 'hp', label: 'StatDesc_MaxHealth', get: (h) => h.startingStats.maxHealth },
  { id: 'regen', label: 'StatDesc_BaseHealthRegen', get: (h) => h.startingStats.baseHealthRegen, unit: '/s' },
  { id: 'move', label: 'StatDesc_RunSpeed', get: (h) => h.startingStats.maxMoveSpeed, unit: 'm/s' },
  { id: 'sprint', label: 'StatDesc_SprintSpeed', get: (h) => h.startingStats.sprintSpeed, unit: 'm/s', sign: true },
  { id: 'light', label: 'StatDesc_LightMeleeDamage', get: (h) => h.startingStats.lightMeleeDamage },
  { id: 'heavy', label: 'StatDesc_HeavyMeleeDamage', get: (h) => h.startingStats.heavyMeleeDamage },
  { id: 'stamina', label: 'StatDesc_Stamina', get: (h) => h.startingStats.stamina },
  { id: 'stamregen', label: 'StaminaRegenPercent_label', get: (h) => h.startingStats.staminaRegenPerSecond, unit: '/s' },
];

export const WEAPON: StatDef[] = [
  { id: 'bullet', label: 'StatDesc_BulletDamage', get: (h) => h.weapon?.bulletDamage },
  { id: 'dps', label: 'StatDesc_DPS', get: (h) => h.weapon?.dps },
  { id: 'rps', label: 'StatDesc_RoundsPerSecond', get: (h) => h.weapon?.shotsPerSecond },
  { id: 'clip', label: 'StatDesc_ClipSizeBonus', get: (h) => h.weapon?.clipSize },
  { id: 'reload', label: 'StatDesc_ReloadTime', get: (h) => h.weapon?.reloadDuration, unit: 's', lowerIsBetter: true },
  { id: 'velocity', label: 'StatDesc_BulletSpeed', get: (h) => h.weapon?.bulletSpeed?.metersPerSecond, unit: 'm/s' },
  { id: 'range', label: 'WeaponRange_label', get: (h) => h.weapon?.range?.meters, unit: 'm' },
  {
    id: 'crit', label: 'StatDesc_CritDamageBonusScale', times: true,
    get: (h) => (h.weapon?.flags?.canCrit === false ? undefined : h.weapon?.critBonus?.start),
  },
];

/** Gains par Boon (levelUpBonuses), nuls exclus a l'affichage. */
export const PER_BOON: StatDef[] = [
  { id: 'b-hp', label: 'StatDesc_MaxHealth', get: (h) => h.levelUpBonuses?.baseHealthFromLevel },
  { id: 'b-bullet', label: 'StatDesc_BulletDamage', get: (h) => h.levelUpBonuses?.baseBulletDamageFromLevel },
  { id: 'b-melee', label: 'StatDesc_MeleeDamage', get: (h) => h.levelUpBonuses?.baseMeleeDamageFromLevel },
  { id: 'b-spirit', label: 'StatDesc_TechPower', get: (h) => h.levelUpBonuses?.techPower },
];

/** Valeur au niveau 1 a laquelle s'ajoute le gain par Boon (sinon le total part de 0). */
export const PER_BOON_BASE: Record<string, (h: Hero) => number | undefined> = {
  'b-hp': (h) => h.startingStats.maxHealth,
  'b-bullet': (h) => h.weapon?.bulletDamage,
};

/** Nombre de Boons du niveau 1 au niveau maximal. */
export const boonsToMax = (h: Hero) => h.levels?.filter((l) => l.standardUpgrade).length ?? 0;
