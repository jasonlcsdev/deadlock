// Planche de controle de tous les modeles : node test3d/capture-sheet.mjs <chrome.exe> [sortie.png]
// Sert test3d/ a la racine et extract/models/ sous /models/ (via page.route, sans serveur).
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('.', import.meta.url));
// --web : modeles optimises de media/models (sinon les exports bruts de extract/models)
const web = process.argv.includes('--web');
const pos = process.argv.slice(2).filter((a) => !a.startsWith('--'));
process.argv[2] = pos[0];
const models = join(dir, web ? '../media/models' : '../extract/models');
const out = pos[1] ?? join(dir, web ? 'planche-web.png' : 'planche.png');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp' };
const browser = await chromium.launch({ executablePath: process.argv[2], args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1640, height: 1200 } });
page.on('console', (m) => { if (/ERREUR/.test(m.text())) console.log('[page]', m.text()); });
await page.route('http://test.local/**', async (route) => {
  const p = decodeURIComponent(new URL(route.request().url()).pathname);
  const file = p.startsWith('/models/') ? join(models, p.slice(8)) : join(dir, p === '/' ? 'sheet.html' : p);
  try { await route.fulfill({ body: await readFile(file), contentType: types[extname(file)] ?? 'application/octet-stream' }); }
  catch { await route.fulfill({ status: 404 }); }
});
await page.goto('http://test.local/sheet.html');
await page.waitForFunction(() => document.title.startsWith('DONE'), null, { timeout: 600000, polling: 1000 });
console.log(await page.title());
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log('planche :', out);
