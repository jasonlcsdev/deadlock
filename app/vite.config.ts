import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');

const TYPES: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
};

// En developpement, /data et /media sont servis depuis la racine du depot. En production, le serveur
// web sert ces deux dossiers a cote du site construit (voir README.md).
function gameFiles(): Plugin {
  return {
    name: 'game-files',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url ?? '').split('?')[0]);
        const m = /^\/(data|media)\/(.+)$/.exec(url);
        if (!m) return next();
        const file = path.resolve(ROOT, m[1], m[2]);
        if (!file.startsWith(path.join(ROOT, m[1]) + path.sep) || !fs.existsSync(file)) {
          res.statusCode = 404;
          return res.end();
        }
        res.setHeader('Content-Type', TYPES[path.extname(file)] ?? 'application/octet-stream');
        fs.createReadStream(file).pipe(res);
      });
    },
  };
}

export default defineConfig({
  root: __dirname,
  plugins: [react(), gameFiles()],
  // Adresse publique du site (canonical, hreflang) ; la meme valeur sert au pre-rendu (scripts/prerender.mjs).
  define: {
    'import.meta.env.VITE_SITE_URL': JSON.stringify(process.env.SITE_URL || 'https://deadlock.jlcs.dev'),
    // Numero de construction, ajoute aux adresses de /data : le navigateur garde ces fichiers une heure
    'import.meta.env.VITE_BUILD': JSON.stringify(Date.now().toString(36)),
  },
  server: { port: 5188, fs: { allow: [ROOT] } },
  build: { outDir: path.join(ROOT, 'dist'), emptyOutDir: true },
});
