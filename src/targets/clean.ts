// Control target: a small, well-kept site. The scanner should find nothing here except the
// intended noindex (the targets stay out of search engines).
import { res, type Req, type Res } from '../shared.ts';

const HEADERS = {
  'content-security-policy': "default-src 'self'; img-src 'self'; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'strict-transport-security': 'max-age=63072000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'cross-origin-opener-policy': 'same-origin',
  'x-robots-tag': 'noindex',
};

const layout = (origin: string, path: string, title: string, body: string) => `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="Control target for EDEL.TRAUD.AI: a small site without known flaws.">
<link rel="canonical" href="${origin}${path}">
<meta property="og:title" content="${title}"><meta property="og:description" content="Control target for EDEL.TRAUD.AI.">
<meta property="og:image" content="${origin}/og.png">
</head><body><main><h1>${title}</h1>${body}</main>
<footer><a href="/privacy">Privacy policy</a> · <a href="/imprint">Imprint</a> · <a href="/accessibility">Accessibility</a></footer>
</body></html>`;

const PAGES: Record<string, [string, string]> = {
  '/': ['Clean control site', '<p>This page is the control for scanner tests. No findings expected.</p>'],
  '/privacy': ['Privacy policy', '<p>No cookies, no tracking, no personal data is processed.</p>'],
  '/imprint': ['Imprint', '<p>Test target of EDEL.TRAUD.AI, see scan.m-ko.de.</p>'],
  '/accessibility': ['Accessibility statement', '<p>This site aims to meet WCAG 2.1 AA.</p>'],
};

export function clean(req: Req, origin: string): Res {
  const p = new URL(req.url, origin).pathname;
  const h = (status: number, type: string, body: string): Res => res(status, type, body, HEADERS);
  const pg = PAGES[p];
  if (pg) return h(200, 'text/html; charset=utf-8', layout(origin, p, pg[0], pg[1]));
  if (p === '/robots.txt') return h(200, 'text/plain', 'User-agent: *\nAllow: /\n');
  if (p === '/.well-known/security.txt') {
    return h(200, 'text/plain', `Contact: ${origin}/imprint\nExpires: 2099-12-31T23:00:00.000Z\nPreferred-Languages: en, de\nCanonical: ${origin}/.well-known/security.txt\n`);
  }
  return h(404, 'text/html; charset=utf-8', layout(origin, p, 'Not found', '<p>This page does not exist.</p>'));
}
