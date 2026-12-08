// Remplit les emplacements des textes du jeu ({s:Prop}, {g:...}) avec les valeurs des proprietes.
//
// Formes rencontrees dans les textes des objets et capacites :
//   {s:Prop}                              valeur de la propriete Prop de l'objet / capacite
//   {s:Alias}                             m_strLocTokenOverride d'une propriete, ou nom a la casse pres
//   {s:Prop_scale}                        facteur de mise a l'echelle de Prop (ex. Damage_scale)
//   {s:hero_name}                         nom du heros proprietaire (opts.heroName)
//   {s:sign}                              (prefixes des libelles) signe de la valeur : "+" ou "-"
//   {g:citadel_inline_attribute_icon:'X'} icone seule : rendu vide
//   {g:citadel_inline_attribute:'X'}      mot-cle avec icone : texte de la cle InlineAttribute_X de la langue
//   {g:citadel_binding:'X'}               touche du joueur (non resolvable hors jeu) : rendu "[X]"
// Les autres formes du jeu ({i:...}, {d:...}, {t:...}, {f:...}) ne servent qu'a l'interface et ne
// figurent pas dans les textes d'objets / capacites ; elles sont laissees telles quelles et signalees.

const RE = /\{([a-z]):([^{}]*)\}/g;

/** Nombre lisible : pas de bruit flottant, pas de zeros inutiles. */
export function formatNumber(n) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return String(n);
  return String(Math.round(n * 1000) / 1000);
}

/** Valeur d'une propriete : accepte { value } (format de data/*.json) ou une valeur brute. */
function propValue(p) {
  if (p == null) return undefined;
  if (typeof p === 'object') return p.value ?? p.raw ?? undefined;
  return p;
}

/**
 * Propriete designee par le nom d'un emplacement {s:Nom}. Le jeu accepte :
 *  - le nom exact de la propriete, ou a la casse pres (ex. AbilitYCharges) ;
 *  - son m_strLocTokenOverride (champ locToken), ex. {s:AfterburnDurationMax} -> BurnDuration ;
 *  - Nom_scale : facteur de mise a l'echelle de la propriete Nom (ex. {s:Damage_scale}).
 * Renvoie { name, field: 'value' | 'scale' } ou null.
 */
export function resolveProperty(name, properties = {}) {
  const find = (n) => {
    if (n in properties) return n;
    const lower = n.toLowerCase();
    const entries = Object.entries(properties);
    return entries.find(([k]) => k.toLowerCase() === lower)?.[0]
      ?? entries.find(([, p]) => p && typeof p === 'object' && p.locToken === n)?.[0]
      ?? entries.find(([, p]) => p && typeof p === 'object' && typeof p.locToken === 'string' && p.locToken.toLowerCase() === lower)?.[0]
      ?? null;
  };
  const direct = find(name);
  if (direct) return { name: direct, field: 'value' };
  const m = /^(.+)_scale$/i.exec(name);
  if (m) { const b = find(m[1]); if (b) return { name: b, field: 'scale' }; }
  return null;
}

/**
 * Remplace les emplacements de `desc`.
 * @param {string} desc texte brut du jeu
 * @param {object} properties { Prop: { value } } ou { Prop: valeur }
 * @param {object} [opts] { tokens: textes de la langue (pour InlineAttribute_X), sign: valeur pour {s:sign},
 *                          unresolved: tableau ou sont ajoutes les emplacements non resolus }
 */
export function renderDescription(desc, properties = {}, opts = {}) {
  if (desc == null) return desc;
  const { tokens = null, unresolved = null } = opts;
  return String(desc).replace(RE, (whole, kind, arg) => {
    if (kind === 's') {
      if (arg === 'sign' && !(arg in properties)) {
        const v = Number(opts.sign ?? 0);
        return v < 0 ? '-' : '+';
      }
      if (arg === 'hero_name' && opts.heroName != null && !(arg in properties)) return opts.heroName;
      const r = resolveProperty(arg, properties);
      const p = r && properties[r.name];
      const v = !r ? undefined : r.field === 'scale' ? p?.scale?.factor : propValue(p);
      if (v === undefined || v === null) { unresolved?.push(whole); return whole; }
      return typeof v === 'number' ? formatNumber(v) : String(v);
    }
    if (kind === 'g') {
      // Tolere les fautes du jeu : "citadel inline attribute", "citadel_inline_atribut", "'Spirit Damage'".
      const ia = /^citadel[_ ]inline[_ ]at+ribut(?:e)?(_icon)?\s*:\s*'([^']*)'$/.exec(arg);
      if (ia) {
        if (ia[1]) return ''; // citadel_inline_attribute_icon : icone seule, sans texte
        const key = ia[2].replace(/\s+/g, '');
        const t = tokens?.[`InlineAttribute_${key}`];
        if (t != null) return t;
        if (!tokens) return key;
        // Icones seules (SpiritIcon, SoulsIcon...) : pas de texte dans le jeu.
        if (/Icon$/.test(key)) return '';
        unresolved?.push(whole); return key;
      }
      const m = /^([a-z_]+)(?::'([^']*)')?$/.exec(arg);
      if (m && m[1] === 'citadel_binding') return `[${m[2]}]`;
    }
    unresolved?.push(whole);
    return whole;
  });
}

/** Tous les emplacements {x:...} d'un texte. */
export function listPlaceholders(desc) {
  return [...String(desc ?? '').matchAll(RE)].map((m) => ({ kind: m[1], arg: m[2], text: m[0] }));
}

/** Retire le HTML du jeu (<span>, <br>) pour un affichage console. */
export function stripHtml(s) {
  return String(s ?? '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
}
