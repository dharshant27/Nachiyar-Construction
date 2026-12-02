// Run: npm test   (starts the backend on a random port with a temp data folder and checks the API)
const os = require('os'), fs = require('fs'), path = require('path'), assert = require('assert');
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-'));
process.env.USERS = 'admin:Admin:ta:admin,priya:Priya:tu:user,view:Viewer:tv:viewer';
const { server, store } = require('../server/index.js');
server.listen(0, async () => {
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  const call = (m, p, t, b) => fetch(base + p, { method: m, headers: { authorization: 'Bearer ' + t, 'content-type': 'application/json' }, body: b === undefined ? undefined : JSON.stringify(b) }).then(async r => ({ s: r.status, j: await r.json().catch(() => ({})) }));
  try {
    assert.strictEqual((await call('GET', '/me', 'bad')).s, 401);
    assert.strictEqual((await call('GET', '/me', 'ta')).j.role, 'admin');
    assert.strictEqual((await call('PUT', '/db/vouchers/NC-0001', 'tu', { no: 'NC-0001', ts: 2, items: [] })).s, 200);
    assert.strictEqual((await call('PUT', '/db/vouchers/NC-0002', 'ta', { no: 'NC-0002', ts: 3 })).s, 200);
    assert.strictEqual((await call('PUT', '/db/vouchers/NC-0003', 'tv', { no: 'x' })).s, 403, 'viewer cannot write');
    assert.strictEqual((await call('PUT', '/db/access/perms', 'tu', { map: {} })).s, 403, 'user cannot change perms');
    assert.strictEqual((await call('PUT', '/db/access/perms', 'ta', { map: {} })).s, 200);
    const q = encodeURIComponent(JSON.stringify({ o: ['ts', 'desc'], l: 1 }));
    assert.strictEqual((await call('GET', '/db/vouchers?q=' + q, 'tv')).j.docs[0].id, 'NC-0002');
    assert.strictEqual((await call('PATCH', '/db/vouchers/NC-0001', 'tu', { 'pays.0': { a: 5 }, note: 'hi' })).s, 200);
    assert.strictEqual((await call('GET', '/db/vouchers/NC-0001', 'tu')).j.data.pays['0'].a, 5);
    assert.strictEqual((await call('PATCH', '/db/vouchers/none', 'tu', { a: 1 })).s, 404);
    assert.strictEqual((await call('DELETE', '/db/vouchers/NC-0002', 'ta')).s, 200);
    assert.strictEqual((await call('GET', '/db/vouchers/NC-0002', 'ta')).j.exists, false);
    const up = await fetch(base + '/assets', { method: 'POST', headers: { authorization: 'Bearer ta', 'content-type': 'image/png' }, body: Buffer.from([1, 2, 3]) }).then(r => r.json());
    assert.strictEqual((await fetch('http://127.0.0.1:' + server.address().port + up.url)).status, 200, 'asset readable by its id');
    assert.strictEqual((await fetch(base + '/asset/ffff')).status, 404);
    store.flush(); assert.ok(fs.existsSync(path.join(process.env.DATA_DIR, 'db.json')));
    console.log('API tests passed');
  } catch (e) { console.error('FAILED', e.message); process.exitCode = 1; }
  server.close(); setTimeout(() => process.exit(), 100);
});
