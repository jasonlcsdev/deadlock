// BBCode des annonces Steam -> HTML sur. Tout le texte est echappe d'abord ; seules les balises connues sont rendues,
// les liens et images doivent etre en https, le reste est retire. Fonction pure (navigateur et pre-rendu).

const IMAGE_BASE = 'https://clan.cloudflare.steamstatic.com/images';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Adresse https seulement ; {STEAM_CLAN_LOC_IMAGE} / {STEAM_CLAN_IMAGE} : dossier d'images de Steam. */
function safeUrl(u: string): string | null {
  const full = u.trim().replace(/^\{STEAM_CLAN(?:_LOC)?_IMAGE\}/, IMAGE_BASE).replace(/&amp;/g, '&');
  return /^https:\/\/[^\s"'<>]+$/i.test(full) ? esc(full) : null;
}

export function bbcodeToHtml(src: string): string {
  const ESC_OPEN = '\u0001'; // « \[ » : crochet litteral (« \[ General ] »)
  let t = esc(src.replace(/\r\n?/g, '\n').replace(/\\\[/g, ESC_OPEN));

  // images : [img src="..."][/img] et [img]...[/img]
  t = t.replace(/\[img\s+src=(?:&quot;|")?([^\]\s"]+?)(?:&quot;|")?\s*\]\s*\[\/img\]/gi, (_m, u: string) => {
    const s = safeUrl(u);
    return s ? `<img src="${s}" alt="" loading="lazy" decoding="async">` : '';
  });
  t = t.replace(/\[img\]\s*([^\[\]]+?)\s*\[\/img\]/gi, (_m, u: string) => {
    const s = safeUrl(u);
    return s ? `<img src="${s}" alt="" loading="lazy" decoding="async">` : '';
  });
  // liens
  t = t.replace(/\[url=(?:&quot;|")?([^\]"]+?)(?:&quot;|")?\](.*?)\[\/url\]/gis, (_m, u: string, label: string) => {
    const s = safeUrl(u);
    return s ? `<a href="${s}" target="_blank" rel="noopener noreferrer nofollow">${label}</a>` : label;
  });
  t = t.replace(/\[url\]\s*([^\[\]]+?)\s*\[\/url\]/gi, (_m, u: string) => {
    const s = safeUrl(u);
    return s ? `<a href="${s}" target="_blank" rel="noopener noreferrer nofollow">${s}</a>` : '';
  });
  // videos et blocs que le site ne rend pas
  t = t.replace(/\[video[^\]]*\](?:.*?\[\/video\])?/gis, '');
  // listes : [list][*]a[*]b[/list]
  t = t.replace(/\[list\]([\s\S]*?)\[\/list\]/gi, (_m, body: string) => {
    const items = body.split(/\[\*\]/).slice(1).map((x) => `<li>${x}</li>`);
    return items.length ? `<ul>${items.join('')}</ul>` : '';
  });
  // mise en forme simple
  const pairs: [string, string][] = [['b', 'strong'], ['i', 'em'], ['u', 'u'], ['strike', 's'], ['p', 'p'], ['quote', 'blockquote'], ['h1', 'h2'], ['h2', 'h2'], ['h3', 'h3'], ['h4', 'h4']];
  for (const [bb, tag] of pairs) t = t.replace(new RegExp(`\\[${bb}(?:=[^\\]]*)?\\]`, 'gi'), `<${tag}>`).replace(new RegExp(`\\[/${bb}\\]`, 'gi'), `</${tag}>`);
  // balises inconnues restantes ([hr], [code]...) : retirees ; ce qui n'est pas une balise reste du texte
  t = t.replace(/\[\/?(?:hr|code|noparse|spoiler|table|tr|td|th|olist|\*)[^\]]*\]/gi, '');
  t = t.replace(new RegExp(ESC_OPEN, 'g'), '[');
  t = t.replace(/\n/g, '<br>');

  // blocs vides, puis « - texte » en liste a puces (les notes de patch sont des suites de paragraphes « - ... »)
  t = t.replace(/<p>(?:\s|<br>)*<\/p>/g, '<!--sep-->').replace(/(<!--sep-->){2,}/g, '<!--sep-->');
  t = t.replace(/(?:<p>- [\s\S]*?<\/p>(?:<!--sep-->)?)+/g, (run) => {
    const items = [...run.matchAll(/<p>- ([\s\S]*?)<\/p>/g)].map((m) => `<li>${m[1]}</li>`);
    return `<ul>${items.join('')}</ul>`;
  });
  return t.replace(/<!--sep-->/g, '').trim();
}

/** Texte brut d'un extrait (liste des annonces). */
export function bbcodeExcerpt(src: string, max = 180): string {
  const flat = src
    .replace(/\[\/(?:p|h[1-4]|\*)\]/gi, ' · ') // un paragraphe ou une ligne de liste par segment
    .replace(/\\\[/g, '[')
    .replace(/\[img[^\]]*\](?:[^\[]*\[\/img\])?/gi, ' ')
    .replace(/\[\/?[a-z0-9*]+(?:=[^\]]*)?\]/gi, ' ')
    .replace(/\{STEAM_[A-Z_]+\}\S*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(?:\s·)+(?=\s|$)/g, ' ·')
    .replace(/· - /g, '· ')
    .replace(/^(?:·\s|-\s)+/, '')
    .replace(/\s·$/, '')
    .trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const sp = cut.lastIndexOf(' ');
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:·–—-]+$/, '')}…`;
}
