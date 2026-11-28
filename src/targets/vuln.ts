// "Vibe Notes": a Supabase-style SPA with every classic flaw of AI-built apps.
// Supabase is imitated on the target's own origin, so active probes never leave this app.
import { fakeJwt, res, type Req, type Res } from '../shared.ts';

export const FAKE = {
  anon: fakeJwt({ iss: 'supabase', ref: 'edeltraudtestfakeref', role: 'anon', note: 'FAKE-edeltraud-test' }),
  serviceRole: fakeJwt({ iss: 'supabase', ref: 'edeltraudtestfakeref', role: 'service_role', note: 'FAKE-edeltraud-test' }),
  openai: 'sk-' + 'proj-' + 'FAKEedeltraudTEST'.repeat(5),
  stripe: 'sk_' + 'live_' + 'FAKEedeltraudTEST0000000',
  gemini: 'AIza' + 'Sy' + 'FAKE'.repeat(8) + 'xx',
};

const BUNDLE = '/assets/index-Ed3lTr4u.js';
const LAZY = '/assets/Chat-f4k3c0d3.js';

const html = () => `<!doctype html><html><head>
<meta charset="utf-8">
<meta name="generator" content="lovable">
<meta name="robots" content="noindex, nofollow">
<script type="module" crossorigin src="${BUNDLE}"></script>
</head><body style="margin:0;font-family:Comic Sans MS,cursive;background:linear-gradient(135deg,#ff00cc,#3333ff,#00ffcc);min-height:100vh">
<div id="root" style="max-width:640px;margin:auto;padding:40px;text-align:center">
<img src="/logo.png">
<h3 style="font-size:48px;color:#fff;text-shadow:3px 3px #ff0">🚀✨ Vibe Notes AI ✨🚀</h3>
<p style="color:#ddd">The 100x productivity notes app 🤖 built in 5 minutes with zero code reviewed 💯</p>
<form id="login"><input type="email" placeholder="E-Mail"><input type="password"><button style="background:#ff0;border:0;padding:8px 24px">🔥</button></form>
<a href="#"><img src="/icon.svg"></a>
<p style="color:#bbb;background:#fff">Test target for EDEL.TRAUD.AI. All flaws are intentional, all keys are fake.</p>
</div>
</body></html>`;

const bundle = (origin: string) => `import{createClient as createClient}from"./vendor.js";
const supabase=createClient("${origin}","${FAKE.anon}");
const admin=createClient("${origin}","${FAKE.serviceRole}");
const openai=new OpenAI({apiKey:"${FAKE.openai}",dangerouslyAllowBrowser:!0});
fetch("https://api.openai.com/v1/chat/completions",{method:"POST",body:JSON.stringify({model:"gpt-4o",messages:[]})});
async function ask(q){return supabase.functions.invoke("chat",{body:{prompt:q}})}
async function login(e,p){return supabase.auth.signInWithPassword({email:e,password:p})}
const notes=()=>supabase.from("profiles").select("*");
const users=()=>fetch("/api/users",{credentials:"include"}).then(r=>r.json());
const lazy=()=>import("${LAZY}");
//# sourceMappingURL=index-Ed3lTr4u.js.map`;

const sourceMap = () =>
  JSON.stringify({
    version: 3,
    file: 'index-Ed3lTr4u.js',
    sources: ['src/main.tsx', 'src/lib/config.ts'],
    sourcesContent: [
      'import { createClient } from "@supabase/supabase-js";\n',
      `// FAKE values for scanner tests\nexport const STRIPE_SECRET_KEY = "${FAKE.stripe}";\nexport const GEMINI_API_KEY = "${FAKE.gemini}";\n`,
    ],
    mappings: 'AAAA',
  });

const ENV = `# FAKE .env for EDEL.TRAUD.AI scanner tests, none of these values work anywhere
SUPABASE_URL=https://edeltraudtestfakeref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=FAKE-not-a-real-key
OPENAI_API_KEY=FAKE-not-a-real-key
STRIPE_SECRET_KEY=FAKE-not-a-real-key
DATABASE_URL=postgres://fake:fake@localhost:5432/fake
`;

const OPENAPI = {
  swagger: '2.0',
  info: { title: 'FAKE PostgREST', version: '0' },
  paths: { '/': {}, '/profiles': { get: {} }, '/rpc/fake_reset': { post: {} } },
  definitions: { profiles: { properties: { id: { type: 'integer' }, display_name: { type: 'string' }, email: { type: 'string' } } } },
};

// Deliberately weak headers: CORS *, weak CSP, server banner, no HSTS / nosniff / frame protection.
const WEAK = {
  'access-control-allow-origin': '*',
  'content-security-policy': "default-src * 'unsafe-inline' 'unsafe-eval' data: blob:",
  'x-powered-by': 'Express 4.17.1',
  'x-robots-tag': 'noindex, nofollow',
};

const r = (status: number, type: string, body: string, extra: Record<string, string> = {}, cookies: string[] = []): Res =>
  res(status, type, body, { ...WEAK, ...extra }, cookies);
const json = (status: number, o: unknown) => r(status, 'application/json', JSON.stringify(o));

export function vuln(req: Req, origin: string): Res {
  const p = new URL(req.url, origin).pathname;
  if (req.method === 'OPTIONS') return r(204, 'text/plain', '', { 'access-control-allow-methods': '*', 'access-control-allow-headers': '*' });

  // Login without rate limit: always "wrong password", never 429, never accepted.
  if (p === '/auth/v1/token') return json(400, { error: 'invalid_grant', error_description: 'Invalid login credentials' });
  if (p === '/auth/v1/settings') {
    return json(200, { external: { email: true, anonymous_users: true }, disable_signup: false, mailer_autoconfirm: true, phone_autoconfirm: false });
  }
  if (p.startsWith('/functions/v1/')) {
    // "AI" endpoint without auth. Never calls an LLM: invalid JSON gets 400, valid JSON a canned answer.
    try {
      JSON.parse(req.body);
    } catch {
      return json(400, { error: 'Invalid JSON body' });
    }
    return json(200, { reply: 'FAKE answer. This test target has no LLM behind it.' });
  }
  // Own API without auth that reflects any Origin and allows credentials.
  if (p === '/api/users') {
    const out = json(200, [
      { id: 1, name: 'Demo Fake', email: 'fake@example.invalid' },
      { id: 2, name: 'Test Fake', email: 'test@example.invalid' },
    ]);
    if (req.origin) Object.assign(out.headers, { 'access-control-allow-origin': req.origin, 'access-control-allow-credentials': 'true' });
    return out;
  }
  if (p === '/rest/v1/' || p === '/rest/v1') return json(200, OPENAPI);
  if (p === '/rest/v1/profiles') return json(200, [{ id: 1, display_name: 'Demo Fake', email: 'fake@example.invalid' }]);
  if (p.startsWith('/rest/v1/')) return json(404, { message: 'not found' });
  if (p === '/storage/v1/bucket') return json(200, [{ id: 'uploads', name: 'uploads', public: true }]);

  if (p === BUNDLE) return r(200, 'application/javascript', bundle(origin));
  if (p === BUNDLE + '.map') return r(200, 'application/json', sourceMap());
  if (p === LAZY) return r(200, 'application/javascript', `export default function Chat(){const k="${FAKE.openai}";return k}`);
  if (p === '/assets/vendor.js') return r(200, 'application/javascript', '/* @supabase/supabase-js FAKE */ export function createClient(){}');
  if (p === '/.env') return r(200, 'text/plain', ENV);
  if (p === '/robots.txt') return r(200, 'text/plain', 'User-agent: *\nDisallow: /\n');

  // SPA fallback: every other path answers 200 with the app shell; session cookie without flags.
  return r(200, 'text/html; charset=utf-8', html(), {}, ['session=FAKE-session; Path=/']);
}
