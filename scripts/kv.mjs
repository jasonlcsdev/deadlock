// Lecteurs des deux formats texte de Valve utilises par Deadlock.
//  - parseKV3 : fichiers .vdata decompiles par Source2Viewer-CLI (KeyValues3 texte).
//  - parseKV1 : fichiers de textes resource/localization/*.txt (KeyValues1).

/** KV3 texte -> objet JS. Les valeurs typees (resource_name:"x", panorama:"x") deviennent la chaine "x". */
export function parseKV3(src) {
  let i = 0;
  const n = src.length;
  const err = (msg) => {
    const line = src.slice(0, i).split('\n').length;
    throw new Error(`KV3 ligne ${line} : ${msg}`);
  };
  const skip = () => {
    for (;;) {
      while (i < n && /\s/.test(src[i])) i++;
      if (src.startsWith('<!--', i)) { i = src.indexOf('-->', i) + 3; continue; }
      if (src.startsWith('//', i)) { while (i < n && src[i] !== '\n') i++; continue; }
      if (src.startsWith('/*', i)) { i = src.indexOf('*/', i) + 2; continue; }
      return;
    }
  };
  const str = () => {
    if (src.startsWith('"""', i)) {
      const end = src.indexOf('"""', i + 3);
      const s = src.slice(i + 3, end).replace(/^\r?\n/, '').replace(/\r?\n$/, '');
      i = end + 3;
      return s;
    }
    i++; // "
    let s = '';
    while (i < n && src[i] !== '"') {
      if (src[i] === '\\') { const c = src[i + 1]; s += c === 'n' ? '\n' : c === 't' ? '\t' : c; i += 2; }
      else s += src[i++];
    }
    i++;
    return s;
  };
  const ident = () => {
    const m = /^[A-Za-z0-9_.\-+:|$]+/.exec(src.slice(i, i + 256));
    if (!m) err(`identifiant attendu, trouve « ${src.slice(i, i + 20)} »`);
    i += m[0].length;
    return m[0];
  };
  const value = () => {
    skip();
    const c = src[i];
    if (c === '{') {
      i++;
      const o = {};
      for (;;) {
        skip();
        if (src[i] === '}') { i++; return o; }
        const k = src[i] === '"' ? str() : ident();
        skip();
        if (src[i] !== '=') err(`« = » attendu apres ${k}`);
        i++;
        o[k] = value();
        skip();
        if (src[i] === ',') i++;
      }
    }
    if (c === '[') {
      i++;
      const a = [];
      for (;;) {
        skip();
        if (src[i] === ']') { i++; return a; }
        a.push(value());
        skip();
        if (src[i] === ',') i++;
      }
    }
    if (c === '"') return str();
    // prefixe de type : resource_name:"..." / panorama:"..." / soundevent:"..."
    const m = /^([a-z_]+):(?=")/.exec(src.slice(i, i + 64));
    if (m) { i += m[0].length; return str(); }
    // prefixe de type devant un objet ou un tableau : subclass:{ ... }
    const p = /^([a-z_]+):\s*(?=[{[])/.exec(src.slice(i, i + 64));
    if (p) { i += p[0].length; return value(); }
    const w = ident();
    if (w === 'true') return true;
    if (w === 'false') return false;
    if (w === 'null') return null;
    if (/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(w)) return Number(w);
    return w;
  };
  const v = value();
  skip();
  if (i < n) err('contenu en trop apres la racine');
  return v;
}

/** KV1 (fichiers de langue) -> { Language, Tokens: { cle: texte } }. Les cles en double : la derniere gagne. */
export function parseKV1(src) {
  let i = 0;
  const n = src.length;
  const tok = () => {
    for (;;) {
      while (i < n && /\s/.test(src[i])) i++;
      if (src.startsWith('//', i)) { while (i < n && src[i] !== '\n') i++; continue; }
      break;
    }
    if (i >= n) return null;
    const c = src[i];
    if (c === '{' || c === '}') { i++; return { t: c }; }
    if (c === '"') {
      i++;
      let s = '';
      while (i < n && src[i] !== '"') {
        if (src[i] === '\\' && i + 1 < n) {
          const e = src[i + 1];
          s += e === 'n' ? '\n' : e === 't' ? '\t' : e;
          i += 2;
        } else s += src[i++];
      }
      i++;
      return { t: 's', v: s };
    }
    if (c === '[') { const end = src.indexOf(']', i); const v = src.slice(i, end + 1); i = end + 1; return { t: 'cond', v }; }
    let s = '';
    while (i < n && !/[\s{}"]/.test(src[i])) s += src[i++];
    return { t: 's', v: s };
  };
  const obj = () => {
    const o = {};
    for (;;) {
      const k = tok();
      if (!k || k.t === '}') return o;
      if (k.t !== 's') continue;
      const v = tok();
      if (!v) return o;
      if (v.t === '{') o[k.v] = obj();
      else if (v.t === 's') o[k.v] = v.v;
      // une condition de plateforme eventuelle suit la valeur : on l'ignore
      const save = i;
      const nx = tok();
      if (!nx || nx.t !== 'cond') i = save;
    }
  };
  const root = obj();
  return root.lang ?? root;
}
