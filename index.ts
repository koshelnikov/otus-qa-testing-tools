import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const routes: Record<string, { file: string; type: string }> = {
  '/': { file: 'public/index.html', type: 'text/html; charset=utf-8' },
  '/presentation': { file: 'presentation.html', type: 'text/html; charset=utf-8' },
  '/styles.css': { file: 'public/styles.css', type: 'text/css; charset=utf-8' },
  '/app.js': { file: '.cache/app/app.js', type: 'text/javascript; charset=utf-8' },
};

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
  if (pathname === '/favicon.ico') {
    response.writeHead(204).end();
    return;
  }
  const route = routes[pathname];
  if (!route || (request.method !== 'GET' && request.method !== 'HEAD')) {
    response.writeHead(404).end('Not found');
    return;
  }
  try {
    const body = await readFile(new URL(route.file, import.meta.url));
    response.writeHead(200, { 'Content-Type': route.type, 'Cache-Control': 'no-store' });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    console.error(error);
    response.writeHead(500).end('Run npm start to build the demo page.');
  }
});

server.on('error', (error: NodeJS.ErrnoException) => {
  console.error(error.code === 'EADDRINUSE'
    ? 'Port 4173 is busy. Stop the previous demo server and run npm start again.'
    : error.message);
  process.exitCode = 1;
});

server.listen(4173, '127.0.0.1', () => {
  console.log('UI Testing Lab: http://127.0.0.1:4173');
  console.log('Stop: Ctrl+C');
});
