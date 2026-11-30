// Serves build/ locally the way radiofaza.pl will: /react/, /vue/, ... plus
// /api.php forwarded to the real API.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', 'build');
const port = Number(process.env.PORT ?? 8120);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');

  if (url.pathname === '/api.php') {
    try {
      const upstream = await fetch(`https://radiofaza.pl/api.php${url.search}`);
      response.writeHead(upstream.status, { 'content-type': 'application/json' });
      response.end(await upstream.text());
    } catch {
      response.writeHead(502).end('{"error":"preview: API unreachable"}');
    }
    return;
  }

  let file = path.resolve(root, `.${decodeURIComponent(url.pathname)}`);
  if (file !== root && !file.startsWith(root + path.sep)) return response.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!url.pathname.endsWith('/')) {
      return response.writeHead(301, { location: `${url.pathname}/${url.search}` }).end();
    }
    file = path.join(file, 'index.html');
  }
  if (!existsSync(file)) return response.writeHead(404).end('Not found');

  response.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/react/`));
