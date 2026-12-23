/** One roguelike's build as the site would serve it, on a port of this machine, for shoot.mjs --build: its files under
 * /roguelike/<id>/ and a list that holds it alone. `missing` is the pictures it asked for and does not hold. */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const PICTURES = /\.(webp|png|jpe?g|avif)$/;

export async function serveBuild(folder, id) {
  const missing = [];
  const home = `/roguelike/${id}/`;
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
    if (path === '/roguelike/games.json') return response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ games: [{ id }] }));
    const name = normalize(path.slice(home.length) || 'index.html');
    if (request.method !== 'GET' || !path.startsWith(home) || name === '..' || name.startsWith(`..${sep}`)) return response.writeHead(404).end();
    try {
      const body = await readFile(join(folder, name));
      response.writeHead(200, { 'Content-Type': TYPES[extname(name)] ?? 'application/octet-stream' }).end(body);
    } catch {
      if (PICTURES.test(name)) missing.push(name);
      response.writeHead(404).end();
    }
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return { url: `http://127.0.0.1:${server.address().port}`, missing, close: () => server.close() };
}
