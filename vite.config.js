import { readdirSync } from 'node:fs';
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

export default defineConfig({
  base: '/',
  plugins: [tailwindcss()],
  resolve: { alias: { '@': root } },
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: { input },
  },
});
