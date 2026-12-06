import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';

const require = createRequire(import.meta.url);
export const project = fileURLToPath(new URL('../', import.meta.url));
// Playwright creates and removes a disposable, non-incognito profile for installability checks.
export async function launchInstallContext() {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  return chromium.launchPersistentContext('', { executablePath: process.env.BROWSER_PATH });
}
export async function launchBrowser(options = {}) {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  return chromium.launch({
    ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : {}),
    args: ['--enable-unsafe-swiftshader'], ...options,
  });
}

const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webp': 'image/webp', '.webm': 'video/webm' };

// Serve the real checkout below its Pages prefix using an unused loopback port.
export async function serveProject({ prefix = '/Mein-Trainingsplan/', override } = {}) {
  const server = createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (path === '/qa-observer') { res.end('Scope observer'); return; }
      if (!path.startsWith(prefix)) { res.writeHead(404).end(); return; }
      const name = decodeURIComponent(path.slice(prefix.length)) || 'index.html';
      const file = resolve(project, name);
      if (!file.startsWith(resolve(project) + sep) || name.split('/').some(s => s.startsWith('.'))) {
        res.writeHead(404).end(); return;
      }
      const data = (override && await override(name)) ?? await readFile(file);
      res.setHeader('content-type', (mime[extname(name)] || 'application/octet-stream') +
        (['.css','.js','.html','.svg','.webmanifest'].includes(extname(name)) ? '; charset=utf-8' : ''));
      res.setHeader('cache-control', 'no-store');
      res.end(data);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return { url: 'http://127.0.0.1:' + server.address().port + prefix,
    close: () => { server.closeAllConnections(); return new Promise(resolve => server.close(resolve)); } };
}
