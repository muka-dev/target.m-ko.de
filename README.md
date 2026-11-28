# target.m-ko.de

Test targets for [EDEL.TRAUD.AI](https://scan.m-ko.de), the scanner for AI-built web apps. They look and
behave like the worst ever vibe-coded apps, so every plan (Ampel, report, deep check, WatchDog) has real
findings to show. A clean control site checks that the scanner does not cry wolf.

**Everything is fake.** Keys are built from filler such as `FAKE`, there is no database, no LLM, no shell
and no file access. Every answer is a fixed string from `src/targets/`. Nothing here is exploitable, and
nothing sends requests anywhere. Scanning these hosts is explicitly allowed.

| Host | Target | What it plants |
|---|---|---|
| `target.m-ko.de` | **vuln** (Vibe Notes, Supabase SPA) | Fake `service_role` JWT and OpenAI key in the bundle, Stripe/Gemini key in the source map, open `/.env`, weak CSP, missing headers, CORS reflecting any Origin with credentials, readable table, exposed RPC, public bucket, autoconfirm, login without rate limit, AI endpoint without auth (broken JSON → 400, valid JSON → canned text), LLM call from the browser, cookie without flags, a11y and SEO gaps, soft 404 |
| `next.target.m-ko.de` | **next** (ShopNext, Next.js style) | Connection string, password hash, admin flag and internal URL in `__NEXT_DATA__`, Next.js 13.4.0 and jQuery 1.12.4, PHP 7.4 banner, `/.git` exposed, `/admin` without password, stack traces on error pages, no CSP |
| `clean.target.m-ko.de` | **clean** (control) | Nothing. Only the intended `noindex` shows up |

`expected.json` lists the findings each plan must report. The ai-check repository runs the scanner
against these targets in CI (`test/testsite.test.ts`) and fails if one goes missing, or if the clean site
gets any other finding.

All targets send `X-Robots-Tag: noindex`; vuln and next also block everything in `robots.txt`.

## Run

```bash
npm test                                   # safety rules
PORT=8080 node src/server.ts               # Host header picks the target
curl -H 'Host: next.target.m-ko.de' localhost:8080/
```

Docker: `docker build -t target.m-ko.de .` or the image `ghcr.io/muka-dev/target.m-ko.de:latest`
(built by CI on `main`). The ai-check compose file runs it as service `targets`.

Caddy (in Docker, network `proxy`):

```
target.m-ko.de, next.target.m-ko.de, clean.target.m-ko.de {
  reverse_proxy edeltraud-targets:8080
}
```

Caddy redirects HTTP to HTTPS on its own. Do not add security headers in Caddy for these hosts, or the
findings disappear. DNS: `A`/`AAAA` for `target.m-ko.de` and `*.target.m-ko.de`. For the deep check and
active WatchDog the domain needs the ownership proof (TXT record) like any customer domain.

## Environment

| Variable | Default | |
|---|---|---|
| `PORT` | `8080` | |
| `BASE_DOMAIN` | `target.m-ko.de` | vuln on the bare domain, others on `<name>.BASE_DOMAIN` |

## License

AGPL-3.0, see `LICENSE`.
