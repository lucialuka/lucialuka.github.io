import { cpSync, createReadStream, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));
const ignored = new Set(['.git', '.playwright-cli', '.aistudio', 'components', 'dist', 'node_modules', 'output', 'public']);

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

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function serveAndCopyRepoFiles() {
  const send = (req, res, next) => {
    const rawUrl = decodeURIComponent((req.url || '').split('?')[0]);
    const candidates = [];
    if (rawUrl.startsWith('/assets/')) {
      candidates.push(path.join(root, rawUrl));
      candidates.push(path.join(root, 'public', rawUrl));
    }
    if (rawUrl === '/blog/insights/Gemini_Generated_Image.jpeg') {
      candidates.push(path.join(root, rawUrl.slice(1)));
    }
    if (rawUrl === '/visualizations.js' || rawUrl === '/styles.css' || rawUrl === '/robots.txt' || rawUrl === '/sitemap.xml') {
      candidates.push(path.join(root, rawUrl.slice(1)));
    }
    const file = candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
    if (!file) return next();
    const ext = path.extname(file).toLowerCase();
    if (MIME_TYPES[ext]) res.setHeader('Content-Type', MIME_TYPES[ext]);
    createReadStream(file).pipe(res);
  };

  return {
    name: 'serve-and-copy-repo-files',
    configureServer(server) { server.middlewares.use(send); },
    configurePreviewServer(server) { server.middlewares.use(send); },
    writeBundle() {
      const distDir = path.join(root, 'dist');
      const copySafe = (src, dest) => {
        if (!existsSync(src)) return;
        mkdirSync(path.dirname(dest), { recursive: true });
        cpSync(src, dest, { recursive: true, force: true });
      };
      copySafe(path.join(root, 'assets'), path.join(distDir, 'assets'));
      copySafe(path.join(root, 'public', 'assets'), path.join(distDir, 'assets'));
      copySafe(path.join(root, 'blog', 'insights', 'Gemini_Generated_Image.jpeg'), path.join(distDir, 'blog', 'insights', 'Gemini_Generated_Image.jpeg'));
      copySafe(path.join(root, 'visualizations.js'), path.join(distDir, 'visualizations.js'));
      copySafe(path.join(root, 'styles.css'), path.join(distDir, 'styles.css'));
      copySafe(path.join(root, 'robots.txt'), path.join(distDir, 'robots.txt'));
      copySafe(path.join(root, 'sitemap.xml'), path.join(distDir, 'sitemap.xml'));
      copySafe(path.join(root, 'CNAME'), path.join(distDir, 'CNAME'));
      copySafe(path.join(root, '.nojekyll'), path.join(distDir, '.nojekyll'));
    },
  };
}

export default defineConfig({
  base: '/',
  server: {
    port: 3000,
    host: true,
  },
  plugins: [tailwindcss(), serveAndCopyRepoFiles()],
  resolve: { alias: { '@': root } },
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: { input },
  },
});
