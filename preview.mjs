import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('dist', import.meta.url));
const contentTypes = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8',
  txt: 'text/plain; charset=utf-8', wav: 'audio/wav' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + sep)) throw new Error('outside preview directory');
    const info = await stat(file);
    if (!info.isFile()) throw new Error('not a file');
    const type = contentTypes[file.split('.').at(-1)] || 'application/octet-stream';
    const headers = {'Content-Type': type, 'Cache-Control': 'no-store'};
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1;
    if (end < start) {
      res.writeHead(416, {'Content-Range': 'bytes */' + info.size}).end();
      return;
    }
    if (range) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + info.size;
    res.writeHead(range ? 206 : 200, {...headers, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1});
    if (req.method === 'HEAD') res.end();
    else createReadStream(file, {start, end}).on('error', () => res.destroy()).pipe(res);
  } catch {
    res.writeHead(404).end('Not found');
  }
});
server.listen(Number(process.argv[2] || 4173), '127.0.0.1', () => {
  console.log('Local: http://127.0.0.1:' + server.address().port);
});
