// Backend: static files + REST document API + live updates (Server-Sent Events) + uploads. No dependencies.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
try { for (const l of fs.readFileSync(path.join(root, '.env'), 'utf8').split('\n')) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2]; } } catch (e) {}
const PORT = +process.env.PORT || 5173;
const DATA = path.resolve(root, process.env.DATA_DIR || './data');
const store = require('./store')(DATA), auth = require('./auth')(process.env);
fs.mkdirSync(path.join(DATA, 'assets'), { recursive: true });
// first run: seed Brand Library
try { const sd = path.join(root, 'seed/dclib'); const n = store.seedIfEmpty('dclib', fs.readdirSync(sd).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(sd, f), 'utf8')))); if (n) console.log('Seeded dclib:', n); } catch (e) {}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.pdf': 'application/pdf', '.svg': 'image/svg+xml' };
const json = (s, code, o) => { s.writeHead(code, { 'content-type': 'application/json' }); s.end(JSON.stringify(o)); };
const body = (q, max) => new Promise((ok, no) => { const a = []; let n = 0; q.on('data', c => { n += c.length; if (n > max) { no(new Error('too large')); q.destroy(); } else a.push(c); }); q.on('end', () => ok(Buffer.concat(a))); q.on('error', no); });
const clients = new Set();
store.onChange(col => clients.forEach(c => c.write('data: ' + JSON.stringify({ col }) + '\n\n')));

const server = http.createServer(async (q, s) => {
  try {
    const url = new URL(q.url, 'http://x'), p = decodeURIComponent(url.pathname);
    if (p.startsWith('/api/')) {
      const token = (q.headers.authorization || '').replace(/^Bearer /, '') || url.searchParams.get('token') || '';
      if (p === '/api/health') return json(s, 200, { ok: true });
      let m = p.match(/^\/api\/asset\/([a-f0-9]+)$/);   // downloads use an unguessable id (so <img src> works without a header)
      if (m) { const f = path.join(DATA, 'assets', m[1]); if (!fs.existsSync(f)) return json(s, 404, { code: 'not_found' }); s.writeHead(200, { 'content-type': fs.readFileSync(f + '.type', 'utf8') }); return fs.createReadStream(f).pipe(s); }
      const u = auth.find(token);
      if (!u) return json(s, 401, { code: 'unauthenticated', message: 'Sign in required' });
      if (p === '/api/me') return json(s, 200, { id: u.id, name: u.name, role: u.role });
      if (p === '/api/events') { s.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' }); s.write(': ok\n\n'); clients.add(s); const k = setInterval(() => s.write(': ping\n\n'), 25000); q.on('close', () => { clients.delete(s); clearInterval(k); }); return; }
      if (p === '/api/assets' && q.method === 'POST') {
        if (u.role === 'viewer') return json(s, 403, { code: 'not_granted', message: 'Read-only' });
        const b = await body(q, 25 * 1048576), id = crypto.randomBytes(12).toString('hex'), ct = q.headers['content-type'] || 'application/octet-stream';
        fs.writeFileSync(path.join(DATA, 'assets', id), b); fs.writeFileSync(path.join(DATA, 'assets', id + '.type'), ct);
        return json(s, 200, { id, url: '/api/asset/' + id, sizeBytes: b.length, contentType: ct });
      }
      m = p.match(/^\/api\/db\/([^/]+)(?:\/(.+))?$/);
      if (m) {
        const col = m[1], id = m[2];
        if (!id) { // list / query
          if (q.method !== 'GET') return json(s, 405, { code: 'bad_method' });
          const qq = url.searchParams.get('q'); return json(s, 200, { docs: store.query(col, qq ? JSON.parse(qq) : {}) });
        }
        if (q.method === 'GET') { const d = store.get(col, id); return json(s, 200, { id, exists: d !== undefined, data: d === undefined ? null : d }); }
        if (!auth.canWrite(u, col, id)) return json(s, 403, { code: 'not_granted', message: 'Not allowed for your role' });
        if (q.method === 'PUT') { store.set(col, id, JSON.parse((await body(q, 30 * 1048576)).toString() || '{}'), url.searchParams.get('merge') === '1'); return json(s, 200, { ok: true }); }
        if (q.method === 'PATCH') { const ok = store.update(col, id, JSON.parse((await body(q, 30 * 1048576)).toString() || '{}')); return ok ? json(s, 200, { ok: true }) : json(s, 404, { code: 'not_found', message: 'no such doc' }); }
        if (q.method === 'DELETE') { store.delete(col, id); return json(s, 200, { ok: true }); }
      }
      return json(s, 404, { code: 'not_found' });
    }
    // static files from dist/
    let f = path.normalize(path.join(root, 'dist', p === '/' ? 'index.html' : p));
    if (!f.startsWith(path.join(root, 'dist')) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end('Not found'); }
    s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
  } catch (e) { try { json(s, 500, { code: 'server_error', message: String(e.message || e) }); } catch (x) {} }
});
if (require.main === module) {
  server.listen(PORT, () => { console.log('Nachiyar server: http://localhost:' + PORT + '   data: ' + DATA); console.log('Users: ' + auth.users.map(u => u.id + ' (' + u.role + ')').join(', ')); });
  const bye = () => { store.flush(); process.exit(0); }; process.on('SIGINT', bye); process.on('SIGTERM', bye);
}
module.exports = { server, store, auth };
