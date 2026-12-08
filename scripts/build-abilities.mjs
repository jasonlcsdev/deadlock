// Construit data/items.json, data/abilities.json et data/i18n/<langue>/{items,abilities}.json
// a partir de data/raw/abilities.json, heroes.json, generic_data.json et des textes du jeu.
// Lancer depuis la racine : node scripts/build-abilities.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listLanguages, loadLanguage } from './lang.mjs';
import { renderDescription, listPlaceholders, stripHtml, resolveProperty } from './render-desc.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const raw = readJson('data/raw/abilities.json');
const heroesRaw = readJson('data/raw/heroes.json');
const generic = readJson('data/raw/generic_data.json');
const IMG_ROOT = join(root, 'extract/images');

const errors = [];
const warnings = [];

// ---------------------------------------------------------------- outils

/** Booleens du jeu : true, "true", 1, "1" ; la chaine "false" ne compte pas. */
const isTrue = (v) => v === true || v === 1 || v === '1' || (typeof v === 'string' && v.toLowerCase() === 'true');

/** Valeur brute du jeu -> { value, unit?, raw? }. "20m" = 20 metres, "3s" = 3 secondes. */
function parseValue(v) {
  if (v === undefined) return { value: null };
  if (typeof v === 'number') return { value: v };
  if (typeof v === 'boolean') return { value: v };
  const s = String(v).trim();
  if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { value: Number(s) };
  const m = /^(-?(?:\d+\.?\d*|\.\d+))\s*(m|s)$/.exec(s);
  if (m) return { value: Number(m[1]), unit: m[2], raw: s };
  return { value: null, raw: s };
}

const TIER = { EModTier_1: 1, EModTier_2: 2, EModTier_3: 3, EModTier_4: 4, EModTier_5: 5 };
const SLOT = {
  EItemSlotType_WeaponMod: 'weapon',
  EItemSlotType_Armor: 'vitality',
  EItemSlotType_Tech: 'spirit',
};

/** "file://{images}/upgrades/x/y.psd" -> chemins attendus apres decodage. */
function imageInfo(src) {
  if (!src) return null;
  const rel = String(src).replace(/^file:\/\/\{images\}\//, '');
  // .svg : compile en vsvg_c, decompile sous le meme nom en .svg (le champ garde le nom `png`).
  const svg = /\.svg$/i.test(rel);
  const base = rel.replace(/\.(\w+)$/, '_$1');
  const png = svg ? `panorama/images/${rel}` : `panorama/images/${base}.png`;
  return {
    src,
    vtex: svg ? `panorama/images/${rel.replace(/\.svg$/i, '.vsvg_c')}` : `panorama/images/${base}.vtex_c`,
    png,
    extracted: existsSync(join(IMG_ROOT, png)),
  };
}

/** Fonction de mise a l'echelle : classe, stat(s), facteur. Pas de stat devinee quand elle est implicite. */
function scaleInfo(f) {
  if (!f || typeof f !== 'object') return undefined;
  const o = { fn: f._class || null };
  if (f.m_eSpecificStatScaleType) o.stat = f.m_eSpecificStatScaleType;
  if (Array.isArray(f.m_vecScalingStats) && f.m_vecScalingStats.length) o.stats = f.m_vecScalingStats;
  if (f.m_flStatScale != null) o.factor = Number(f.m_flStatScale);
  if (f.m_flStreetBrawlStatScale != null) o.streetBrawlFactor = Number(f.m_flStreetBrawlStatScale);
  if (isTrue(f.m_bFunctionDisabled)) o.disabled = true;
  return o;
}

/** Une entree de m_mapAbilityProperties -> format de sortie. */
function convertProperty(p) {
  const val = p.m_strValue !== undefined ? p.m_strValue : p.m_strVAlue; // faute de frappe du jeu
  const out = { ...parseValue(val) };
  const css = p.m_strCSSClass ?? p.m_strCSSCLass;
  if (css) out.css = css;
  const sc = scaleInfo(p.m_subclassScaleFunction);
  if (sc) out.scale = sc;
  if (p.m_eDisplayUnits) out.displayUnits = p.m_eDisplayUnits;
  if (p.m_eDisplayType) out.displayType = p.m_eDisplayType;
  if (p.m_eProvidedPropertyType) out.provides = p.m_eProvidedPropertyType;
  if (p.m_strLocTokenOverride) out.locToken = p.m_strLocTokenOverride;
  if (p.m_strConditionalLocTokenOverride) out.conditionalLocToken = p.m_strConditionalLocTokenOverride;
  if (isTrue(p.m_bIsHidden)) out.hidden = true;
  if (isTrue(p.m_bIsNegativeAttribute)) out.negative = true;
  if (isTrue(p.m_bIsAbilityDamageProperty)) out.abilityDamage = true;
  if (p.m_eStatsUsageFlags) out.usage = p.m_eStatsUsageFlags;
  if (p.m_strStreetBrawlValue != null) out.streetBrawl = parseValue(p.m_strStreetBrawlValue).value ?? p.m_strStreetBrawlValue;
  if (p.m_nRequiredUpgradeBits != null) out.requiredUpgradeBits = p.m_nRequiredUpgradeBits;
  return out;
}

/** Ameliorations a points : [{ tier, changes: [{ property, bonus, unit?, type?, scaleStat? }] }] */
function convertUpgrades(vec) {
  if (!Array.isArray(vec)) return [];
  return vec.map((u, i) => ({
    tier: i + 1,
    changes: (u.m_vecPropertyUpgrades ?? []).map((c) => {
      const b = parseValue(c.m_strBonus);
      const o = { property: c.m_strPropertyName, bonus: b.value ?? b.raw ?? null };
      if (b.unit) o.unit = b.unit;
      if (c.m_eUpgradeType) o.type = c.m_eUpgradeType; // EAddToScale : modifie le facteur, pas la valeur de base
      if (c.m_eScaleStatFilter) o.scaleStat = c.m_eScaleStatFilter;
      if (c.m_strStreetBrawlBonus != null && c.m_strStreetBrawlBonus !== '') o.streetBrawlBonus = parseValue(c.m_strStreetBrawlBonus).value ?? c.m_strStreetBrawlBonus;
      return o;
    }),
  }));
}

/** Toutes les chaines d'un arbre (pour retrouver les proprietes citees par les infobulles). */
function collectStrings(o, acc = new Set()) {
  if (typeof o === 'string') acc.add(o);
  else if (Array.isArray(o)) o.forEach((x) => collectStrings(x, acc));
  else if (o && typeof o === 'object') Object.values(o).forEach((x) => collectStrings(x, acc));
  return acc;
}
const locKey = (s) => (typeof s === 'string' && s.startsWith('#') ? s.slice(1) : null);

// ---------------------------------------------------------------- langues
const langs = listLanguages();
const tokensOf = Object.fromEntries(langs.map((l) => [l, loadLanguage(l)]));
const EN = tokensOf.english;

/** Proprietes citees par {s:X} dans les cles donnees, toutes langues confondues. */
function citedProps(keys) {
  const set = new Set();
  for (const l of langs) for (const k of keys) {
    const t = tokensOf[l][k];
    if (t) for (const p of listPlaceholders(t)) if (p.kind === 's') set.add(p.arg);
  }
  return set;
}

const LABEL_SUFFIX = { label: '_label', prefix: '_prefix', postfix: '_postfix', postvalue: '_postvalue_label' };
const labelBase = (name, prop) => prop.locToken || name;
const hasLabel = (name, prop) => Object.values(LABEL_SUFFIX).some((s) => EN[labelBase(name, prop) + s] != null);

/**
 * Filtre des proprietes. Gardee si : citee par un texte ({s:X}, toutes langues), listee par l'infobulle,
 * visee par une amelioration ; ou dotee d'un libelle ET d'une valeur non par defaut (non nulle, differente
 * de la valeur de desactivation et de celle de la classe de base). Les proprietes generiques heritees
 * (AbilityCastRange=0, TechPower=0...) ont presque toutes un libelle, d'ou cette seconde condition.
 */
function selectProperties(entry, { cited, tooltipStrings, upgradeTargets, baseProps }) {
  const out = {};
  const all = Object.fromEntries(Object.entries(entry.m_mapAbilityProperties ?? {}).map(([n, p]) => [n, convertProperty(p)]));
  // Un emplacement {s:X} peut viser un alias (m_strLocTokenOverride), une autre casse ou X_scale.
  const citedNames = new Set([...cited].map((c) => resolveProperty(c, all)?.name).filter(Boolean));
  for (const [name, p] of Object.entries(entry.m_mapAbilityProperties ?? {})) {
    const prop = all[name];
    const referenced = citedNames.has(name) || tooltipStrings.has(name) || upgradeTargets.has(name);
    let keep = referenced;
    if (!keep && hasLabel(name, prop) && prop.value != null) {
      const disable = parseValue(p.m_strDisableValue).value;
      const baseP = baseProps?.[name];
      const baseVal = baseP ? parseValue(baseP.m_strValue ?? baseP.m_strVAlue).value : undefined;
      keep = prop.value !== 0 && prop.value !== disable && prop.value !== baseVal;
    }
    if (keep) out[name] = prop;
  }
  return out;
}

function labelsFor(tokens, properties) {
  const out = {};
  for (const [name, prop] of Object.entries(properties)) {
    const base = labelBase(name, prop);
    const o = {};
    for (const [k, s] of Object.entries(LABEL_SUFFIX)) if (tokens[base + s] != null) o[k] = tokens[base + s];
    if (prop.conditionalLocToken && tokens[prop.conditionalLocToken] != null) o.conditional = tokens[prop.conditionalLocToken];
    if (Object.keys(o).length) out[name] = o;
  }
  return out;
}

const baseOf = (entry) => {
  const b = entry._multibase?.[0];
  return b && raw[b] ? raw[b].m_mapAbilityProperties : undefined;
};

/**
 * Description principale : <id>_desc s'il est cite, sinon la premiere cle propre a l'objet (<id>_...), sinon la
 * premiere section. Les objets ameliores citent souvent d'abord la description de leur composant
 * (Capacitor -> upgrade_chain_lightning_desc) : elle reste dans `sections`.
 */
function pickDescKey(id, sectionKeys) {
  if (sectionKeys.includes(`${id}_desc`)) return `${id}_desc`;
  return sectionKeys.find((k) => k.startsWith(`${id}_`)) ?? sectionKeys[0] ?? (EN[`${id}_desc`] != null ? `${id}_desc` : null);
}

// ---------------------------------------------------------------- objets
const prices = generic.m_nItemPricePerTier;
const corruptionPrices = generic.m_nItemCorruptionPricePerTier;
const items = {};
const excluded = [];
const itemText = {}; // id -> { descKey, sectionKeys }

for (const [id, e] of Object.entries(raw)) {
  if (!e || typeof e !== 'object' || e.m_eAbilityType !== 'EAbilityType_Item') continue;
  if (!id.startsWith('upgrade_')) continue; // classes de base (armor_upgrade_t1...), objets de test
  const reasons = [];
  if (isTrue(e.m_bDisabled)) reasons.push('m_bDisabled');
  if (isTrue(e.m_bInDevelopment)) reasons.push('m_bInDevelopment');
  if (e._not_pickable != null) reasons.push('_not_pickable');
  if (!TIER[e.m_iItemTier]) reasons.push('sans palier');
  if (!SLOT[e.m_eItemSlotType]) reasons.push('sans categorie');
  if (reasons.length) { excluded.push({ id, reasons, name: EN[id] ?? null }); continue; }

  // Textes : cles citees par les sections de l'infobulle (pas toujours <id>_desc).
  const sections = [];
  for (const s of e.m_vecTooltipSectionInfo ?? []) {
    for (const a of s.m_vecSectionAttributes ?? []) {
      const sec = { type: s.m_eAbilitySectionType ?? null };
      const k = locKey(a.m_strLocString);
      if (k) sec.locKey = k;
      if (a.m_vecElevatedAbilityProperties?.length) sec.elevated = a.m_vecElevatedAbilityProperties;
      if (a.m_vecAbilityProperties?.length) sec.properties = a.m_vecAbilityProperties;
      const imp = (a.m_vecImportantAbilityProperties ?? []).map((x) => x.m_strImportantProperty).filter(Boolean);
      if (imp.length) sec.important = imp;
      sections.push(sec);
    }
  }
  const sectionKeys = [...new Set(sections.map((s) => s.locKey).filter(Boolean))];
  const descKey = pickDescKey(id, sectionKeys);
  itemText[id] = { descKey, sectionKeys };

  const upgrades = convertUpgrades(e.m_vecAbilityUpgrades);
  const corrupted = e.m_CorruptedItemInfo?.m_Upgrade ? convertUpgrades([e.m_CorruptedItemInfo.m_Upgrade])[0].changes : undefined;
  const upgradeTargets = new Set([...upgrades.flatMap((u) => u.changes.map((c) => c.property)), ...(corrupted ?? []).map((c) => c.property)]);
  const properties = selectProperties(e, {
    cited: citedProps([descKey, ...sectionKeys].filter(Boolean)),
    tooltipStrings: collectStrings(e.m_vecTooltipSectionInfo),
    upgradeTargets,
    baseProps: baseOf(e),
  });
  const important = [...new Set(sections.flatMap((s) => s.important ?? []))];
  const tier = TIER[e.m_iItemTier];
  const activation = e.m_eAbilityActivation ?? null;

  const item = {
    id,
    slot: SLOT[e.m_eItemSlotType],
    slotRaw: e.m_eItemSlotType,
    tier,
    tierRaw: e.m_iItemTier,
    cost: prices[tier],
    active: activation != null && activation !== 'CITADEL_ABILITY_ACTIVATION_PASSIVE',
    activation,
    components: e.m_vecComponentItems ?? [],
    upgradesInto: [],
    // icon : image propre a l'objet (m_strShopIconLarge, icone de boutique) ; m_strAbilityImage est souvent
    // reprise du composant (Capacitor -> electrified_bullets.psd), d'ou ce choix.
    icon: imageInfo(e.m_strShopIconLarge ?? e.m_strAbilityImage),
    image: imageInfo(e.m_strAbilityImage),
    shopImage: imageInfo(e.m_strShopIconLarge),
    importantProperty: important[0] ?? null,
    importantProperties: important,
    cssClass: e.m_strCSSClass ?? null,
    shopFilters: e.m_eAdditionalShopFilters || null,
    disabledOnHeroes: e.m_vecDisabledOnHeroes ?? [],
    descKey,
    sections,
    properties,
  };
  if (upgrades.length) item.upgrades = upgrades; // sens a confirmer (pas de texte associe dans le jeu)
  if (corrupted) item.corrupted = { changes: corrupted, cost: corruptionPrices?.[tier] ?? null };
  items[id] = item;
}
for (const it of Object.values(items)) {
  for (const c of it.components) {
    if (items[c]) items[c].upgradesInto.push(it.id);
    else warnings.push(`objet ${it.id} : composant ${c} ${raw[c] ? 'exclu' : 'introuvable'}`);
  }
}

// ---------------------------------------------------------------- capacites des heros
// Heros retenus : etat de developpement "Release" et non desactives (les heros de test, le mannequin et
// les anciens heros abandonnes sont exclus). Artist et Baba sont "Release" mais m_bInDevelopment : gardes, signales.
const heroes = Object.entries(heroesRaw).filter(([id, h]) =>
  h && typeof h === 'object' && h.m_mapBoundAbilities && h.m_eHeroDevelopmentState === 'EHeroDevState_Release' && !isTrue(h.m_bDisabled));
const abilities = {};
const abilityText = {};
const SIG = ['ESlot_Signature_1', 'ESlot_Signature_2', 'ESlot_Signature_3', 'ESlot_Signature_4'];

for (const [heroId, h] of heroes) {
  if (isTrue(h.m_bInDevelopment)) warnings.push(`heros ${heroId} : m_bInDevelopment (garde)`);
  SIG.forEach((slotName, i) => {
    const id = h.m_mapBoundAbilities[slotName];
    if (!id) { errors.push(`heros ${heroId} : emplacement ${slotName} vide`); return; }
    const e = raw[id];
    if (!e) { errors.push(`heros ${heroId} : capacite ${id} absente de abilities.json`); return; }
    if (abilities[id]) { abilities[id].heroes.push({ hero: heroId, slot: i + 1 }); return; }

    const tt = e.m_AbilityTooltipDetails ?? {};
    const sections = (tt.m_vecAbilityInfoSections ?? []).map((s) => {
      const o = {};
      const k = locKey(s.m_strLocString);
      if (k) o.locKey = k;
      const blocks = (s.m_vecAbilityPropertiesBlock ?? []).map((b) => {
        const bo = {};
        const hk = locKey(b.m_strPropertiesTitleLocString);
        if (hk) bo.headerKey = hk;
        bo.properties = (b.m_vecAbilityProperties ?? []).map((p) => p.m_strImportantProperty).filter(Boolean);
        return bo;
      });
      if (blocks.length) o.blocks = blocks;
      if (s.m_vecBasicProperties?.length) o.basic = s.m_vecBasicProperties;
      return o;
    });
    const sectionKeys = [...new Set(sections.map((s) => s.locKey).filter(Boolean))];
    const descKey = pickDescKey(id, sectionKeys);
    const headerKeys = [...new Set(sections.flatMap((s) => (s.blocks ?? []).map((b) => b.headerKey)).filter(Boolean))];
    const upgrades = convertUpgrades(e.m_vecAbilityUpgrades);
    const upgradeKeys = upgrades.map((u) => `${id}_t${u.tier}_desc`);
    abilityText[id] = { descKey, sectionKeys, headerKeys, upgradeKeys };

    const properties = selectProperties(e, {
      cited: citedProps([descKey, ...sectionKeys, ...upgradeKeys].filter(Boolean)),
      tooltipStrings: collectStrings(e.m_AbilityTooltipDetails),
      upgradeTargets: new Set(upgrades.flatMap((u) => u.changes.map((c) => c.property))),
      baseProps: baseOf(e),
    });
    const pv = (n) => parseValue(e.m_mapAbilityProperties?.[n]?.m_strValue).value;

    abilities[id] = {
      id,
      heroes: [{ hero: heroId, slot: i + 1 }],
      type: e.m_eAbilityType ?? null, // EAbilityType_Signature / EAbilityType_Ultimate
      activation: e.m_eAbilityActivation ?? null,
      cooldown: pv('AbilityCooldown') ?? null,
      charges: pv('AbilityCharges') ?? null,
      chargeCooldown: pv('AbilityCooldownBetweenCharge') ?? null,
      duration: pv('AbilityDuration') ?? null,
      castRange: pv('AbilityCastRange') ?? null,
      image: imageInfo(e.m_strAbilityImage),
      descKey,
      sections,
      properties,
      upgrades,
    };
    if (e.m_strSecondaryStatName) abilities[id].secondaryStatKey = e.m_strSecondaryStatName;
  });
}

// ---------------------------------------------------------------- textes par langue
const missingNames = {};
const formsSeen = new Map();
const unresolvedEn = [];

function i18nEntry(tokens, id, txt, properties) {
  const o = {};
  if (tokens[id] != null) o.name = tokens[id];
  if (txt.descKey && tokens[txt.descKey] != null) o.desc = tokens[txt.descKey];
  if (txt.sectionKeys.length > 1) {
    const s = {};
    for (const k of txt.sectionKeys) if (tokens[k] != null) s[k] = tokens[k];
    if (Object.keys(s).length) o.sections = s;
  }
  if (txt.headerKeys?.length) {
    const hd = {};
    for (const k of txt.headerKeys) if (tokens[k] != null) hd[k] = tokens[k];
    if (Object.keys(hd).length) o.headers = hd;
  }
  const labels = labelsFor(tokens, properties);
  if (Object.keys(labels).length) o.labels = labels;
  if (txt.upgradeKeys) {
    const up = txt.upgradeKeys.map((k) => tokens[k] ?? null); // index = palier - 1 ; null = texte absent
    if (up.some((x) => x != null)) o.upgrades = up;
  }
  return o;
}

/** Nom de heros pour {s:hero_name} : cle "hero_x:n" (marque de genre "#|m|#" retiree). */
const heroNameOf = (tokens, heroId) => (tokens[`${heroId}:n`] ?? tokens[heroId])?.replace(/^#\|[^|]*\|#/, '');

const allTexts = (o) => [o.desc, ...Object.values(o.sections ?? {}), ...(o.upgrades ?? [])].filter((x) => x != null);

for (const lang of langs) {
  const tokens = tokensOf[lang];
  const outItems = {}, outAb = {};
  missingNames[lang] = { items: 0, abilities: 0, desc: 0 };
  for (const [id, it] of Object.entries(items)) {
    outItems[id] = i18nEntry(tokens, id, itemText[id], it.properties);
    if (!outItems[id].name) missingNames[lang].items++;
    if (itemText[id].descKey && !outItems[id].desc) missingNames[lang].desc++;
  }
  for (const [id, ab] of Object.entries(abilities)) {
    outAb[id] = i18nEntry(tokens, id, abilityText[id], ab.properties);
    if (!outAb[id].name) missingNames[lang].abilities++;
    if (abilityText[id].descKey && !outAb[id].desc) missingNames[lang].desc++;
  }
  // Emplacements : formes rencontrees, et {s:} non resolus en anglais.
  for (const [kind, coll, data] of [['item', outItems, items], ['ability', outAb, abilities]]) {
    for (const [id, o] of Object.entries(coll)) {
      for (const t of allTexts(o)) {
        for (const p of listPlaceholders(t)) {
          const f = p.kind === 'g' ? `g:${p.arg.split(':')[0]}` : `${p.kind}:…`;
          formsSeen.set(f, (formsSeen.get(f) ?? 0) + 1);
          if (lang === 'english' && p.kind === 's') {
            if (p.arg === 'hero_name') {
              if (kind !== 'ability' || !data[id].heroes.every((h) => heroNameOf(tokens, h.hero))) unresolvedEn.push(`${kind} ${id} : {s:hero_name} sans nom de heros`);
            } else if (!resolveProperty(p.arg, data[id].properties)) {
              unresolvedEn.push(`${kind} ${id} : {s:${p.arg}}`);
            }
          }
        }
        // Toutes langues : rendu complet ; les erreurs des traductions ne sont pas bloquantes.
        if (lang !== 'english') {
          const un = [];
          const heroName = kind === 'ability' ? heroNameOf(tokens, data[id].heroes[0].hero) : undefined;
          renderDescription(t, data[id].properties, { tokens, unresolved: un, heroName });
          for (const u of un) warnings.push(`${lang} ${kind} ${id} : ${u} non resolu (erreur de traduction du jeu)`);
        }
      }
    }
  }
  const dir = join(root, 'data/i18n', lang);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'items.json'), JSON.stringify(outItems, null, 1));
  writeFileSync(join(dir, 'abilities.json'), JSON.stringify(outAb, null, 1));
}

// ---------------------------------------------------------------- ecriture
const meta = {
  generatedFrom: 'data/raw/abilities.json, heroes.json, generic_data.json',
  costSource: 'generic_data.m_nItemPricePerTier[tier]',
  pricePerTier: prices,
  corruptionPricePerTier: corruptionPrices,
  exclusionRule: "objets upgrade_* de type EAbilityType_Item exclus si m_bDisabled vrai, m_bInDevelopment, _not_pickable, ou sans palier / categorie",
};
writeFileSync(join(root, 'data/items.json'), JSON.stringify({ _meta: { ...meta, excluded }, items }, null, 1));
writeFileSync(join(root, 'data/abilities.json'), JSON.stringify({
  _meta: { heroRule: "heros m_eHeroDevelopmentState = EHeroDevState_Release et non m_bDisabled ; capacites des emplacements ESlot_Signature_1..4", heroes: heroes.map(([id]) => id) },
  abilities,
}, null, 1));

// ---------------------------------------------------------------- verification
console.log('\n== Objets ==');
const byCat = {};
for (const it of Object.values(items)) { byCat[it.slot] ??= {}; byCat[it.slot][it.tier] = (byCat[it.slot][it.tier] ?? 0) + 1; }
for (const [s, t] of Object.entries(byCat)) console.log(`  ${s.padEnd(9)} ${Object.entries(t).map(([k, v]) => `T${k}:${v}`).join('  ')}  (total ${Object.values(t).reduce((a, b) => a + b, 0)})`);
console.log(`  retenus ${Object.keys(items).length}, exclus ${excluded.length} ; cout par palier ${prices.slice(1).join(' / ')}`);
const noImg = Object.values(items).filter((i) => !i.image).map((i) => i.id);
const imgMissing = Object.values(items).filter((i) => (i.image ?? i.shopImage) && !(i.image ?? i.shopImage).extracted).length;
console.log(`  sans m_strAbilityImage : ${noImg.length} (${noImg.join(', ')}) ; PNG absent de extract/ : ${imgMissing}`);

console.log('\n== Capacites ==');
console.log(`  heros ${heroes.length}, capacites ${Object.keys(abilities).length}, partagees : ${Object.values(abilities).filter((a) => a.heroes.length > 1).map((a) => `${a.id} (${a.heroes.map((h) => h.hero).join(', ')})`).join(' ; ') || 'aucune'}`);
const abImg = Object.values(abilities).filter((a) => a.image?.extracted).length;
console.log(`  images PNG presentes : ${abImg}/${Object.keys(abilities).length}`);

for (const it of Object.values(items)) {
  if (!EN[it.id]) errors.push(`objet ${it.id} sans nom anglais`);
  if (it.cost == null) errors.push(`objet ${it.id} sans cout`);
}
for (const ab of Object.values(abilities)) if (!EN[ab.id]) errors.push(`capacite ${ab.id} sans nom anglais`);
// Textes d'amelioration anglais rendus avec les bonus de leur palier : aucun emplacement non resolu.
{
  const tr = JSON.parse(readFileSync(join(root, 'data/i18n/english/abilities.json'), 'utf8'));
  for (const [id, ab] of Object.entries(abilities)) {
    (tr[id].upgrades ?? []).forEach((t, i) => {
      if (!t) return;
      const props = { ...ab.properties };
      for (const c of ab.upgrades[i].changes) props[c.property] = { ...props[c.property], value: c.bonus };
      const un = [];
      renderDescription(t, props, { tokens: EN, unresolved: un, heroName: heroNameOf(EN, ab.heroes[0].hero) });
      for (const u of un) errors.push(`emplacement non resolu : capacite ${id} T${i + 1} : ${u}`);
    });
  }
}
const sharedImg = {};
for (const it of Object.values(items)) if (it.image) (sharedImg[it.image.src] ??= []).push(it.id);
console.log(`  objets dont m_strAbilityImage est partagee avec un autre objet : ${Object.values(sharedImg).filter((l) => l.length > 1).flat().length} (icon = m_strShopIconLarge en priorite)`);
for (const it of Object.values(items)) if (it.active !== it.sections.some((x) => x.type === 'EArea_Active')) warnings.push(`objet ${it.id} : ${it.activation} mais section d'infobulle ${it.active ? 'sans' : 'avec'} EArea_Active`);
for (const u of unresolvedEn) errors.push(`emplacement non resolu : ${u}`);
for (const [id, t] of Object.entries(itemText)) if (t.descKey && EN[t.descKey] == null) warnings.push(`objet ${id} : cle de description ${t.descKey} absente des textes du jeu`);
for (const [id, t] of Object.entries(abilityText)) if (t.descKey && EN[t.descKey] == null) warnings.push(`capacite ${id} : cle de description ${t.descKey} absente des textes du jeu`);

console.log('\n== Emplacements {…} rencontres (toutes langues) ==');
for (const [f, n] of formsSeen) console.log(`  {${f}}  ${n}`);
console.log(`  {s:} non resolus en anglais : ${unresolvedEn.length}`);
for (const u of unresolvedEn) console.log('   - ' + u);

console.log('\n== Textes manquants par langue (objets / capacites sans nom, descriptions absentes) ==');
for (const [l, m] of Object.entries(missingNames)) console.log(`  ${l.padEnd(11)} noms objets ${m.items}  noms capacites ${m.abilities}  desc ${m.desc}`);

// ---------------------------------------------------------------- rendus d'exemple
function show(kind, id, lang) {
  const data = kind === 'item' ? items[id] : abilities[id];
  const tr = JSON.parse(readFileSync(join(root, 'data/i18n', lang, kind === 'item' ? 'items.json' : 'abilities.json'), 'utf8'))[id];
  const tokens = tokensOf[lang];
  console.log(`\n--- ${lang} : ${tr.name} (${id})`);
  const un = [];
  const heroName = kind === 'ability' ? heroNameOf(tokens, data.heroes[0].hero) : undefined;
  console.log(stripHtml(renderDescription(tr.desc, data.properties, { tokens, unresolved: un, heroName })));
  for (const [p, prop] of Object.entries(data.properties)) {
    const l = tr.labels?.[p];
    if (!l?.label) continue;
    const pre = renderDescription(l.prefix ?? '', data.properties, { tokens, sign: prop.value });
    const post = renderDescription(l.postfix ?? '', data.properties, { tokens });
    console.log(`   ${l.label}: ${pre}${prop.value ?? prop.raw}${post}`);
  }
  (tr.upgrades ?? []).forEach((t, i) => {
    if (!t) return;
    // Texte d'amelioration : valeurs = bonus du palier (ce qu'affiche le jeu), sinon valeur de base.
    const props = { ...data.properties };
    for (const c of data.upgrades[i].changes) props[c.property] = { ...props[c.property], value: c.bonus };
    console.log(`   T${i + 1}: ${stripHtml(renderDescription(t, props, { tokens, unresolved: un, heroName }))}`);
  });
  if (un.length) console.log('   non resolus :', un.join(' '));
}
const infernus = Object.values(abilities).find((a) => a.heroes.some((h) => h.hero === 'hero_inferno' && h.slot === 1));
for (const lang of ['english', 'french']) {
  show('item', 'upgrade_lifestrike_gauntlets', lang);
  if (infernus) show('ability', infernus.id, lang);
}

if (warnings.length) { console.log(`\n${warnings.length} avertissement(s) :`); for (const w of warnings) console.log('  ! ' + w); }
if (errors.length) {
  console.error(`\n${errors.length} erreur(s) bloquante(s) :`);
  for (const e of errors) console.error('  x ' + e);
  process.exit(1);
}
console.log('\nOK : data/items.json, data/abilities.json, data/i18n/<langue>/{items,abilities}.json');
