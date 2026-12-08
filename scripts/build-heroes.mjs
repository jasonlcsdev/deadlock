// Construit data/heroes.json (neutre en langue) et data/i18n/<lang>/heroes.json depuis data/raw/heroes.json
// (+ data/raw/abilities.json pour les armes). Lancer depuis la racine : node scripts/build-heroes.mjs
//
// Heritage : chaque entree hero_* porte `_base: "hero_base"`, mais le vdata compile est deja aplati (toutes les
// cles de hero_base sont presentes dans chaque heros). On fusionne quand meme hero_base -> heros (cles absentes
// seulement, et stat par stat pour m_mapStartingStats) pour rester juste si Valve cesse d'aplatir.
// Meme principe pour les armes (`_multibase: ["hero_weapon_base"]`) : champ absent -> valeur de hero_weapon_base.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listLanguages, loadLanguage } from './lang.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const raw = (n) => JSON.parse(readFileSync(join(root, 'data/raw', n), 'utf8'));
const heroesRaw = raw('heroes.json');
const abilitiesRaw = raw('abilities.json');

const errors = [];   // bloquant -> sortie 1
const warnings = []; // informatif

// ---------- utilitaires ----------
const INCHES_PER_METER = 39.37;
const round = (x, d = 3) => (typeof x === 'number' ? Math.round(x * 10 ** d) / 10 ** d : x);
const meters = (inches) => (typeof inches === 'number' ? round(inches / INCHES_PER_METER, 2) : null);
const stripHash = (k) => (typeof k === 'string' ? k.replace(/^#/, '') : k);
/** EMaxHealth -> maxHealth, EOOCHealthRegen -> oocHealthRegen */
const enumKey = (k) => {
  const s = k.replace(/^E(?=[A-Z])/, '');
  return s.replace(/^[A-Z]+(?=[A-Z][a-z])|^[A-Z]+$|^[A-Z]/, (m) => m.toLowerCase());
};
/** MODIFIER_VALUE_BASE_HEALTH_FROM_LEVEL -> baseHealthFromLevel */
const snakeKey = (k) => k.replace(/^MODIFIER_VALUE_/, '').toLowerCase().replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());
const mapKeys = (o, f) => Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [f(k), v]));
const lastPart = (e, prefix) => (e ? e.replace(prefix, '').replace(/^[A-Z]/, (c) => c.toLowerCase()) : null);

/** file://{images}/heroes/inferno_card.psd -> { source, png } ; png = nom attendu apres decodage (.psd -> _psd.png). */
function image(p) {
  if (!p) return null;
  const source = p.replace(/^file:\/\/\{images\}\//, 'panorama/images/');
  const m = /^(.*)\.(psd|png|tga|jpg)$/i.exec(source);
  // .svg (logos hero_names/) : compile en vsvg_c, Source2Viewer le decompile sous le meme nom en .svg.
  // Le champ garde le nom `png` : c'est le fichier decode, quel que soit son format.
  if (/\.svg$/i.test(source)) return { source, png: source };
  return { source, png: m ? `${m[1]}_${m[2].toLowerCase()}.png` : null };
}

// ---------- heritage ----------
const base = heroesRaw.hero_base;
function resolve(id) {
  const h = heroesRaw[id];
  const parent = h._base && h._base !== id ? resolve(h._base) : null;
  if (!parent) return h;
  const out = { ...parent, ...h };
  out.m_mapStartingStats = { ...parent.m_mapStartingStats, ...h.m_mapStartingStats };
  out.m_mapStandardLevelUpUpgrades = { ...parent.m_mapStandardLevelUpUpgrades, ...h.m_mapStandardLevelUpUpgrades };
  return out;
}
function resolveAbility(id, seen = new Set()) {
  const a = abilitiesRaw[id];
  if (!a || seen.has(id)) return a;
  seen.add(id);
  const parents = [].concat(a._multibase ?? [], a._base ?? []).map((p) => resolveAbility(p, seen)).filter(Boolean);
  if (!parents.length) return a;
  const out = Object.assign({}, ...parents, a);
  const wi = {};
  for (const p of [...parents, a]) for (const [k, v] of Object.entries(p.m_mapWeaponInfos ?? {})) wi[k] = { ...wi[k], ...v };
  out.m_mapWeaponInfos = wi;
  return out;
}

// ---------- capacites ----------
const SIGNATURE_SLOTS = ['ESlot_Signature_1', 'ESlot_Signature_2', 'ESlot_Signature_3', 'ESlot_Signature_4'];
const MAIN_SLOTS = new Set([...SIGNATURE_SLOTS, 'ESlot_Weapon_Primary', 'ESlot_Weapon_Secondary', 'ESlot_Weapon_Melee']);
// Mouvements / innes communs : la valeur de hero_base ; un heros n'en garde que les remplacements.
const COMMON_ABILITIES = Object.fromEntries(Object.entries(base.m_mapBoundAbilities).filter(([s]) => !MAIN_SLOTS.has(s)));

// ---------- armes ----------
const W = (p, k) => p?.[k];
function weaponStats(id) {
  if (!id) return null;
  const a = resolveAbility(id);
  if (!a) return null;
  const p = a.m_mapWeaponInfos?.primary;
  if (!p) return { abilityId: id, missing: true };
  const bullets = W(p, 'm_iBullets') ?? 1;
  const burst = W(p, 'm_iBurstShotCount') ?? 1;
  const flags = {
    burst: burst > 1,
    spinsUp: !!W(p, 'm_bSpinsUp'),
    chargesUp: !!W(p, 'm_bChargesUp'),
    semiAuto: !!W(p, 'm_bIsSemiAuto'),
    reloadSingleBullets: !!W(p, 'm_bReloadSingleBullets'),
    canZoom: !!W(p, 'm_bCanZoom'),
    canCrit: W(p, 'm_bCanCrit') ?? true,
  };
  const dmg = W(p, 'm_flBulletDamage');
  const cycle = W(p, 'm_flCycleTime');
  // Cadence et DPS seulement pour une arme « simple » (ni rafale, ni montee en cadence, ni charge, ni semi-auto) :
  // tirs/s = 1 / m_flCycleTime ; DPS = degats par balle * balles par tir / m_flCycleTime (sans rechargement).
  const simple = !flags.burst && !flags.spinsUp && !flags.chargesUp && !flags.semiAuto;
  return {
    abilityId: id,
    bulletDamage: dmg ?? null,
    bulletsPerShot: bullets,
    cycleTime: cycle ?? null,
    burstShotCount: burst,
    intraBurstCycleTime: W(p, 'm_flIntraBurstCycleTime') ?? 0,
    shotsPerSecond: simple && cycle ? round(1 / cycle, 3) : null,
    dps: simple && cycle && dmg != null ? round((dmg * bullets) / cycle, 2) : null,
    clipSize: W(p, 'm_iClipSize') ?? null,
    ammoPerShot: W(p, 'm_iAmmoConsumedPerShot') ?? 1,
    reloadDuration: W(p, 'm_reloadDuration') ?? null,
    reloadSingleBulletsInitialDelay: W(p, 'm_flReloadSingleBulletsInitialDelay') ?? null,
    bulletSpeed: { inchesPerSecond: W(p, 'm_flBulletSpeed') ?? null, metersPerSecond: meters(W(p, 'm_flBulletSpeed')) },
    range: { inches: W(p, 'm_flRange') ?? null, meters: meters(W(p, 'm_flRange')) },
    falloff: {
      startRange: { inches: W(p, 'm_flDamageFalloffStartRange') ?? null, meters: meters(W(p, 'm_flDamageFalloffStartRange')) },
      endRange: { inches: W(p, 'm_flDamageFalloffEndRange') ?? null, meters: meters(W(p, 'm_flDamageFalloffEndRange')) },
      startScale: W(p, 'm_flDamageFalloffStartScale') ?? null,
      endScale: W(p, 'm_flDamageFalloffEndScale') ?? null,
    },
    critBonus: { start: W(p, 'm_flCritBonusStart') ?? null, end: W(p, 'm_flCritBonusEnd') ?? null },
    bulletGravityScale: W(p, 'm_flBulletGravityScale') ?? null,
    bulletRadius: W(p, 'm_flBulletRadius') ?? null,
    shootMoveSpeedPercent: W(p, 'm_flShootMoveSpeedPercent') ?? null,
    explosionRadius: W(p, 'm_flExplosionRadius') ?? null,
    chargeUpTime: flags.chargesUp ? W(p, 'm_flChargeUpTime') ?? null : null,
    chargedBulletDamage: flags.chargesUp ? W(p, 'm_flChargedBulletDamage') ?? null : null,
    maxSpinCycleTime: flags.spinsUp ? W(p, 'm_flMaxSpinCycleTime') ?? null : null,
    semiAutoCycleRate: flags.semiAuto ? W(p, 'm_flSemiAutoCycleRate') ?? null : null,
    flags,
  };
}

// ---------- statut / jouable ----------
// playable = statut 'released' ou 'experimental' :
//   pas hero_base, non desactive (m_bDisabled), m_eHeroDevelopmentState === 'EHeroDevState_Release'.
//   'experimental' = Release mais m_bInDevelopment (Violet, Baba en 2026-12) : comptes jouables a la demande
//   du proprietaire du wiki, le statut reste distinct pour pouvoir les signaler sur le site.
// (ecarte TargetDummy = DebugOnly, Generic Person / prototypes = pas d'etat Release).
function status(id, h) {
  if (id === 'hero_base') return 'base';
  if (h.m_eHeroDevelopmentState === 'EHeroDevState_DebugOnly') return 'debug';
  if (h.m_bDisabled) return 'disabled';
  if (h.m_bInDevelopment) return h.m_eHeroDevelopmentState === 'EHeroDevState_Release' ? 'experimental' : 'prototype';
  if (h.m_eHeroDevelopmentState === 'EHeroDevState_Release') return 'released';
  return 'prototype';
}

// ---------- construction ----------
const ids = Object.keys(heroesRaw).filter((k) => k.startsWith('hero_') && typeof heroesRaw[k] === 'object');
const levelRows = (L) =>
  Object.entries(L ?? {})
    .map(([lvl, v]) => ({
      level: Number(lvl),
      requiredSouls: v.m_unRequiredGold ?? 0,
      standardUpgrade: !!v.m_bUseStandardUpgrade,
      abilityUnlocks: v.m_mapBonusCurrencies?.EAbilityUnlocks ?? 0,
      abilityPoints: v.m_mapBonusCurrencies?.EAbilityPoints ?? 0,
    }))
    .sort((a, b) => a.level - b.level);

const heroes = [];
for (const id of ids) {
  const h = resolve(id);
  const st = status(id, h);
  const b = h.m_mapBoundAbilities ?? {};
  const shop = h.m_ShopStatDisplay ?? {};
  const levels = levelRows(h.m_mapLevelInfo);
  const otherAbilityOverrides = Object.fromEntries(
    Object.entries(b).filter(([s, v]) => !MAIN_SLOTS.has(s) && COMMON_ABILITIES[s] !== v).map(([s, v]) => [s.replace(/^ESlot_/, ''), v]),
  );
  heroes.push({
    id,
    heroId: h.m_HeroID,
    playable: st === 'released' || st === 'experimental',
    status: st,
    flags: {
      disabled: !!h.m_bDisabled,
      inDevelopment: !!h.m_bInDevelopment,
      needsTesting: !!h.m_bNeedsTesting,
      limitedTesting: !!h.m_bLimitedTesting,
      developmentState: h.m_eHeroDevelopmentState ?? null,
      newPlayerRecommended: !!h.m_bNewPlayerRecommended,
      laneTestingRecommended: !!h.m_bLaneTestingRecommended,
      botSelectable: h.m_bBotSelectable ?? null,
    },
    heroType: lastPart(h.m_eHeroType, 'ECitadelHeroType_'),
    complexity: h.m_nComplexity ?? null,
    gender: h.m_strHeroGender || null,
    botDifficulty: { ally: h.m_nAllyBotDifficulty ?? null, enemy: h.m_nEnemyBotDifficulty ?? null },
    colorUI: h.m_colorUI ?? null,
    model: h.m_strModelName ?? null,
    modelSkin: h.m_nModelSkin ?? 0,
    abilityResource: lastPart(h.m_eAbilityResourceType, 'EResourceType_'),
    startingStats: mapKeys(h.m_mapStartingStats, enumKey),
    scalingStats: Object.fromEntries(
      Object.entries(h.m_mapScalingStats ?? {}).map(([k, v]) => [enumKey(k), { stat: enumKey(v.eScalingStat ?? ''), scale: v.flScale }]),
    ),
    levelUpBonuses: mapKeys(h.m_mapStandardLevelUpUpgrades, snakeKey),
    levels,
    maxLevel: levels.length ? levels[levels.length - 1].level : null,
    standardUpgradeCount: levels.filter((l) => l.standardUpgrade).length,
    abilities: {
      weapon: b.ESlot_Weapon_Primary ?? null,
      weaponSecondary: b.ESlot_Weapon_Secondary ?? null,
      melee: b.ESlot_Weapon_Melee ?? null,
      signature: SIGNATURE_SLOTS.map((s) => b[s] ?? null),
      overrides: otherAbilityOverrides,
    },
    weapon: weaponStats(b.ESlot_Weapon_Primary),
    weaponSecondary: weaponStats(b.ESlot_Weapon_Secondary),
    weaponAttributes: (shop.m_eWeaponStatsDisplay?.m_eWeaponAttributes ?? '')
      .split('|').map((s) => s.trim()).filter(Boolean).map((s) => lastPart(s, 'EWeaponAttribute_')),
    itemSlots: Object.fromEntries(
      Object.entries(h.m_mapItemSlotInfo ?? {}).map(([k, v]) => [
        { EItemSlotType_WeaponMod: 'weapon', EItemSlotType_Armor: 'vitality', EItemSlotType_Tech: 'spirit' }[k] ?? k,
        { maxPurchasesPerTier: v.m_arMaxPurchasesForTier ?? null },
      ]),
    ),
    itemDraftCounterWeights: h.m_mapItemDraftCounterWeights ?? null,
    images: {
      card: image(h.m_strIconHeroCard),
      cardCritical: image(h.m_strIconHeroCardCritical),
      cardGloat: image(h.m_strIconHeroCardGloat),
      small: image(h.m_strIconImageSmall),
      vertical: image(h.m_strTopBarVertical),
      minimap: image(h.m_strMinimapImage),
      logoEnglish: image(h.m_strLogoImageEnglish),
      logoLocalized: image(h.m_strLogoImageLocalized),
      weapon: image(shop.m_eWeaponStatsDisplay?.m_strWeaponImage),
      voteSticker: image(h.m_strVoteSticker),
    },
    textKeys: {
      name: `${id}:n`,
      search: h.m_strHeroSearchName ? `${stripHash(h.m_strHeroSearchName)}:n` : null,
      sort: h.m_strHeroSortName ? `${stripHash(h.m_strHeroSortName)}:n` : null,
      role: `${id}_role`,
      playstyle: `${id}_playstyle`,
      lore: `${id}_lore`,
      tags: (h.m_vecHeroTags ?? []).map(stripHash),
      gunTag: stripHash(h.m_strGunTag) || null,
      hideoutRichPresence: stripHash(h.m_strHideoutRichPresence) || null,
    },
  });
}
heroes.sort((a, b) => a.heroId - b.heroId);

// ---------- textes ----------
const GENDER = /^#\|([a-z]+)\|#/;
const clean = (s) => (typeof s === 'string' ? s.replace(GENDER, '') : s);
const weaponNameKeys = (h) => {
  const w = h.abilities.weapon;
  if (!w) return [];
  return [w, w.replace(/_setd+$/, '_set'), `citadel_weapon_${h.id.replace(/^hero_/, '')}_set`];
};
const langs = listLanguages();
const i18n = {};
for (const lang of langs) {
  const T = loadLanguage(lang); // pas de repli sur l'anglais : cle absente = champ absent
  const out = {};
  for (const h of heroes) {
    const k = h.textKeys;
    const e = {};
    const put = (field, key) => { if (key && T[key] != null && T[key] !== '') e[field] = clean(T[key]); };
    // Nom : hero_x:n (prefixe de genre grammatical #|m|# retire), sinon Steam_RP_hero_x (meme langue).
    put('name', k.name);
    if (e.name == null) put('name', `Steam_RP_${h.id}`);
    const g = GENDER.exec(T[k.name] ?? '');
    if (g) e.nameGender = g[1];
    put('searchName', k.search);
    put('sortName', k.sort);
    put('role', k.role);
    put('playstyle', k.playstyle);
    put('lore', k.lore);
    const tags = k.tags.map((t) => T[t]).filter((t) => t != null);
    if (tags.length) e.tags = tags;
    put('gunTag', k.gunTag);
    if (h.heroType) put('heroType', `Citadel_HeroGrid_${h.heroType[0].toUpperCase()}${h.heroType.slice(1)}`);
    // Nom de l'arme : cle = id de l'arme ; sinon variante citadel_weapon_<heros>_set (ids set2 / _rifle / _shotgun).
    for (const key of weaponNameKeys(h)) { if (e.weaponName == null) put('weaponName', key); }
    if (h.abilities.weaponSecondary) put('weaponSecondaryName', h.abilities.weaponSecondary);
    const attrs = h.weaponAttributes.map((a) => T[`Attribute_EWeaponAttribute_${a[0].toUpperCase()}${a.slice(1)}`]).filter(Boolean);
    if (attrs.length) e.weaponAttributes = attrs;
    out[h.id] = e;
  }
  i18n[lang] = out;
}

// ---------- ecriture ----------
writeFileSync(join(root, 'data/heroes.json'), JSON.stringify(heroes, null, 1));
for (const lang of langs) {
  const dir = join(root, 'data/i18n', lang);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'heroes.json'), JSON.stringify(i18n[lang], null, 1));
}

// ---------- verification ----------
const playable = heroes.filter((h) => h.playable);
const en = i18n.english, fr = i18n.french ?? {};
const report = (h, msg) => (h.playable ? errors : warnings).push(`${h.id}: ${msg}`);
for (const h of heroes) {
  if (h.status === 'base') continue;
  const refs = [h.abilities.weapon, h.abilities.weaponSecondary, h.abilities.melee, ...h.abilities.signature, ...Object.values(h.abilities.overrides)];
  for (const r of refs.filter(Boolean)) if (!abilitiesRaw[r]) report(h, `capacite introuvable dans abilities.json : ${r}`);
  if (h.abilities.signature.some((s) => !s)) report(h, 'emplacement de capacite signature vide');
  if (!en[h.id]?.name) report(h, 'nom anglais absent');
  if (h.weapon && (h.weapon.missing || h.weapon.bulletDamage == null || h.weapon.cycleTime == null || h.weapon.clipSize == null))
    report(h, `stats d'arme incompletes (${h.abilities.weapon})`);
  if (!h.weapon) report(h, 'arme principale absente');
}
const dupIds = heroes.map((h) => h.heroId).filter((x, i, a) => a.indexOf(x) !== i);
if (dupIds.length) errors.push(`heroId en double : ${dupIds.join(', ')}`);

console.log(`Heros : ${heroes.length} (hors hero_base : ${heroes.length - 1}), jouables : ${playable.length}`);
const byStatus = {};
for (const h of heroes) (byStatus[h.status] ??= []).push(h.id.replace(/^hero_/, ''));
for (const [s, l] of Object.entries(byStatus)) console.log(`  ${s} (${l.length}) : ${l.join(', ')}`);
console.log('\nJouables (id | heroId | anglais | francais) :');
for (const h of playable) console.log(`  ${h.id.padEnd(18)} ${String(h.heroId).padStart(3)}  ${(en[h.id]?.name ?? '??').padEnd(16)} ${fr[h.id]?.name ?? '??'}`);

console.log('\nTextes manquants (heros jouables) par langue :');
for (const lang of langs) {
  const miss = {};
  for (const h of playable) for (const f of ['name', 'role', 'playstyle', 'lore', 'tags', 'weaponName']) if (i18n[lang][h.id]?.[f] == null) (miss[f] ??= []).push(h.id.replace(/^hero_/, ''));
  if (!miss.name) delete miss.name; else for (const id of miss.name) (lang === 'english' ? errors : warnings).push(`hero_${id}: nom absent en ${lang}`);
  const parts = Object.entries(miss).map(([f, l]) => `${f} ${l.length}${l.length <= 6 ? ` (${l.join(',')})` : ''}`);
  console.log(`  ${lang.padEnd(11)} ${parts.join(' ; ') || 'complet'}`);
}
const missingTypeLabel = [...new Set(playable.filter((h) => h.heroType && !en[h.id]?.heroType).map((h) => h.heroType))];
if (missingTypeLabel.length) warnings.push(`pas de libelle Citadel_HeroGrid_* pour le type : ${missingTypeLabel.join(', ')}`);

const imgDir = join(root, 'extract/images');
if (existsSync(imgDir)) {
  let want = 0, have = 0;
  for (const h of playable) for (const im of Object.values(h.images)) if (im?.png) { want++; if (existsSync(join(imgDir, im.png))) have++; }
  console.log(`\nImages PNG attendues (jouables) : ${want}, deja decodees dans extract/images : ${have}`);
}
console.log(`\nCapacites communes (non exportees par heros, sauf remplacement) : ${JSON.stringify(COMMON_ABILITIES)}`);
console.log(`Langues ecrites : ${langs.length} -> data/i18n/<lang>/heroes.json`);
if (warnings.length) console.log(`\nAvertissements (${warnings.length}) :\n  ${warnings.join('\n  ')}`);
if (errors.length) {
  console.error(`\nERREURS BLOQUANTES (${errors.length}) :\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log('\nOK');
