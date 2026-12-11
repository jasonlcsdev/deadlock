// Libelles d'interface tires des textes du jeu, pour chaque langue : data/i18n/<langue>/ui.json.
// Ne contient que des cles du jeu ; les libelles ecrits pour le site sont dans app/src/i18n/site.ts.
//   node scripts/build-ui.mjs
import fs from 'node:fs';
import path from 'node:path';
import { listLanguages, loadLanguage } from './lang.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');

// Cles exactes (le suffixe _postfix / _prefix est pris s'il existe).
const KEYS = [
  'StatDesc_MaxHealth', 'StatDesc_BaseHealthRegen', 'StatDesc_RunSpeed', 'StatDesc_SprintSpeed',
  'StatDesc_LightMeleeDamage', 'StatDesc_HeavyMeleeDamage', 'StatDesc_Stamina',
  'StatDesc_BulletDamage', 'StatDesc_DPS', 'StatDesc_RoundsPerSecond', 'StatDesc_ClipSizeBonus',
  'StatDesc_ReloadTime',
  'Citadel_HeroPage_BaseStats', 'Citadel_HeroPage_Backstory', 'Citadel_HeroPage_Complexity',
  'Citadel_HeroGrid_Marksman', 'Citadel_HeroGrid_Mystic', 'Citadel_HeroGrid_Brawler',
  'citadel_build_tag_complexity_1', 'citadel_build_tag_complexity_2', 'citadel_build_tag_complexity_3',
  'citadel_voicelines_heroes', 'Citadel_Scoreboard_Items', 'Citadel_BuildTagPicker_Abilities',
  'citadel_build_tag_weapon', 'citadel_settings_language', 'citadel_settings_search',
  // boutique des objets
  'Citadel_Shop_NavTab_WeaponItems', 'Citadel_Shop_NavTab_VitalityItems', 'Citadel_Shop_NavTab_SpiritItems',
  'item_info_tier_tier1', 'item_info_tier_tier2', 'item_info_tier_tier3', 'item_info_tier_tier4', 'item_info_tier_tier5',
  'Citadel_ComponentRequired', 'Citadel_IsComponentOf', 'CitadelShopSearch', 'Citadel_Hero_Stats_Souls',
  'Citadel_Mod_Tooltip_Innate', 'Citadel_Mod_Tooltip_Active', 'Citadel_Mod_Tooltip_Passive',
  'Citadel_Shop_ConditionalAttribute', 'Citadel_ShopStats_SpiritScaling',
  // stats secondaires, progression par niveau, variantes d'objets
  'StatDesc_BulletSpeed', 'StatDesc_CritDamageBonusScale', 'DashDistance_label', 'StaminaRegenPercent_label',
  'WeaponRange_label', 'StatDesc_TechPower', 'StatDesc_MeleeDamage', 'StatDesc_WeaponPower',
  'Citadel_ShopStats_Boons', 'Citadel_HUD_LevelUpAbilityPointAnnouncement', 'Citadel_HUD_LevelUpAbilityUnlocksAnnouncement',
  'Citadel_ItemDraft_Enhanced', 'Citadel_Item_Corrupted',
  'CitadelHeroDetails_Stats', 'menu_announcements',
  // carte
  'guardian_unit', 'walker_unit', 'titan_unit', 'shrine_unit', 'Citadel_Hud_KillFeedBarracksBoss', 'Objective_MidBoss',
  'ability_golden_idol', 'guide_movement_zipline_header', 'neutral_sinners', 'Citadel_ShopStats_GoldenStatues',
  'citadel_settings_shop', 'ability_bounce_pad', 'HeroTesting_HealingSnacks', 'citadel_chatwheel_label_bridge_buff_here',
  'HeroTesting_Rift',
];

const SUFFIXES = ['', '_postfix', '_prefix'];

let n = 0;
for (const lang of listLanguages()) {
  const t = loadLanguage(lang);
  const T = t.Tokens ?? t;
  const out = {};
  for (const k of KEYS) for (const s of SUFFIXES) if (T[k + s] != null) out[k + s] = T[k + s];
  // Mots-cles des descriptions ({g:citadel_inline_attribute:'X'}).
  for (const [k, v] of Object.entries(T)) if (k.startsWith('InlineAttribute_')) out[k] = v;
  const dir = path.join(ROOT, 'data', 'i18n', lang);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'ui.json'), JSON.stringify(out, null, 1));
  n++;
}
console.log(`ui.json : ${n} langues`);
