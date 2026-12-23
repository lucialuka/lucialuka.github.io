import { createReadStream, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));
const ignored = new Set(['.git', '.playwright-cli', 'components', 'dist', 'node_modules', 'output']);

function htmlEntries(directory = root) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return ignored.has(entry.name) ? [] : htmlEntries(fullPath);
    return entry.isFile() && entry.name.endsWith('.html') ? [fullPath] : [];
  });
}

const input = Object.fromEntries(
  htmlEntries().map((file) => [path.relative(root, file).replace(/\\/g, '/').replace(/\.html$/, ''), file]),
);

function serveRepoFiles() {
  const send = (req, res, next) => {
    const url = decodeURIComponent((req.url || '').split('?')[0]);
    const candidates = [];
    if (url.startsWith('/assets/')) candidates.push(path.join(root, url));
    if (url === '/visualizations.js' || url === '/styles.css' || url === '/robots.txt' || url === '/sitemap.xml') {
      candidates.push(path.join(root, url.slice(1)));
    }
    const file = candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
    if (!file) return next();
    if (file.endsWith('.css')) res.setHeader('Content-Type', 'text/css');
    if (file.endsWith('.js')) res.setHeader('Content-Type', 'text/javascript');
    if (file.endsWith('.svg')) res.setHeader('Content-Type', 'image/svg+xml');
    if (file.endsWith('.ttf')) res.setHeader('Content-Type', 'font/ttf');
    createReadStream(file).pipe(res);
  };
  return {
    name: 'serve-repo-files',
    configureServer(server) { server.middlewares.use(send); },
    configurePreviewServer(server) { server.middlewares.use(send); },
  };
}

export default defineConfig({
  base: '/',
  plugins: [tailwindcss(), serveRepoFiles()],
  resolve: { alias: { '@': root } },
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: { input },
  },
});
