// Gobbles' Great Escape — tiny static file server for local play-testing.
// Node 22, standard library only. Serves game/ at http://localhost:8080.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = join(here, 'game');
const port = Number(process.env.PORT || 8080);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
};

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  const safePath = normalize(join(root, urlPath === '/' ? 'index.html' : urlPath));
  if (!safePath.startsWith(root) || !existsSync(safePath) || !statSync(safePath).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found\n');
    return;
  }
  res.writeHead(200, { 'content-type': MIME[extname(safePath)] || 'application/octet-stream' });
  res.end(readFileSync(safePath));
});

server.listen(port, () => {
  console.log(`Gobbles' Great Escape at http://localhost:${port} (serving game/)`);
});
