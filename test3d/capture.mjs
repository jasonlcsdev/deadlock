// Ouvre index.html (servi depuis ce dossier via page.route) dans Chromium et capture le rendu.
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const browser = await chromium.launch({
  executablePath: process.argv[2],
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
page.on('console', (m) => console.log('[page]', m.text()));
await page.route('http://test.local/**', async (route) => {
  const p = decodeURIComponent(new URL(route.request().url()).pathname);
  try {
    const body = await readFile(join(dir, p === '/' ? 'index.html' : p));
    await route.fulfill({ body, contentType: types[extname(p)] ?? 'application/octet-stream' });
  } catch { await route.fulfill({ status: 404 }); }
});
await page.goto('http://test.local/index.html');
await page.waitForFunction(() => document.title === 'DONE', null, { timeout: 90000 });
console.log(await page.textContent('#log'));
await page.screenshot({ path: join(dir, 'capture.png') });
await browser.close();
