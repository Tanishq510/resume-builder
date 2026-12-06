/*
  Minimal mock of the Supabase Auth + REST endpoints the app uses, for
  recording "signed-in" tutorial footage with DEMO data only.

    node mock-supabase.js            # listens on :54321
  Run the app with NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321

  Exposes helpers for capture scripts:
    require('./mock-supabase').sessionCookie()  -> { name, value } to add to the browser context
*/
const http = require('http');
const { randomUUID } = require('crypto');
const demo = require('./demo-resume.json');

const PORT = 54321;
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);

const USER = {
  id: '11111111-2222-4333-8444-555555555555',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'priya.sharma@email.com',
  app_metadata: { provider: 'google', providers: ['google'] },
  user_metadata: { full_name: 'Priya Sharma', name: 'Priya Sharma' },
  created_at: '2026-11-01T10:00:00Z',
};
const JWT = `${b64u({ alg: 'HS256', typ: 'JWT' })}.${b64u({ sub: USER.id, email: USER.email, role: 'authenticated', aud: 'authenticated', exp: now + 86400 * 30, iat: now })}.demo`;
const SESSION = { access_token: JWT, token_type: 'bearer', expires_in: 86400 * 30, expires_at: now + 86400 * 30, refresh_token: 'demo-refresh', user: USER };

const day = (d) => new Date(Date.now() - d * 86400000).toISOString();
const clone = (o) => JSON.parse(JSON.stringify(o));
const ORDER = ['experience', 'education', 'skills', 'projects', 'certificates', 'achievements'];
function row(title, template, updated, tweak) {
  const data = clone(demo);
  if (tweak) tweak(data);
  return { id: randomUUID(), user_id: USER.id, title, template_id: template, section_order: ORDER, heading_overrides: {}, data, created_at: day(updated + 3), updated_at: day(updated) };
}
const resumes = [
  row('Product Designer – 2026', 'modern', 0),
  row('UX Researcher (tailored)', 'classic', 2, (d) => { d.personalInfo.jobTitle = 'UX Researcher'; }),
  row('Freelance portfolio', 'minimal', 9, (d) => { d.personalInfo.jobTitle = 'Freelance Product Designer'; }),
];

function filterRows(url) {
  let rows = resumes;
  const id = url.searchParams.get('id');
  if (id && id.startsWith('eq.')) rows = rows.filter((r) => r.id === id.slice(3));
  return rows.sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
}

function send(res, status, body, req) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': req.headers.origin || '*',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Expose-Headers': 'content-range',
  });
  res.end(body === undefined ? '' : JSON.stringify(body));
}
const wantsObject = (req) => (req.headers.accept || '').includes('vnd.pgrst.object');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    const body = raw ? JSON.parse(raw) : null;
    const p = url.pathname;
    if (req.method === 'OPTIONS') return send(res, 204, undefined, req);
    if (p === '/auth/v1/user') return send(res, 200, USER, req);
    if (p === '/auth/v1/token') return send(res, 200, SESSION, req);
    if (p === '/auth/v1/logout') return send(res, 204, undefined, req);
    if (p === '/rest/v1/profiles') {
      const r = { id: USER.id, drive_refresh_token: 'demo' };
      return send(res, 200, wantsObject(req) ? r : [r], req);
    }
    if (p === '/rest/v1/resumes') {
      if (req.method === 'GET') {
        const rows = filterRows(url);
        return send(res, 200, wantsObject(req) ? rows[0] || null : rows, req);
      }
      if (req.method === 'POST') {
        const r = { id: randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), heading_overrides: {}, section_order: ORDER, ...body };
        resumes.push(r);
        return send(res, 201, wantsObject(req) ? r : [r], req);
      }
      if (req.method === 'PATCH') {
        const rows = filterRows(url);
        rows.forEach((r) => Object.assign(r, body, { updated_at: new Date().toISOString() }));
        // a little latency so the "Saving…" state is visible on camera
        return setTimeout(() => send(res, 200, wantsObject(req) ? rows[0] : rows, req), 1200);
      }
      if (req.method === 'DELETE') {
        const rows = filterRows(url);
        rows.forEach((r) => resumes.splice(resumes.indexOf(r), 1));
        return send(res, 204, undefined, req);
      }
    }
    send(res, 404, { message: 'not mocked: ' + req.method + ' ' + p }, req);
  });
});

function sessionCookie() {
  return { name: 'sb-localhost-auth-token', value: 'base64-' + b64u(SESSION), domain: 'localhost', path: '/' };
}

if (require.main === module) server.listen(PORT, () => console.log('mock supabase on :' + PORT));
module.exports = { sessionCookie, USER };
