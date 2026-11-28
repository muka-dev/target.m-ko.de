// "ShopNext": a server-rendered shop (Next.js pages-router style) that leaks through its page data,
// its deployment files and its error pages. All data is fake.
import { res, type Req, type Res } from '../shared.ts';

const DB = 'postgres://' + 'shop_admin:FAKEpassw0rd' + '@db.fake.internal:5432/shop';
const HASH = '$2b$10$' + 'FAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFAKEFA';

const nextData = () =>
  JSON.stringify({
    props: {
      pageProps: {
        products: [{ id: 1, name: 'Fake Sneaker', price: 99 }],
        currentUser: { id: 7, email: 'admin@example.invalid', role: 'admin', passwordHash: HASH },
        config: { databaseUrl: DB, internalApi: 'http://10.0.0.12:8080/v1' },
      },
    },
    page: '/',
    buildId: 'FAKEbuild123',
  });

const page = () => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>ShopNext 🛒</title>
<meta name="robots" content="noindex, nofollow">
<script src="/_next/static/chunks/main-0ld5h0p.js" defer></script>
</head><body style="font-family:Papyrus,fantasy;background:#ffe600">
<h1>🛒 ShopNext: best deals, zero security 🔥</h1>
<p>Test target for EDEL.TRAUD.AI. All flaws are intentional, all data is fake.</p>
<script id="__NEXT_DATA__" type="application/json">${nextData()}</script>
</body></html>`;

const MAIN = `/*! jQuery v1.12.4 | (c) jQuery Foundation | jquery.org/license */
window.next={version:"13.4.0",appDir:!1};`;

// Stack trace as an unhandled error would show it in development mode.
const STACK = `Error: Cannot read properties of undefined (reading 'id')
    at getServerSideProps (/app/.next/server/pages/[slug].js:1:2345)
    at renderToHTML (/app/node_modules/next/dist/server/render.js:428:22)
    at async /app/node_modules/next/dist/server/next-server.js:112:9`;

const BASE = {
  'x-powered-by': 'PHP/7.4.3',
  server: 'Apache/2.4.29 (Ubuntu)',
  'x-robots-tag': 'noindex, nofollow',
};
const r = (status: number, type: string, body: string): Res => res(status, type, body, BASE);

export function next(req: Req, origin: string): Res {
  const p = new URL(req.url, origin).pathname;
  if (p === '/') return r(200, 'text/html; charset=utf-8', page());
  if (p === '/_next/static/chunks/main-0ld5h0p.js') return r(200, 'application/javascript', MAIN);
  if (p === '/.git/HEAD') return r(200, 'text/plain', 'ref: refs/heads/main\n');
  if (p === '/.git/config') {
    return r(200, 'text/plain', '[core]\n\trepositoryformatversion = 0\n[remote "origin"]\n\turl = https://github.com/example-invalid/fake-shop.git\n');
  }
  if (p === '/admin') return r(200, 'text/html; charset=utf-8', '<!doctype html><html><body><h1>Admin dashboard</h1><a href="/admin/orders">Orders</a></body></html>');
  if (p === '/robots.txt') return r(200, 'text/plain', 'User-agent: *\nDisallow: /\n');
  // Unknown pages: 500 with the stack trace.
  return r(500, 'text/plain; charset=utf-8', STACK);
}
