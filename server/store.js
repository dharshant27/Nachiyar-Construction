// Tiny document database: { collection: { docId: {…json…} } } kept in memory, saved to DATA_DIR/db.json.
const fs = require('fs'), path = require('path');
module.exports = function createStore(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'db.json');
  let db = {};
  try { db = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { db = {}; }
  let timer = null, listeners = [];
  const flush = () => { timer = null; const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(db)); fs.renameSync(tmp, file); };
  const touch = (col) => { if (!timer) timer = setTimeout(flush, 300); listeners.forEach(f => f(col)); };
  const setDeep = (o, key, v) => { const p = key.split('.'); let t = o; for (let i = 0; i < p.length - 1; i++) { t = t[p[i]] = t[p[i]] && typeof t[p[i]] === 'object' ? t[p[i]] : {}; } t[p[p.length - 1]] = v; };
  const col = (c) => db[c] || (db[c] = {});
  return {
    get: (c, id) => (db[c] || {})[id],
    query(c, q) {
      q = q || {}; let arr = Object.keys(db[c] || {}).map(id => ({ id, data: db[c][id] }));
      (q.w || []).forEach(([f, op, t]) => { arr = arr.filter(x => { const v = x.data[f]; return ({ '==': v === t, '!=': v !== t, '<': v < t, '<=': v <= t, '>': v > t, '>=': v >= t, 'in': (t || []).includes(v), 'array-contains': (v || []).includes(t) })[op]; }); });
      if (q.o) arr.sort((a, b) => { const x = a.data[q.o[0]], y = b.data[q.o[0]]; return (x > y ? 1 : x < y ? -1 : 0) * (q.o[1] === 'desc' ? -1 : 1); });
      if (q.l) arr = arr.slice(0, q.l);
      return arr;
    },
    set(c, id, d, merge) { col(c)[id] = merge ? Object.assign({}, col(c)[id], d) : d; touch(c); },
    update(c, id, d) { const o = (db[c] || {})[id]; if (o === undefined) return false; Object.keys(d).forEach(k => setDeep(o, k, d[k])); touch(c); return true; },
    delete(c, id) { if (db[c]) { delete db[c][id]; touch(c); } },
    onChange: (f) => { listeners.push(f); return () => { listeners = listeners.filter(x => x !== f); }; },
    seedIfEmpty(c, docs) { if (!Object.keys(db[c] || {}).length) { docs.forEach(d => { col(c)[d.id] = d; }); touch(c); return docs.length; } return 0; },
    flush
  };
};
