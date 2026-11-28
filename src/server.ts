// HTTP server for all targets. No dependencies.  PORT (8080), BASE_DOMAIN (target.m-ko.de)
import { createServer } from 'node:http';
import { handle } from './index.ts';

const base = (process.env.BASE_DOMAIN ?? 'target.m-ko.de').toLowerCase();
const port = Number(process.env.PORT ?? 8080);
const MAX = 4096;

createServer((req, res) => {
  if (req.url === '/healthz') {
    res.writeHead(200, { 'content-type': 'text/plain' }).end('ok');
    return;
  }
  let body = '';
  let size = 0;
  req.on('data', (c: Buffer) => {
    size += c.length;
    if (size <= MAX) body += c.toString('utf8');
  });
  req.on('end', () => {
    if (size > MAX) {
      res.writeHead(413).end();
      return;
    }
    const out = handle(String(req.headers.host ?? ''), base, {
      method: req.method ?? 'GET',
      url: req.url ?? '/',
      body,
      origin: String(req.headers.origin ?? ''),
    });
    const headers: Record<string, string | string[]> = { ...out.headers };
    if (out.setCookies.length) headers['set-cookie'] = out.setCookies;
    res.writeHead(out.status, headers).end(req.method === 'HEAD' ? undefined : out.body);
  });
}).listen(port, () => console.log(`targets on :${port} for ${base}`));
